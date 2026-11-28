const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=75`;

export type PhotoCategory = 'villa' | 'pool' | 'penthouse' | 'living' | 'kitchen' | 'bedroom' | 'bathroom' | 'office' | 'commercial' | 'retail' | 'townhouse' | 'apartment' | 'dubai';
type Photo = { src: string; alt: string; category: PhotoCategory };
const P = (id: string, category: PhotoCategory, alt: string): Photo => ({ src: U(id), category, alt });

/**
 * Central photo catalogue. Every entry was found via Unsplash search (free Unsplash License,
 * Unsplash+ premium images excluded), visually checked against its category and load-tested.
 * Demonstration photography only — replace with the client's own listing photos before launch.
 */
export const PHOTOS = {
  // villas & exteriors
  villaWhitePool: P('1613977257365-aaae5a9817ff', 'villa', 'White modern villa with swimming pool and palm trees'),
  villaDuskInfinity: P('1544984243-ec57ea16fe25', 'villa', 'Contemporary villa with infinity pool at golden hour'),
  villaReflection: P('1599777560450-e462cffc5368', 'villa', 'Modern villa reflected in its pool'),
  villaLapPool: P('1596178067639-5c6e68aea6dc', 'villa', 'Villa garden with lap pool and palms'),
  villaTropical: P('1582610116397-edb318620f90', 'villa', 'Villa with private pool in a tropical garden'),
  villaModernPool: P('1602343168117-bb8ffe3e2e9f', 'villa', 'Modern white two-storey villa with pool'),
  villaPalms: P('1745761320791-5ae142edee8c', 'villa', 'Modern luxury house among palm trees'),
  villaDuskPalms: P('1719887805632-de5be825f72b', 'villa', 'Modern villa with large windows and palm trees'),
  villaLitDusk: P('1748063578185-3d68121b11ff', 'villa', 'Contemporary villa exterior lit at dusk'),
  villaAerialLagoon: P('1640880997996-c166edb0ba5e', 'villa', 'Aerial view of a waterfront villa with pool'),
  villaEstateLawn: P('1743819455744-05417bf55cea', 'villa', 'Dubai villa with landscaped green lawn'),
  villaSingleStorey: P('1786550860403-4a58f184643e', 'villa', 'Single-storey family villa with palm trees at dusk'),
  // pools & terraces
  poolInfinityBay: P('1543489822-c49534f3271f', 'pool', 'Infinity pool overlooking the sea'),
  poolRooftopDusk: P('1776363497229-616cc7a541fe', 'pool', 'Rooftop infinity pool at dusk'),
  poolBeachPalms: P('1664876080601-acf03b40c5e3', 'pool', 'Pool deck with loungers beside the sea'),
  poolTowers: P('1698948684109-01de0994a832', 'pool', 'Residents\' pool surrounded by towers'),
  // penthouse & living
  penthouseWindowView: P('1568115286680-d203e08a8be6', 'penthouse', 'Penthouse lounge with floor-to-ceiling glass'),
  penthouseNightView: P('1758448511322-8bfc73daf606', 'penthouse', 'Penthouse living room with city views'),
  penthouseOcean: P('1758448511320-05d7d28f4298', 'penthouse', 'Living room with large windows and ocean view'),
  penthouseStair: P('1776362355123-ca966d36e29c', 'penthouse', 'Double-height living room with staircase'),
  penthouseDining: P('1747380755783-61befe9b3da7', 'penthouse', 'Luxury dining room with city view at night'),
  roomOceanView: P('1707484687082-9493754d389f', 'apartment', 'Bright room with sea view'),
  livingWindows: P('1757924461488-ef9ad0670978', 'living', 'Modern living room with large windows'),
  livingFireplace: P('1757524503555-b62633f47670', 'living', 'Living room with fireplace and tall windows'),
  livingAmbient: P('1772112334845-86016056137b', 'living', 'Modern living room with ambient lighting'),
  livingChandelier: P('1758448755778-90ebf4d0f1e7', 'living', 'Luxurious living room with chandelier'),
  livingOpenKitchen: P('1741764014072-68953e93cd48', 'living', 'Open-plan living room and kitchen'),
  livingCream: P('1768144092684-c1a5dd6c7aad', 'living', 'Living room with cream sofa'),
  livingCondo: P('1565623833408-d77e39b88af6', 'apartment', 'Apartment living area'),
  // kitchens
  kitchenIsland: P('1778731660397-6a66493be391', 'kitchen', 'Modern kitchen with island and bar stools'),
  kitchenPatio: P('1786053538161-501fbdd89629', 'kitchen', 'Kitchen opening onto the patio'),
  kitchenMarble: P('1785535573585-8f962fa3cda5', 'kitchen', 'Kitchen with marble island'),
  kitchenWine: P('1783841193339-9a2ec13b4118', 'kitchen', 'Contemporary kitchen with wine storage'),
  kitchenWhite: P('1683629357963-adf2b1fa9ad9', 'kitchen', 'White kitchen with marble counters'),
  kitchenBreakfast: P('1638886043487-72d203fa66b6', 'kitchen', 'Kitchen island with four bar stools'),
  // bedrooms
  bedroomChandelier: P('1616594039964-ae9021a400a0', 'bedroom', 'Bedroom with upholstered bed and gold chandelier'),
  bedroomBench: P('1784653549288-07343300a44f', 'bedroom', 'Modern bedroom with bench and chandelier'),
  bedroomMinimal: P('1765862835260-47843a7bba45', 'bedroom', 'Minimalist principal bedroom'),
  bedroomCloset: P('1776510991868-86ccfa4cf661', 'bedroom', 'Bedroom with open dressing area'),
  bedroomCrystal: P('1617098900591-3f90928e8c54', 'bedroom', 'Bedroom with crystal chandelier'),
  bedroomWhite: P('1778731525620-ae459167c176', 'bedroom', 'Bright bedroom with white bench'),
  bedroomTufted: P('1505693416388-ac5ce068fe85', 'bedroom', 'Bedroom with tufted headboard'),
  // bathrooms
  bathDouble: P('1781344334947-60c704bafd51', 'bathroom', 'Bathroom with double vanity and freestanding tub'),
  bathMarble: P('1765745518673-b562b7304a53', 'bathroom', 'Marble and wood bathroom'),
  bathTub: P('1771372012124-f7696f374a5a', 'bathroom', 'Bathroom with freestanding bathtub'),
  bathShower: P('1584622650111-993a426fbf0a', 'bathroom', 'Modern bathroom with walk-in shower'),
  // offices & commercial
  officeLobby: P('1758448500688-3ababa93fd67', 'office', 'Office lobby with marble reception desk'),
  officeCityView: P('1760611656071-a8bef0578874', 'office', 'Office with city view through large windows'),
  officeGlass: P('1497366754035-f200968a6e72', 'office', 'Office corridor with glass partitions'),
  officeLounge: P('1774953037913-af0cf688491a', 'office', 'Office breakout lounge'),
  officeMeeting: P('1497366811353-6870744d04b2', 'office', 'Office meeting area'),
  lobbyLounge: P('1587702068694-a909ef4aa346', 'commercial', 'Lobby lounge overlooking the city'),
  towerBlue: P('1582647509711-c8aa8a8bda71', 'commercial', 'Glass office tower'),
  towerCurve: P('1622533087594-627c3aa0d68a', 'commercial', 'Curved glass office building'),
  towerFacade: P('1621831337128-35676ca30868', 'commercial', 'Glass-walled commercial building'),
  retailArch: P('1759050486852-fdfe2fdc7bea', 'retail', 'Modern store interior with arched ceiling'),
  retailBoutique: P('1769107805412-90d9191d53e9', 'retail', 'Boutique retail interior'),
  // townhouses & apartment buildings
  townhouseWhite: P('1657346088167-b982455bf29a', 'townhouse', 'Modern three-storey townhouse at dusk'),
  townhouseHill: P('1778375744848-e7757f0254e6', 'townhouse', 'Row of modern white townhouses'),
  townhouseRow: P('1787788185263-caeb1585dd1c', 'townhouse', 'Modern townhouses with black balconies'),
  apartmentLouvres: P('1790214120388-944c0187239c', 'apartment', 'Apartment building with glass balconies'),
  // Dubai
  burjKhalifaDay: P('1512453979798-5ea266f8880c', 'dubai', 'Burj Khalifa and the Downtown Dubai skyline'),
  burjKhalifaNight: P('1634007626524-f47fa37810a7', 'dubai', 'Burj Khalifa above the illuminated skyline'),
  burjKhalifaTwilight: P('1708361089093-beef4c4584e7', 'dubai', 'Downtown Dubai skyscrapers at twilight'),
  downtownDusk: P('1651467606797-e1c660cf3fda', 'dubai', 'Downtown Dubai under a dusk sky'),
  dubaiNightAerial: P('1652707228067-25672fa0b082', 'dubai', 'Dubai at night from a skyscraper'),
  marinaNight: P('1765801122549-2c11dc9cbd78', 'dubai', 'Dubai Marina towers and boats at night'),
  marinaSunset: P('1768463852019-4881a17a1c0e', 'dubai', 'Boat sailing past Marina towers at sunset'),
  marinaSea: P('1611577810610-642f8ac05c32', 'dubai', 'Dubai Marina high-rises by the sea'),
  marinaReflections: P('1768463852068-cc277b8baf35', 'dubai', 'Marina skyscrapers reflected in the water'),
  marinaBoats: P('1722502831583-b4e93ecc6027', 'dubai', 'Yachts berthed in Dubai Marina'),
  palmAtlantis: P('1786991810391-e28ee367c3aa', 'dubai', 'Aerial view of Palm Jumeirah'),
  palmIsland: P('1640808476588-e96ae8e7a419', 'dubai', 'Aerial view of a Palm Jumeirah frond'),
  skylineVillas: P('1787401316243-e56a69d9df52', 'dubai', 'Dubai skyline rising above villa communities'),
  burjAlArab: P('1518684079-3c830dcef090', 'dubai', 'Burj Al Arab on the Jumeirah coast'),
  burjAlArabSea: P('1546412414-e1885259563a', 'dubai', 'Burj Al Arab seen from the sea'),
  skylinePalms: P('1580674684081-7617fbf3d745', 'dubai', 'Dubai high-rises and palm trees by the water'),
  communityTownhouses: P('1743819458014-f5cf74f175e3', 'dubai', 'Townhouses against a hazy Dubai skyline'),
  businessBayNight: P('1526495124232-a04e1849168c', 'dubai', 'Business Bay towers at night'),
} as const;

export type PhotoKey = keyof typeof PHOTOS;
const byKey = (k: PhotoKey) => PHOTOS[k].src;
export const photos = (...keys: PhotoKey[]) => keys.map(byKey);
export const altFor = (src: string) => Object.values(PHOTOS).find((p) => p.src === src)?.alt;

/** Page-level imagery. */
export const IMG = Object.fromEntries(Object.entries(PHOTOS).map(([k, v]) => [k, v.src])) as Record<PhotoKey, string>;

/** Builds a sized variant for responsive loading (Unsplash CDN only). */
export function sized(src: string, width: number): string {
  if (!src || !src.includes('images.unsplash.com')) return src;
  return src.replace(/([?&])w=\d+/, '$1').replace(/[?&]$/, '') + `&w=${width}`;
}

export function srcSet(src: string, widths = [480, 800, 1200, 1600]): string | undefined {
  if (!src.includes('images.unsplash.com')) return undefined;
  return widths.map((w) => `${sized(src, w)} ${w}w`).join(', ');
}

/** Image library offered in the admin "select image" picker. */
export const IMAGE_LIBRARY: { label: string; src: string; category: PhotoCategory }[] = Object.values(PHOTOS).map((p) => ({ label: p.alt, src: p.src, category: p.category }));

/** Downscale and compress a user-selected image to a data URL so it fits demo storage. */
export function compressImage(file: File, maxSide = 1400, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('Please choose an image file.'));
    if (file.size > 15 * 1024 * 1024) return reject(new Error('Image is larger than 15 MB.'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const ctx = c.getContext('2d');
      if (!ctx) return reject(new Error('Canvas unavailable'));
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that image.'));
    };
    img.src = url;
  });
}
