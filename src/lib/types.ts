/**
 * Data models. Shaped like database rows (string ids, ISO timestamps, foreign keys)
 * so they can move to Supabase / Firebase tables without restructuring.
 */
export type ID = string;

export type ListingType = 'sale' | 'rent';
/** Available, Under offer, Sold and Rented are public. Draft is admin-only. */
export type PropertyStatus = 'available' | 'under_offer' | 'sold' | 'rented' | 'draft';
export const PROPERTY_STATUSES: PropertyStatus[] = ['available', 'under_offer', 'sold', 'rented', 'draft'];
export const PUBLIC_PROPERTY_STATUSES: PropertyStatus[] = ['available', 'under_offer', 'sold', 'rented'];
export type Completion = 'ready' | 'off_plan';
export type Furnishing = 'furnished' | 'semi_furnished' | 'unfurnished';

export interface Property {
  id: ID;
  reference: string;
  title: string;
  description: string;
  listingType: ListingType;
  status: PropertyStatus;
  price: number; // AED. Rent = per year.
  categoryId: ID;
  locationId: ID;
  bedrooms: number; // 0 = studio / not applicable
  bathrooms: number;
  area: number; // sq ft
  parking: number;
  furnishing: Furnishing;
  completion: Completion;
  images: string[];
  amenities: string[];
  features: string[];
  featured: boolean;
  agentId: ID | null;
  /** true only for records created by the admin "Import demo data" tool. */
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: ID;
  name: string;
  segment: 'residential' | 'commercial';
  isDemo: boolean;
}

export interface Location {
  id: ID;
  name: string;
  description: string;
  image: string;
  isDemo: boolean;
}

export interface Agent {
  id: ID;
  name: string;
  title: string;
  phone: string;
  whatsapp: string;
  email: string;
  languages: string[];
  specialties: string[];
  bio: string;
  experienceYears: number;
  photo: string; // optional data URL / URL; initials used when empty
  active: boolean;
  isDemo: boolean;
  createdAt: string;
}

export type InquiryStatus = 'new' | 'contacted' | 'in_progress' | 'closed';
export const INQUIRY_STATUSES: InquiryStatus[] = ['new', 'contacted', 'in_progress', 'closed'];
export type InquiryType = 'viewing' | 'property' | 'general' | 'sell';

export interface InquiryNote {
  id: ID;
  text: string;
  createdAt: string;
}

export interface Inquiry {
  id: ID;
  type: InquiryType;
  name: string;
  email: string;
  phone: string;
  message: string;
  propertyId: ID | null;
  preferredDate: string | null;
  sellDetails?: {
    location: string;
    propertyType: string;
    bedrooms: string;
    expectedPrice: string;
  };
  status: InquiryStatus;
  notes: InquiryNote[];
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  id: ID;
  name: string;
  role: string;
  quote: string;
}

export interface SiteContent {
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  introTitle: string;
  introText: string;
  stats: { id: ID; value: number; suffix: string; label: string }[];
  testimonials: Testimonial[];
  ctaTitle: string;
  ctaText: string;
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  phone: string;
  whatsapp: string; // digits only, international format, e.g. 971500000000
  email: string;
  address: string;
  hours: string;
  licence: string;
  mapUrl: string;
  socials: { instagram: string; linkedin: string; facebook: string; youtube: string };
}

export interface Settings {
  listingsPerPage: number;
  showDemoNotice: boolean;
  enableCursor: boolean;
  smoothScroll: boolean;
}

export interface AdminUser {
  name: string;
  email: string;
  password: string; // DEMO ONLY — never store plain passwords in production
  phone: string;
  role: string;
}

export interface Activity {
  id: ID;
  kind: 'property' | 'inquiry' | 'agent' | 'settings' | 'auth';
  message: string;
  at: string;
}

export interface Database {
  version: number;
  properties: Property[];
  categories: Category[];
  locations: Location[];
  agents: Agent[];
  inquiries: Inquiry[];
  content: SiteContent;
  company: CompanyInfo;
  settings: Settings;
  admin: AdminUser;
  activities: Activity[];
}
