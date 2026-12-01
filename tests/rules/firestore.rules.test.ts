/**
 * Firestore security rules tests. Run with `npm run test:rules` (starts the emulators).
 * Every "fails" case below is an unauthorized-access or bad-data scenario that must be blocked.
 */
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import {
  collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, Timestamp, updateDoc, where, writeBatch,
} from 'firebase/firestore';
import { as, setupEnv } from './helpers';

let env: RulesTestEnvironment;
let who: ReturnType<typeof as>;
type Ctx = ReturnType<ReturnType<typeof as>['visitor']>;

beforeAll(async () => {
  env = await setupEnv();
  who = as(env);
});
afterAll(async () => env?.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  // Seed fixtures with rules disabled.
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    const t = Timestamp.now();
    await setDoc(doc(db, 'properties/pub1'), property({ createdAt: t, updatedAt: t }));
    await setDoc(doc(db, 'properties/sold1'), property({ status: 'sold', createdAt: t, updatedAt: t }));
    await setDoc(doc(db, 'properties/draft1'), property({ status: 'draft', createdAt: t, updatedAt: t }));
    await setDoc(doc(db, 'properties/demo-p1'), property({ isDemo: true, createdAt: t, updatedAt: t }));
    await setDoc(doc(db, 'agents/agt-on'), agent({ active: true, createdAt: t }));
    await setDoc(doc(db, 'agents/agt-off'), agent({ active: false, createdAt: t }));
    await setDoc(doc(db, 'categories/cat1'), { name: 'Villa', segment: 'residential', isDemo: false });
    await setDoc(doc(db, 'config/public'), { content: {}, company: { whatsapp: '971500000000' }, settings: {}, updatedAt: t });
    await setDoc(doc(db, 'config/secret'), { x: 1 });
    await setDoc(doc(db, 'inquiries/inq1'), { ...inquiry('visitor-1'), createdAt: t, updatedAt: t });
    await setDoc(doc(db, 'activity/a1'), { kind: 'auth', message: 'x', actorUid: 'admin-1', at: t });
    await setDoc(doc(db, 'counters/propertyRef'), { next: 1001 });
    await setDoc(doc(db, 'adminProfiles/admin-2'), { name: 'Other', phone: '', updatedAt: t });
    await setDoc(doc(db, 'rateLimits/visitor-9'), { last: t, inquiryId: 'old' });
  });
});

// ---------- fixtures ----------
function property(over: Record<string, unknown> = {}) {
  return {
    reference: 'OSP-1001', title: 'Marina Apartment', description: 'Sea views.', listingType: 'sale',
    status: 'available', price: 1500000, categoryId: 'cat1', locationId: 'loc1', bedrooms: 2, bathrooms: 2,
    area: 1200, parking: 1, furnishing: 'furnished', completion: 'ready', images: ['https://img.example.com/a.jpg'],
    amenities: ['Gym'], features: ['Sea view'], featured: false, agentId: null, isDemo: false,
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...over,
  };
}
function agent(over: Record<string, unknown> = {}) {
  return {
    name: 'Sara Haddad', title: 'Consultant', phone: '+971 50 000 0101', whatsapp: '971500000101', email: 'sara@example.com',
    languages: ['English'], specialties: [], bio: '', experienceYears: 5, photo: '', active: true, isDemo: false,
    createdAt: serverTimestamp(), ...over,
  };
}
function inquiry(uid: string, over: Record<string, unknown> = {}) {
  return {
    type: 'viewing', name: 'Ayesha Rahman', email: 'ayesha@example.com', phone: '+971 50 123 4410',
    message: 'I would like a viewing.', propertyId: 'pub1', preferredDate: '2027-01-15', source: 'Viewing request',
    status: 'new', uid, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...over,
  };
}
/** How the website submits an inquiry: one batch = rate-limit doc + the inquiry. */
function submitInquiry(ctx: Ctx, uid: string, id: string, over: Record<string, unknown> = {}) {
  const db = ctx.firestore();
  const b = writeBatch(db);
  b.set(doc(db, `rateLimits/${uid}`), { last: serverTimestamp(), inquiryId: id });
  b.set(doc(db, `inquiries/${id}`), inquiry(uid, over));
  return b.commit();
}

// ═════════════ properties ═════════════
describe('properties', () => {
  it('guests can read published listings, including sold ones', async () => {
    await assertSucceeds(getDoc(doc(who.guest().firestore(), 'properties/pub1')));
    await assertSucceeds(getDoc(doc(who.guest().firestore(), 'properties/sold1')));
  });
  it('guests and non-admin users cannot read drafts', async () => {
    await assertFails(getDoc(doc(who.guest().firestore(), 'properties/draft1')));
    await assertFails(getDoc(doc(who.user().firestore(), 'properties/draft1')));
  });
  it('guests can list only with the published filter', async () => {
    const db = who.guest().firestore();
    await assertSucceeds(getDocs(query(collection(db, 'properties'), where('status', '!=', 'draft'))));
    await assertFails(getDocs(collection(db, 'properties')));
  });
  it('admins can read drafts and list everything', async () => {
    await assertSucceeds(getDoc(doc(who.admin().firestore(), 'properties/draft1')));
    await assertSucceeds(getDocs(collection(who.admin().firestore(), 'properties')));
  });
  it('nobody but an admin can create, update or delete', async () => {
    for (const ctx of [who.guest(), who.visitor(), who.user(), who.fakeAdmin()]) {
      const db = ctx.firestore();
      await assertFails(setDoc(doc(db, 'properties/new1'), property()));
      await assertFails(updateDoc(doc(db, 'properties/pub1'), { price: 1, updatedAt: serverTimestamp() }));
      await assertFails(deleteDoc(doc(db, 'properties/pub1')));
    }
  });
  it('admins can create a valid property', async () => {
    await assertSucceeds(setDoc(doc(who.admin().firestore(), 'properties/new1'), property()));
  });
  it('rejects invalid property data even from admins', async () => {
    const db = who.admin().firestore();
    await assertFails(setDoc(doc(db, 'properties/x1'), property({ status: 'active' })));
    await assertFails(setDoc(doc(db, 'properties/x2'), property({ extra: 'field' })));
    await assertFails(setDoc(doc(db, 'properties/x3'), property({ price: -5 })));
    await assertFails(setDoc(doc(db, 'properties/x4'), property({ bedrooms: 2.5 })));
    await assertFails(setDoc(doc(db, 'properties/x5'), property({ title: 'x'.repeat(141) })));
    await assertFails(setDoc(doc(db, 'properties/x6'), property({ createdAt: Timestamp.fromDate(new Date('2020-01-01')) })));
    const { featured: _featured, ...missing } = property();
    await assertFails(setDoc(doc(db, 'properties/x7'), missing));
  });
  it('admins can update with a server timestamp but cannot change reference or createdAt', async () => {
    const db = who.admin().firestore();
    await assertSucceeds(updateDoc(doc(db, 'properties/pub1'), { status: 'under_offer', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, 'properties/pub1'), { reference: 'OSP-9999', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, 'properties/pub1'), { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, 'properties/pub1'), { price: 2 }));
  });
  it('admins can delete', async () => {
    await assertSucceeds(deleteDoc(doc(who.admin().firestore(), 'properties/pub1')));
  });
});

// ═════════════ demo data integrity ═════════════
describe('demo data flag', () => {
  it('only "demo-" ids may be marked isDemo, and they must be', async () => {
    const db = who.admin().firestore();
    await assertSucceeds(setDoc(doc(db, 'properties/demo-p2'), property({ isDemo: true })));
    await assertFails(setDoc(doc(db, 'properties/realid'), property({ isDemo: true })));
    await assertFails(setDoc(doc(db, 'properties/demo-p3'), property({ isDemo: false })));
  });
  it('the flag can never be changed after creation', async () => {
    const db = who.admin().firestore();
    await assertFails(updateDoc(doc(db, 'properties/pub1'), { isDemo: true, updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, 'properties/demo-p1'), { isDemo: false, updatedAt: serverTimestamp() }));
  });
  it('a query for isDemo == true returns only demo records', async () => {
    const snap = await getDocs(query(collection(who.admin().firestore(), 'properties'), where('isDemo', '==', true)));
    const ids = snap.docs.map((d) => d.id);
    if (ids.length !== 1 || ids[0] !== 'demo-p1') throw new Error(`unexpected demo ids: ${ids.join(',')}`);
  });
  it('categories, locations and agents follow the same rule', async () => {
    const db = who.admin().firestore();
    await assertSucceeds(setDoc(doc(db, 'categories/demo-c1'), { name: 'Villa', segment: 'residential', isDemo: true }));
    await assertFails(setDoc(doc(db, 'categories/c2'), { name: 'Villa', segment: 'residential', isDemo: true }));
    await assertSucceeds(setDoc(doc(db, 'locations/demo-l1'), { name: 'Marina', description: '', image: '', isDemo: true }));
    await assertFails(setDoc(doc(db, 'locations/l2'), { name: 'Marina', description: '', image: '', isDemo: true }));
    await assertSucceeds(setDoc(doc(db, 'agents/demo-a1'), agent({ isDemo: true })));
    await assertFails(setDoc(doc(db, 'agents/a2'), agent({ isDemo: true })));
  });
});

// ═════════════ inquiries ═════════════
describe('inquiries', () => {
  it('a visitor can submit one valid inquiry', async () => {
    await assertSucceeds(submitInquiry(who.visitor('v1'), 'v1', 'q1'));
  });
  it('requires sign-in (anonymous is fine)', async () => {
    await assertFails(setDoc(doc(who.guest().firestore(), 'inquiries/q1'), inquiry('nobody')));
  });
  it('requires the rate-limit document in the same write', async () => {
    await assertFails(setDoc(doc(who.visitor('v1').firestore(), 'inquiries/q1'), inquiry('v1')));
  });
  it('blocks a second inquiry within 60 seconds', async () => {
    await assertFails(submitInquiry(who.visitor('visitor-9'), 'visitor-9', 'q2'));
  });
  it('blocks several inquiries in one batch', async () => {
    const db = who.visitor('v2').firestore();
    const b = writeBatch(db);
    b.set(doc(db, 'rateLimits/v2'), { last: serverTimestamp(), inquiryId: 'q3' });
    b.set(doc(db, 'inquiries/q3'), inquiry('v2'));
    b.set(doc(db, 'inquiries/q4'), inquiry('v2'));
    await assertFails(b.commit());
  });
  it("a visitor cannot write another visitor's rate limit, or read any", async () => {
    const db = who.visitor('v3').firestore();
    await assertFails(setDoc(doc(db, 'rateLimits/someone-else'), { last: serverTimestamp(), inquiryId: 'x' }));
    await assertFails(getDoc(doc(db, 'rateLimits/v3')));
  });
  it.each([
    ['status set by visitor', { status: 'closed' }],
    ['uid of someone else', { uid: 'other' }],
    ['extra field', { isAdmin: true }],
    ['bad email', { email: 'not-an-email' }],
    ['bad phone', { phone: '<script>alert(1)</script>' }],
    ['too-long message', { message: 'x'.repeat(2001) }],
    ['short name', { name: 'A' }],
    ['unknown type', { type: 'spam' }],
    ['non-existent property', { propertyId: 'nope' }],
    ['bad date', { preferredDate: 'tomorrow' }],
    ['client timestamp', { createdAt: Timestamp.fromDate(new Date('2020-01-01')) }],
  ])('rejects %s', async (_label, over) => {
    await assertFails(submitInquiry(who.visitor('v4'), 'v4', 'q5', over as Record<string, unknown>));
  });
  it('accepts a sell inquiry with sell details and no property', async () => {
    await assertSucceeds(submitInquiry(who.visitor('v5'), 'v5', 'q6', {
      type: 'sell', propertyId: null, preferredDate: null, source: 'Sell your property form',
      sellDetails: { location: 'Dubai Marina', propertyType: 'Apartment', bedrooms: '2', expectedPrice: 'AED 2,400,000' },
    }));
  });
  it('nobody but an admin can read inquiries, not even the visitor who sent it', async () => {
    for (const ctx of [who.guest(), who.visitor('visitor-1'), who.user(), who.fakeAdmin()]) {
      await assertFails(getDoc(doc(ctx.firestore(), 'inquiries/inq1')));
      await assertFails(getDocs(collection(ctx.firestore(), 'inquiries')));
    }
    await assertSucceeds(getDocs(collection(who.admin().firestore(), 'inquiries')));
  });
  it('admins can set only the four allowed statuses', async () => {
    const db = who.admin().firestore();
    for (const s of ['contacted', 'in_progress', 'closed', 'new']) {
      await assertSucceeds(updateDoc(doc(db, 'inquiries/inq1'), { status: s, updatedAt: serverTimestamp() }));
    }
    await assertFails(updateDoc(doc(db, 'inquiries/inq1'), { status: 'converted', updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, 'inquiries/inq1'), { status: 'follow_up', updatedAt: serverTimestamp() }));
  });
  it('admins cannot alter what the customer submitted', async () => {
    await assertFails(updateDoc(doc(who.admin().firestore(), 'inquiries/inq1'), { name: 'Changed', updatedAt: serverTimestamp() }));
  });
  it('non-admins cannot update or delete inquiries', async () => {
    const db = who.visitor('visitor-1').firestore();
    await assertFails(updateDoc(doc(db, 'inquiries/inq1'), { status: 'closed', updatedAt: serverTimestamp() }));
    await assertFails(deleteDoc(doc(db, 'inquiries/inq1')));
  });
  it('notes are admin-only', async () => {
    await assertFails(setDoc(doc(who.visitor().firestore(), 'inquiries/inq1/notes/n1'), { text: 'x', authorUid: 'visitor-1', createdAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(who.admin().firestore(), 'inquiries/inq1/notes/n1'), { text: 'Called client.', authorUid: 'admin-1', createdAt: serverTimestamp() }));
    await assertFails(getDocs(collection(who.user().firestore(), 'inquiries/inq1/notes')));
  });
});

// ═════════════ public content ═════════════
describe('agents, categories, config', () => {
  it('guests see active agents only', async () => {
    const db = who.guest().firestore();
    await assertSucceeds(getDoc(doc(db, 'agents/agt-on')));
    await assertFails(getDoc(doc(db, 'agents/agt-off')));
    await assertSucceeds(getDocs(query(collection(db, 'agents'), where('active', '==', true))));
  });
  it('agent writes are admin-only and validated', async () => {
    const db = who.admin().firestore();
    await assertSucceeds(setDoc(doc(db, 'agents/a9'), agent()));
    await assertFails(setDoc(doc(db, 'agents/a10'), agent({ photo: `data:image/png;base64,${'A'.repeat(3000)}` })));
    await assertFails(setDoc(doc(who.user().firestore(), 'agents/a11'), agent()));
  });
  it('categories are public to read, admin-only to write', async () => {
    await assertSucceeds(getDocs(collection(who.guest().firestore(), 'categories')));
    await assertFails(setDoc(doc(who.user().firestore(), 'categories/c9'), { name: 'X', segment: 'residential', isDemo: false }));
    await assertSucceeds(setDoc(doc(who.admin().firestore(), 'categories/c9'), { name: 'X', segment: 'residential', isDemo: false }));
  });
  it('only config/public is readable; only admins write it', async () => {
    await assertSucceeds(getDoc(doc(who.guest().firestore(), 'config/public')));
    await assertFails(getDoc(doc(who.guest().firestore(), 'config/secret')));
    await assertFails(setDoc(doc(who.user().firestore(), 'config/public'), { content: {}, company: { whatsapp: '1' }, settings: {}, updatedAt: serverTimestamp() }));
    await assertSucceeds(setDoc(doc(who.admin().firestore(), 'config/public'), { content: {}, company: { whatsapp: '971500000000' }, settings: {}, updatedAt: serverTimestamp() }));
  });
});

// ═════════════ admin-only records ═════════════
describe('admin-only records', () => {
  it('activity log: admins read and append; nobody edits or deletes', async () => {
    await assertFails(getDocs(collection(who.guest().firestore(), 'activity')));
    await assertFails(getDocs(collection(who.user().firestore(), 'activity')));
    const db = who.admin().firestore();
    await assertSucceeds(getDocs(collection(db, 'activity')));
    await assertSucceeds(setDoc(doc(db, 'activity/a2'), { kind: 'property', message: 'Listed X', actorUid: 'admin-1', at: serverTimestamp() }));
    await assertFails(setDoc(doc(db, 'activity/a3'), { kind: 'property', message: 'x', actorUid: 'someone-else', at: serverTimestamp() }));
    await assertFails(updateDoc(doc(db, 'activity/a1'), { message: 'edited' }));
    await assertFails(deleteDoc(doc(db, 'activity/a1')));
  });
  it('reference counter: admins can only advance it by one', async () => {
    await assertFails(updateDoc(doc(who.user().firestore(), 'counters/propertyRef'), { next: 1002 }));
    await assertSucceeds(updateDoc(doc(who.admin().firestore(), 'counters/propertyRef'), { next: 1002 }));
    await assertFails(updateDoc(doc(who.admin().firestore(), 'counters/propertyRef'), { next: 1010 }));
  });
  it('admin profiles: own profile only', async () => {
    const db = who.admin('admin-1').firestore();
    await assertSucceeds(setDoc(doc(db, 'adminProfiles/admin-1'), { name: 'Rashid', phone: '', updatedAt: serverTimestamp() }));
    await assertFails(getDoc(doc(db, 'adminProfiles/admin-2')));
    await assertFails(setDoc(doc(who.user('user-1').firestore(), 'adminProfiles/user-1'), { name: 'Me', phone: '', updatedAt: serverTimestamp() }));
  });
  it('unknown collections are denied to everyone, admins included', async () => {
    await assertFails(getDoc(doc(who.admin().firestore(), 'secrets/x')));
    await assertFails(setDoc(doc(who.admin().firestore(), 'secrets/x'), { a: 1 }));
  });
});
