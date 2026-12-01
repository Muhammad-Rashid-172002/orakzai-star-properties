import { useSyncExternalStore } from 'react';
import type {
  Activity, Agent, Category, CompanyInfo, Database, Inquiry, InquiryNote, InquiryStatus,
  Location, Property, Settings, SiteContent, AdminUser,
} from './types';
import { createSeed, DB_VERSION } from './seed';

/**
 * Demo persistence layer (localStorage).
 * Every mutation goes through the repository functions below, so swapping this file for a
 * Supabase / Firebase adapter later only touches one module.
 */
const KEY = 'osp_db';
type Listener = () => void;
const listeners = new Set<Listener>();

function load(): Database {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Database;
      if (parsed.version === DB_VERSION) return parsed;
    }
  } catch {
    /* corrupted or unavailable storage → reseed */
  }
  const seed = createSeed();
  persist(seed);
  return seed;
}

let db: Database = load();

export class StorageFullError extends Error {}

function persist(next: Database) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch (e) {
    if (e instanceof DOMException && (e.name === 'QuotaExceededError' || e.code === 22)) {
      throw new StorageFullError('Browser storage is full. Use smaller images or remove some uploads.');
    }
  }
}

function commit(mutator: (d: Database) => Database, activity?: Omit<Activity, 'id' | 'at'>) {
  let next = mutator(db);
  if (activity) {
    next = { ...next, activities: [{ ...activity, id: uid('act'), at: now() }, ...next.activities].slice(0, 60) };
  }
  persist(next); // throws before state changes if storage is full
  db = next;
  listeners.forEach((l) => l());
}

// keep multiple tabs in sync (admin in one tab, public site in another)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      db = load();
      listeners.forEach((l) => l());
    }
  });
}

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
}
const now = () => new Date().toISOString();

function subscribe(l: Listener) {
  listeners.add(l);
  return () => listeners.delete(l);
}

const snapshot = () => db;
/** Returns the whole (immutable) database; derive lists with useMemo in components. */
export function useDB(): Database {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
export const getDB = () => db;

/* ---------- Properties ---------- */
export type PropertyInput = Omit<Property, 'id' | 'reference' | 'createdAt' | 'updatedAt' | 'isDemo'>;

export const properties = {
  create(input: PropertyInput) {
    const maxRef = db.properties.reduce((m, p) => Math.max(m, parseInt(p.reference.split('-')[1] || '1000', 10)), 1000);
    const p: Property = { ...input, id: uid('prp'), reference: `OSP-${maxRef + 1}`, isDemo: false, createdAt: now(), updatedAt: now() };
    commit((d) => ({ ...d, properties: [p, ...d.properties] }), { kind: 'property', message: `Listed "${p.title}"` });
    return p;
  },
  update(id: string, patch: Partial<PropertyInput>, message?: string) {
    const prev = db.properties.find((p) => p.id === id);
    commit(
      (d) => ({ ...d, properties: d.properties.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: now() } : p)) }),
      { kind: 'property', message: message ?? `Updated "${patch.title ?? prev?.title}"` },
    );
  },
  remove(id: string) {
    const prev = db.properties.find((p) => p.id === id);
    commit(
      (d) => ({
        ...d,
        properties: d.properties.filter((p) => p.id !== id),
        inquiries: d.inquiries.map((q) => (q.propertyId === id ? { ...q, propertyId: null } : q)),
      }),
      { kind: 'property', message: `Deleted "${prev?.title ?? 'property'}"` },
    );
  },
};

/* ---------- Inquiries ---------- */
export type InquiryInput = Pick<Inquiry, 'type' | 'name' | 'email' | 'phone' | 'message' | 'propertyId' | 'preferredDate' | 'sellDetails' | 'source'>;

export const inquiries = {
  create(input: InquiryInput) {
    const q: Inquiry = { ...input, id: uid('inq'), status: 'new', notes: [], createdAt: now(), updatedAt: now() };
    commit((d) => ({ ...d, inquiries: [q, ...d.inquiries] }), { kind: 'inquiry', message: `New ${input.type} inquiry from ${input.name}` });
    return q;
  },
  setStatus(id: string, status: InquiryStatus) {
    const q = db.inquiries.find((x) => x.id === id);
    commit(
      (d) => ({ ...d, inquiries: d.inquiries.map((x) => (x.id === id ? { ...x, status, updatedAt: now() } : x)) }),
      { kind: 'inquiry', message: `Inquiry from ${q?.name} marked ${status.replace('_', '-')}` },
    );
  },
  addNote(id: string, text: string) {
    const note: InquiryNote = { id: uid('note'), text, createdAt: now() };
    commit((d) => ({ ...d, inquiries: d.inquiries.map((x) => (x.id === id ? { ...x, notes: [...x.notes, note], updatedAt: now() } : x)) }));
  },
  removeNote(id: string, noteId: string) {
    commit((d) => ({ ...d, inquiries: d.inquiries.map((x) => (x.id === id ? { ...x, notes: x.notes.filter((n) => n.id !== noteId) } : x)) }));
  },
  remove(id: string) {
    const q = db.inquiries.find((x) => x.id === id);
    commit((d) => ({ ...d, inquiries: d.inquiries.filter((x) => x.id !== id) }), { kind: 'inquiry', message: `Deleted inquiry from ${q?.name}` });
  },
};

/* ---------- Agents ---------- */
export type AgentInput = Omit<Agent, 'id' | 'createdAt' | 'isDemo'>;
export const agents = {
  create(input: AgentInput) {
    const a: Agent = { ...input, id: uid('agt'), isDemo: false, createdAt: now() };
    commit((d) => ({ ...d, agents: [...d.agents, a] }), { kind: 'agent', message: `Added agent ${a.name}` });
    return a;
  },
  update(id: string, patch: Partial<AgentInput>) {
    commit((d) => ({ ...d, agents: d.agents.map((a) => (a.id === id ? { ...a, ...patch } : a)) }), { kind: 'agent', message: `Updated agent ${patch.name ?? ''}`.trim() });
  },
  remove(id: string) {
    const a = db.agents.find((x) => x.id === id);
    commit(
      (d) => ({ ...d, agents: d.agents.filter((x) => x.id !== id), properties: d.properties.map((p) => (p.agentId === id ? { ...p, agentId: null } : p)) }),
      { kind: 'agent', message: `Removed agent ${a?.name}` },
    );
  },
};

/* ---------- Taxonomies ---------- */
export const categories = {
  create(c: Omit<Category, 'id' | 'isDemo'>) {
    commit((d) => ({ ...d, categories: [...d.categories, { ...c, id: uid('cat'), isDemo: false }] }), { kind: 'settings', message: `Added category ${c.name}` });
  },
  update(id: string, patch: Partial<Category>) {
    commit((d) => ({ ...d, categories: d.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  },
  remove(id: string) {
    if (db.properties.some((p) => p.categoryId === id)) throw new Error('This category is used by existing properties. Reassign them first.');
    commit((d) => ({ ...d, categories: d.categories.filter((c) => c.id !== id) }), { kind: 'settings', message: 'Removed a property category' });
  },
};
export const locations = {
  create(l: Omit<Location, 'id' | 'isDemo'>) {
    commit((d) => ({ ...d, locations: [...d.locations, { ...l, id: uid('loc'), isDemo: false }] }), { kind: 'settings', message: `Added location ${l.name}` });
  },
  update(id: string, patch: Partial<Location>) {
    commit((d) => ({ ...d, locations: d.locations.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
  },
  remove(id: string) {
    if (db.properties.some((p) => p.locationId === id)) throw new Error('This location is used by existing properties. Reassign them first.');
    commit((d) => ({ ...d, locations: d.locations.filter((l) => l.id !== id) }), { kind: 'settings', message: 'Removed a location' });
  },
};

/* ---------- Singletons ---------- */
export const site = {
  setContent(c: SiteContent) {
    commit((d) => ({ ...d, content: c }), { kind: 'settings', message: 'Updated website content' });
  },
  setCompany(c: CompanyInfo) {
    commit((d) => ({ ...d, company: c }), { kind: 'settings', message: 'Updated company information' });
  },
  setSettings(s: Settings) {
    commit((d) => ({ ...d, settings: s }), { kind: 'settings', message: 'Updated general settings' });
  },
  setAdmin(a: AdminUser) {
    commit((d) => ({ ...d, admin: a }), { kind: 'auth', message: 'Updated admin profile' });
  },
  log(message: string) {
    commit((d) => d, { kind: 'auth', message });
  },
  reset() {
    const seed = createSeed();
    persist(seed);
    db = seed;
    listeners.forEach((l) => l());
  },
};

/* ---------- Selectors ---------- */
/** Mirrors firestore.rules: every status except draft is publicly visible. */
export const isPublic = (p: Property) => p.status !== 'draft';
