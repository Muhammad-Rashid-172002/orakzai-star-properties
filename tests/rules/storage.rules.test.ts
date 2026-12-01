/**
 * Cloud Storage rules tests. Storage itself is NOT in use (it needs the Blaze plan);
 * these tests keep the prepared storage.rules correct for when it is approved.
 */
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { getMetadata, ref, uploadBytes } from 'firebase/storage';
import { as, setupEnv } from './helpers';

let env: RulesTestEnvironment;
let who: ReturnType<typeof as>;
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const img = { contentType: 'image/png' };

beforeAll(async () => {
  env = await setupEnv();
  who = as(env);
});
afterAll(async () => env?.cleanup());
beforeEach(async () => {
  await env.clearStorage();
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const t = Timestamp.now();
    await setDoc(doc(ctx.firestore(), 'properties/pub1'), { status: 'available', createdAt: t, updatedAt: t });
    await setDoc(doc(ctx.firestore(), 'properties/draft1'), { status: 'draft', createdAt: t, updatedAt: t });
    await uploadBytes(ref(ctx.storage(), 'properties/pub1/a.png'), png, img);
    await uploadBytes(ref(ctx.storage(), 'properties/draft1/a.png'), png, img);
  });
});

describe('storage: uploads', () => {
  it('admins can upload a valid image', async () => {
    await assertSucceeds(uploadBytes(ref(who.admin().storage(), 'properties/pub1/b.png'), png, img));
  });
  it('non-admins cannot upload', async () => {
    for (const ctx of [who.guest(), who.visitor(), who.user(), who.fakeAdmin()]) {
      await assertFails(uploadBytes(ref(ctx.storage(), 'properties/pub1/c.png'), png, img));
    }
  });
  it('rejects wrong type, oversize files, bad names and overwrites', async () => {
    const s = who.admin().storage();
    await assertFails(uploadBytes(ref(s, 'properties/pub1/d.png'), png, { contentType: 'text/html' }));
    await assertFails(uploadBytes(ref(s, 'properties/pub1/e.svg'), png, { contentType: 'image/svg+xml' }));
    await assertFails(uploadBytes(ref(s, 'properties/pub1/big.png'), new Uint8Array(5 * 1024 * 1024 + 1), img));
    await assertFails(uploadBytes(ref(s, 'properties/pub1/bad name!.png'), png, img));
    await assertFails(uploadBytes(ref(s, 'properties/pub1/a.png'), png, img));
  });
  it('nothing outside the known folders is writable', async () => {
    await assertFails(uploadBytes(ref(who.admin().storage(), 'anything/x.png'), png, img));
  });
});

describe('storage: reads', () => {
  it('the public can read images of published listings only', async () => {
    await assertSucceeds(getMetadata(ref(who.guest().storage(), 'properties/pub1/a.png')));
    await assertFails(getMetadata(ref(who.guest().storage(), 'properties/draft1/a.png')));
    await assertSucceeds(getMetadata(ref(who.admin().storage(), 'properties/draft1/a.png')));
  });
});
