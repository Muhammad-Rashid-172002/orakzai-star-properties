import type { Database, Inquiry, InquiryStatus, Property } from './types';
import { IMG, photos } from './images';

/** All seed content is DEMONSTRATION data — not verified real listings, people or reviews. */
export const DB_VERSION = 6;

const daysAgo = (d: number, h = 10) => {
  const t = new Date();
  t.setDate(t.getDate() - d);
  t.setHours(h, (d * 17) % 60, 0, 0);
  return t.toISOString();
};

const AMENITIES = {
  luxury: ['Private pool', 'Concierge', 'Valet parking', 'Gym', 'Spa', 'Smart home', 'Maid room', 'Private elevator', '24/7 security'],
  apartment: ['Gym', 'Swimming pool', 'Covered parking', 'Concierge', '24/7 security', 'Children\'s play area', 'Balcony'],
  villa: ['Private garden', 'Private pool', 'Maid room', 'Covered parking', 'BBQ area', 'Community park', 'Built-in wardrobes'],
  office: ['Fitted', 'Pantry', 'Meeting rooms', 'Covered parking', '24/7 access', 'Central A/C', 'Metro access'],
};

type Seed = Omit<Property, 'id' | 'reference' | 'createdAt' | 'updatedAt' | 'status' | 'isDemo'> & {
  status?: Property['status'];
  age: number;
};

const P: Seed[] = [
  {
    title: 'Sky Penthouse with Burj Khalifa Views',
    description:
      'A full-floor penthouse crowning one of Downtown Dubai\'s most recognised residences. Floor-to-ceiling glazing frames uninterrupted views of Burj Khalifa and the Dubai Fountain, while a private elevator opens directly into a double-height living salon. Finished in Italian marble, smoked oak and brushed brass, with a chef\'s kitchen, a wraparound terrace and a plunge pool overlooking the Boulevard.',
    listingType: 'sale', price: 32500000, categoryId: 'cat-penthouse', locationId: 'loc-downtown',
    bedrooms: 4, bathrooms: 5, area: 6850, parking: 3, furnishing: 'furnished', completion: 'ready',
    images: photos('penthouseNightView', 'penthouseDining', 'livingChandelier', 'kitchenMarble', 'bedroomCrystal', 'bathMarble'),
    amenities: AMENITIES.luxury, featured: true, agentId: 'agt-1', age: 3,
    features: ['Full-floor layout', 'Burj Khalifa & Fountain views', 'Private elevator', 'Terrace plunge pool'],
  },
  {
    title: 'Signature Frond Villa on Palm Jumeirah',
    description:
      'A contemporary beachfront mansion on the fronds of Palm Jumeirah with 70 feet of private beach. The ground floor flows from a formal reception into an infinity-edge pool deck facing the Dubai Marina skyline. Upstairs, six en-suite bedrooms include a principal suite with a private terrace, dressing room and spa bathroom. A cinema, gym and staff quarters complete the residence.',
    listingType: 'sale', price: 48000000, categoryId: 'cat-villa', locationId: 'loc-palm',
    bedrooms: 6, bathrooms: 7, area: 10200, parking: 4, furnishing: 'unfurnished', completion: 'ready',
    images: photos('villaAerialLagoon', 'villaWhitePool', 'poolBeachPalms', 'penthouseStair', 'kitchenIsland', 'bedroomChandelier', 'bathDouble'),
    amenities: [...AMENITIES.villa, 'Private beach', 'Home cinema'], featured: true, agentId: 'agt-2', age: 6,
    features: ['Private beach access', 'Infinity pool', 'Marina skyline views', 'Home cinema'],
  },
  {
    title: 'Waterfront 2 Bedroom Marina Residence',
    description:
      'A bright, upgraded two-bedroom apartment on a high floor with full Marina and sea views. Open-plan living with a fitted kitchen, a generous balcony and two en-suite bedrooms. Residents enjoy direct promenade access, a temperature-controlled pool and a fully equipped gym, with JBR beach and the tram a short walk away.',
    listingType: 'rent', price: 185000, categoryId: 'cat-apartment', locationId: 'loc-marina',
    bedrooms: 2, bathrooms: 3, area: 1420, parking: 1, furnishing: 'furnished', completion: 'ready',
    images: photos('marinaReflections', 'livingWindows', 'kitchenWhite', 'bedroomWhite'),
    amenities: AMENITIES.apartment, featured: false, agentId: 'agt-3', age: 2,
    features: ['Full Marina view', 'High floor', 'Upgraded interiors', 'Walk to JBR beach'],
  },
  {
    title: 'Canal-View Grade A Office, Business Bay',
    description:
      'A fitted Grade A office suite overlooking Dubai Water Canal, ready for immediate occupation. The space includes a reception, eight workstations, two private offices, a boardroom and a pantry. Located in a LEED-rated tower with excellent access to Sheikh Zayed Road and Business Bay Metro.',
    listingType: 'sale', price: 4600000, categoryId: 'cat-office', locationId: 'loc-business-bay',
    bedrooms: 0, bathrooms: 2, area: 2300, parking: 3, furnishing: 'furnished', completion: 'ready',
    images: photos('officeGlass', 'officeCityView', 'officeLobby', 'officeMeeting', 'towerBlue'),
    amenities: AMENITIES.office, featured: false, agentId: 'agt-4', age: 9,
    features: ['Canal views', 'Fully fitted', 'LEED-rated tower', 'Near metro'],
  },
  {
    title: 'Modern Family Townhouse in JVC',
    description:
      'A three-bedroom corner townhouse in a gated community within Jumeirah Village Circle. Light-filled living and dining, a closed kitchen, a private landscaped garden and a roof terrace. The community offers pools, parks and play areas with schools and Circle Mall close by.',
    listingType: 'sale', price: 2350000, categoryId: 'cat-townhouse', locationId: 'loc-jvc',
    bedrooms: 3, bathrooms: 4, area: 2150, parking: 2, furnishing: 'unfurnished', completion: 'ready',
    images: photos('townhouseWhite', 'townhouseRow', 'livingCream', 'kitchenBreakfast'),
    amenities: AMENITIES.villa, featured: false, agentId: 'agt-3', age: 12,
    features: ['Corner unit', 'Roof terrace', 'Gated community', 'Close to schools'],
  },
  {
    title: 'Arabian Ranches Garden Villa',
    description:
      'An elegant four-bedroom villa backing onto the community park in Arabian Ranches. The renovated interior features a large family room, a formal dining area and an upgraded kitchen. The landscaped garden includes a private pool and shaded seating, ideal for families seeking space and calm.',
    listingType: 'rent', price: 395000, categoryId: 'cat-villa', locationId: 'loc-ranches',
    bedrooms: 4, bathrooms: 5, area: 4100, parking: 2, furnishing: 'unfurnished', completion: 'ready',
    images: photos('villaDuskPalms', 'villaLapPool', 'livingFireplace', 'kitchenPatio', 'bedroomBench'),
    amenities: AMENITIES.villa, featured: true, agentId: 'agt-2', age: 4,
    features: ['Backs onto park', 'Private pool', 'Renovated', 'Family community'],
  },
  {
    title: 'Boulevard 1 Bedroom Residence, Downtown',
    description:
      'A refined one-bedroom apartment steps from Dubai Mall and the Opera District. Fully furnished in a calm neutral palette with a balcony facing the Boulevard. The building offers a residents\' lounge, pool and gym with 24-hour concierge.',
    listingType: 'rent', price: 140000, categoryId: 'cat-apartment', locationId: 'loc-downtown',
    bedrooms: 1, bathrooms: 2, area: 860, parking: 1, furnishing: 'furnished', completion: 'ready',
    images: photos('livingOpenKitchen', 'livingAmbient', 'bedroomTufted', 'burjKhalifaNight'),
    amenities: AMENITIES.apartment, featured: false, agentId: 'agt-1', age: 1,
    features: ['Boulevard view', 'Walk to Dubai Mall', 'Fully furnished', 'Concierge'],
  },
  {
    title: 'Shoreline Beach Apartment, Palm Jumeirah',
    description:
      'A spacious three-bedroom apartment in the Shoreline residences with private beach and pool access. Full sea views from the living room and principal bedroom, a large terrace and a separate maid\'s room. A rare opportunity for both end users and investors seeking a beachfront address.',
    listingType: 'sale', price: 6900000, categoryId: 'cat-apartment', locationId: 'loc-palm',
    bedrooms: 3, bathrooms: 4, area: 2050, parking: 2, furnishing: 'unfurnished', completion: 'ready',
    images: photos('poolInfinityBay', 'roomOceanView', 'penthouseOcean', 'bedroomMinimal', 'bathTub'),
    amenities: [...AMENITIES.apartment, 'Private beach'], featured: false, agentId: 'agt-2', age: 15,
    features: ['Full sea view', 'Beach access', 'Maid room', 'Large terrace'],
  },
  {
    title: 'Marina Duplex Penthouse',
    description:
      'A duplex penthouse spanning the top two floors of a landmark Marina tower. A sweeping staircase connects the entertaining level to four bedroom suites, and a private roof deck with a jacuzzi looks over the Arabian Gulf, Palm Jumeirah and Ain Dubai.',
    listingType: 'rent', price: 780000, categoryId: 'cat-penthouse', locationId: 'loc-marina',
    bedrooms: 4, bathrooms: 5, area: 4800, parking: 3, furnishing: 'furnished', completion: 'ready',
    images: photos('poolRooftopDusk', 'penthouseWindowView', 'marinaNight', 'kitchenWine', 'bedroomCloset'),
    amenities: AMENITIES.luxury, featured: true, agentId: 'agt-1', age: 5,
    features: ['Duplex layout', 'Roof deck with jacuzzi', 'Sea & Palm views', 'Furnished'],
  },
  {
    title: 'Investor Studio, Business Bay',
    description:
      'A well-laid-out studio in a newly completed tower in Business Bay, offering strong rental demand from professionals. Fitted kitchen, built-in wardrobes and a balcony with canal glimpses, plus full building amenities.',
    listingType: 'sale', price: 920000, categoryId: 'cat-apartment', locationId: 'loc-business-bay',
    bedrooms: 0, bathrooms: 1, area: 480, parking: 1, furnishing: 'unfurnished', completion: 'ready',
    images: photos('apartmentLouvres', 'livingCondo', 'bathShower'),
    amenities: AMENITIES.apartment, featured: false, agentId: 'agt-4', age: 20,
    features: ['Strong rental demand', 'New building', 'Balcony', 'Canal glimpses'],
  },
  {
    title: 'Contemporary Villa in Dubai Hills Estate',
    description:
      'A newly built five-bedroom villa on a golf-course plot in Dubai Hills Estate. Clean architectural lines, double-height glazing and a seamless indoor-outdoor living space opening to a pool terrace with fairway views. Smart-home controls, a basement entertainment level and a landscaped garden.',
    listingType: 'sale', price: 14750000, categoryId: 'cat-villa', locationId: 'loc-hills',
    bedrooms: 5, bathrooms: 6, area: 6300, parking: 3, furnishing: 'unfurnished', completion: 'ready',
    images: photos('villaLitDusk', 'villaDuskInfinity', 'villaReflection', 'villaPalms'),
    amenities: [...AMENITIES.villa, 'Smart home', 'Golf course views'], featured: true, agentId: 'agt-2', age: 7,
    features: ['Golf-course plot', 'Brand new', 'Smart home', 'Basement level'],
  },
  {
    title: 'Retail Unit on JVC Community Strip',
    description:
      'A ground-floor retail unit with full glass frontage on a busy community strip in JVC. Suitable for a café, clinic or boutique, with shell-and-core handover, dedicated parking and high footfall from surrounding residential towers.',
    listingType: 'rent', price: 160000, categoryId: 'cat-retail', locationId: 'loc-jvc',
    bedrooms: 0, bathrooms: 1, area: 1100, parking: 2, furnishing: 'unfurnished', completion: 'ready',
    images: photos('retailArch', 'retailBoutique'),
    amenities: ['Glass frontage', 'Dedicated parking', 'Central A/C', 'High footfall'], featured: false, agentId: 'agt-4', age: 11,
    features: ['Ground floor', 'Glass frontage', 'High footfall', 'Flexible use'],
  },
  {
    title: 'Classic 3 Bedroom Villa, Arabian Ranches',
    description:
      'A well-maintained three-bedroom villa on a quiet street close to the community centre. Spacious living and dining, a study, and a mature garden with room for a pool. Ideal as a first family villa or a long-term rental investment.',
    listingType: 'sale', price: 5800000, categoryId: 'cat-villa', locationId: 'loc-ranches',
    bedrooms: 3, bathrooms: 4, area: 3300, parking: 2, furnishing: 'unfurnished', completion: 'ready',
    images: photos('villaEstateLawn', 'villaSingleStorey', 'villaModernPool', 'villaTropical'),
    amenities: AMENITIES.villa, featured: false, agentId: 'agt-3', age: 18, status: 'under_offer',
    features: ['Quiet street', 'Study room', 'Mature garden', 'Near community centre'],
  },
  {
    title: 'Off-Plan Branded Residence, Downtown',
    description:
      'A two-bedroom branded residence in an off-plan tower in Downtown Dubai, with a flexible post-handover payment plan. Hotel-style services, a sky pool and residents\' club, and views toward Burj Khalifa. Handover is scheduled with the developer; details available on request.',
    listingType: 'sale', price: 4250000, categoryId: 'cat-apartment', locationId: 'loc-downtown',
    bedrooms: 2, bathrooms: 3, area: 1350, parking: 1, furnishing: 'furnished', completion: 'off_plan',
    images: photos('burjKhalifaTwilight', 'poolTowers', 'lobbyLounge', 'officeLounge'),
    amenities: [...AMENITIES.apartment, 'Hotel services', 'Sky pool'], featured: false, agentId: 'agt-1', age: 8,
    features: ['Branded residence', 'Payment plan', 'Burj views', 'Sky pool'],
  },
];

const properties: Omit<Property, 'isDemo'>[] = P.map(({ age, status, ...p }, i) => ({
  ...p,
  id: `prp-${i + 1}`,
  reference: `OSP-${1001 + i}`,
  status: status ?? 'available',
  createdAt: daysAgo(age),
  updatedAt: daysAgo(Math.max(0, age - 1)),
}));

const people = [
  ['Ayesha Rahman', 'ayesha.r@example.com', '+971 50 123 4410'],
  ['Michael Turner', 'm.turner@example.com', '+44 7700 900412'],
  ['Hamad Al Suwaidi', 'hamad.s@example.com', '+971 55 210 7733'],
  ['Elena Petrova', 'elena.p@example.com', '+971 52 880 1290'],
  ['Faisal Qureshi', 'faisal.q@example.com', '+971 56 441 9021'],
  ['Priya Nair', 'priya.n@example.com', '+971 50 776 3014'],
  ['Omar Haddad', 'omar.h@example.com', '+971 54 330 6612'],
  ['Sophie Laurent', 's.laurent@example.com', '+33 6 12 34 56 78'],
  ['Zain Malik', 'zain.m@example.com', '+971 58 902 1147'],
  ['Noura Al Mansoori', 'noura.m@example.com', '+971 50 664 2208'],
  ['David Chen', 'd.chen@example.com', '+971 52 118 4450'],
  ['Fatima Yusuf', 'fatima.y@example.com', '+971 55 773 0919'],
];
const statuses: InquiryStatus[] = ['new', 'new', 'contacted', 'in_progress', 'closed', 'closed', 'new', 'contacted', 'in_progress', 'new', 'closed', 'contacted'];
const msgs = [
  'I would like to arrange a viewing this weekend if possible.',
  'Is the price negotiable? Please share the service charges.',
  'Interested for my family — can you confirm the handover condition?',
  'Please send the floor plan and payment options.',
  'Looking for a long-term lease, available from next month.',
  'Could you share similar options in the same community?',
];

const inquiries: Inquiry[] = Array.from({ length: 26 }, (_, i) => {
  const [name, email, phone] = people[i % people.length];
  const prop = properties[(i * 5) % properties.length];
  const type: Inquiry['type'] = i % 7 === 3 ? 'sell' : i % 5 === 4 ? 'general' : i % 2 ? 'viewing' : 'property';
  const age = Math.floor((i * 29) / 26) + (i % 3 === 0 ? 0 : 1);
  const status = i < 4 ? 'new' : statuses[i % statuses.length];
  return {
    id: `inq-${i + 1}`,
    type,
    name, email, phone,
    message: type === 'sell' ? 'I would like a valuation for my property and to discuss listing it with you.' : type === 'general' ? 'Please call me to discuss investment opportunities in Dubai.' : msgs[i % msgs.length],
    propertyId: type === 'sell' || type === 'general' ? null : prop.id,
    preferredDate: type === 'viewing' ? daysAgo(-((i % 6) + 2)).slice(0, 10) : null,
    sellDetails: type === 'sell' ? { location: 'Dubai Marina', propertyType: 'Apartment', bedrooms: '2', expectedPrice: 'AED 2,400,000' } : undefined,
    status,
    notes: status !== 'new' ? [{ id: `note-${i}`, text: 'Called client, shared brochure and availability.', createdAt: daysAgo(Math.max(0, age - 1), 15) }] : [],
    source: type === 'sell' ? 'Sell your property form' : type === 'general' ? 'Contact page' : type === 'viewing' ? 'Viewing request' : 'Property enquiry',
    createdAt: daysAgo(age, 9 + (i % 8)),
    updatedAt: daysAgo(Math.max(0, age - 1)),
  };
});

/** Marks every record as demo data so it can be told apart from real records and bulk-removed safely. */
const demo = <T extends object>(xs: T[]) => xs.map((x) => ({ ...x, isDemo: true }));

export function createSeed(): Database {
  return {
    version: DB_VERSION,
    properties: demo(properties),
    categories: demo([
      { id: 'cat-apartment', name: 'Apartment', segment: 'residential' as const },
      { id: 'cat-villa', name: 'Villa', segment: 'residential' as const },
      { id: 'cat-penthouse', name: 'Penthouse', segment: 'residential' as const },
      { id: 'cat-townhouse', name: 'Townhouse', segment: 'residential' as const },
      { id: 'cat-office', name: 'Office', segment: 'commercial' as const },
      { id: 'cat-retail', name: 'Retail', segment: 'commercial' as const },
    ]),
    locations: demo([
      { id: 'loc-downtown', name: 'Downtown Dubai', image: IMG.burjKhalifaDay, description: 'Home to Burj Khalifa, Dubai Mall and the Opera District — the city\'s most prestigious urban address.' },
      { id: 'loc-marina', name: 'Dubai Marina', image: IMG.marinaSea, description: 'Waterfront towers, yacht berths and the promenade, minutes from JBR beach.' },
      { id: 'loc-palm', name: 'Palm Jumeirah', image: IMG.palmAtlantis, description: 'Iconic island living with private beaches, signature villas and resort residences.' },
      { id: 'loc-business-bay', name: 'Business Bay', image: IMG.businessBayNight, description: 'A central business district on Dubai Water Canal with offices and canal-side homes.' },
      { id: 'loc-jvc', name: 'Jumeirah Village Circle', image: IMG.communityTownhouses, description: 'A family-friendly community of townhouses and apartments with strong rental yields.' },
      { id: 'loc-ranches', name: 'Arabian Ranches', image: IMG.skylineVillas, description: 'Established villa community with golf, equestrian centre, parks and schools.' },
      { id: 'loc-hills', name: 'Dubai Hills Estate', image: IMG.skylinePalms, description: 'Green master community around an 18-hole championship golf course.' },
    ]),
    agents: demo([
      { id: 'agt-1', name: 'Sara Haddad', title: 'Senior Property Consultant', phone: '+971 50 000 0101', whatsapp: '971500000101', email: 'sara@orakzaistar.ae', languages: ['English', 'Arabic', 'French'], specialties: ['Downtown Dubai', 'Penthouses'], bio: 'Specialises in prime Downtown and Marina residences for international buyers.', experienceYears: 9, photo: '', active: true, createdAt: daysAgo(400) },
      { id: 'agt-2', name: 'Daniyal Khan', title: 'Villa & Waterfront Specialist', phone: '+971 50 000 0102', whatsapp: '971500000102', email: 'daniyal@orakzaistar.ae', languages: ['English', 'Urdu', 'Hindi', 'Pashto'], specialties: ['Palm Jumeirah', 'Villas'], bio: 'Advises families and investors on villa communities and beachfront homes.', experienceYears: 7, photo: '', active: true, createdAt: daysAgo(380) },
      { id: 'agt-3', name: 'Layla Mansour', title: 'Leasing Manager', phone: '+971 50 000 0103', whatsapp: '971500000103', email: 'layla@orakzaistar.ae', languages: ['English', 'Arabic'], specialties: ['Leasing', 'JVC', 'Dubai Marina'], bio: 'Leads residential leasing, from tenant matching to tenancy contracts and Ejari.', experienceYears: 6, photo: '', active: true, createdAt: daysAgo(300) },
      { id: 'agt-4', name: 'James Whitmore', title: 'Commercial Property Advisor', phone: '+971 50 000 0104', whatsapp: '971500000104', email: 'james@orakzaistar.ae', languages: ['English'], specialties: ['Offices', 'Retail', 'Business Bay'], bio: 'Helps businesses lease and acquire offices and retail space across Dubai.', experienceYears: 11, photo: '', active: true, createdAt: daysAgo(250) },
    ]),
    inquiries,
    content: {
      heroEyebrow: 'Luxury real estate in Dubai',
      heroTitle: 'Discover Extraordinary Living',
      heroSubtitle: 'Exceptional Properties. Timeless Luxury. Unmatched Experiences.',
      introTitle: 'A boutique agency with a global outlook',
      introText: 'Orakzai Star Properties LLC is a Dubai real estate brokerage serving buyers, sellers, tenants and investors from around the world. We combine local market knowledge with a discreet, personal service — curating exceptional homes and commercial spaces, negotiating with care and handling every step from first viewing to transfer.',
      stats: [
        { id: 's1', value: 14, suffix: '+', label: 'Curated listings' },
        { id: 's2', value: 7, suffix: '', label: 'Prime communities' },
        { id: 's3', value: 4, suffix: '', label: 'Dedicated advisors' },
        { id: 's4', value: 24, suffix: '/7', label: 'WhatsApp support' },
      ],
      testimonials: [
        { id: 't1', name: 'Sample client', role: 'Villa buyer, Dubai Hills', quote: 'The team understood exactly what our family needed and made the whole purchase calm and transparent.' },
        { id: 't2', name: 'Sample client', role: 'Investor, Business Bay', quote: 'Clear advice on yields and service charges, and fast responses on WhatsApp at every step.' },
        { id: 't3', name: 'Sample client', role: 'Tenant, Dubai Marina', quote: 'We viewed three apartments in one afternoon and signed the same week. Professional from start to finish.' },
      ],
      ctaTitle: 'Speak with a property advisor today',
      ctaText: 'Tell us what you are looking for and we will prepare a private shortlist within 24 hours.',
    },
    company: {
      name: 'Orakzai Star Properties LLC',
      tagline: 'Exceptional properties. Extraordinary living.',
      phone: '+971 4 000 0000',
      whatsapp: '971500000000',
      email: 'info@orakzaistar.ae',
      address: 'Business Bay, Dubai, United Arab Emirates',
      hours: 'Mon – Sat, 9:00 am – 7:00 pm',
      licence: '',
      mapUrl: 'https://maps.google.com/?q=Business+Bay+Dubai',
      socials: { instagram: 'https://instagram.com', linkedin: 'https://linkedin.com', facebook: 'https://facebook.com', youtube: 'https://youtube.com' },
    },
    settings: { listingsPerPage: 9, showDemoNotice: true, enableCursor: true, smoothScroll: true },
    admin: { name: 'Admin', email: 'admin@orakzaistar.ae', password: 'OSP@demo2026', phone: '+971 50 000 0000', role: 'Administrator' },
    activities: [
      { id: 'act-1', kind: 'property', message: 'Listed "Investor Studio, Business Bay"', at: daysAgo(20) },
      { id: 'act-2', kind: 'property', message: 'Marked "Classic 3 Bedroom Villa" as Under Offer', at: daysAgo(6) },
      { id: 'act-3', kind: 'inquiry', message: 'Inquiry from Hamad Al Suwaidi closed', at: daysAgo(4) },
      { id: 'act-4', kind: 'property', message: 'Featured "Sky Penthouse with Burj Khalifa Views"', at: daysAgo(3) },
      { id: 'act-5', kind: 'agent', message: 'Updated profile for Layla Mansour', at: daysAgo(2) },
    ],
  };
}
