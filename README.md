# Orakzai Star Properties LLC — Website & Admin Dashboard (Client Demo)

A luxury Dubai real-estate website and admin dashboard by **KorvenzaTech**. It is built with React, TypeScript, Vite and Tailwind CSS. The hero is a path-traced CGI film of a villa, rendered in Blender Cycles, whose playback is driven by scrolling through GSAP ScrollTrigger.

> **Demo status:** all listings, agents, testimonials and photographs are **demonstration content**. They are not verified Orakzai Star Properties listings. Photography comes from Unsplash under the Unsplash License and should be replaced with the client's own photos before launch.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → dist/
npm run preview    # serve the production build
npm run build:film   # (optional) rebuild the hero film from rendered frames / approved clips
```

Requires Node 18+.

### Demo admin credentials

| URL | Email | Password |
|---|---|---|
| `/admin/login` | `admin@orakzaistar.ae` | `OSP@demo2026` |

The login screen also has a **Fill demo credentials** button.

---

## Features

### Public website
- **Cinematic hero:** a photoreal CGI film of a contemporary Dubai villa, path-traced in Blender Cycles with global illumination, glass refraction, pool water, golden-hour sky and warm interior and exterior lighting. The film's playhead follows the scroll, smoothed with no jumps, through six shots: aerial establishing shot → approach → sweep around the front → glass façade and balconies → pool and garden → final wide. Chapter captions and the closing call to action are timed to the shots. Phones get the film as a muted autoplay loop; reduced-motion users get a still frame.
- **Photography:** 86 Unsplash photos, each checked for category and load, in one catalogue (`src/lib/images.ts`) with alt text. Every listing has its own gallery with no photo shared between listings: villas get villa photos, penthouses get penthouse interiors, offices get offices, and so on. Responsive `srcset`, lazy loading and an on-brand fallback if an image fails.
- **Pages:** Home, All/Buy/Rent/Featured listings, property details, About, Services, Contact, Sell your property, Agents, Privacy policy and a 404 page.
- **Search and filters:** location, price range, type, bedrooms, bathrooms, buy/rent, sort and title search. All filters are stored in the URL, so results can be shared.
- **Property details:** gallery with full-screen lightbox, specifications, features, amenities, an agent card (WhatsApp / call / email), a viewing request form and similar properties.
- **Forms** (viewing, contact, valuation): validated and saved as inquiries in the dashboard.
- **Motion:** Lenis smooth scrolling, word-by-word headline reveals, gold line draws, parallax, animated counters, a cinematic featured showcase, card hover depth and page transitions.

### Admin dashboard (`/admin`)
- **Overview:** statistics, a 14-day inquiry chart, pipeline donut, listings by location, inquiry sources, activity feed, and recent listings and inquiries.
- **Properties:** full CRUD. Upload photos from a device (compressed automatically), pick from the photo library or paste a URL. Reorder photos and set the cover. Edit status, featured flag, amenities, key features and assigned agent.
- **Inquiries:** search, filter by status and type, view details and the related property, update status (New → Contacted → Follow-up → Converted → Closed), add internal notes and delete.
- **Also included:** Agents (CRUD, active toggle, assigned properties), Categories, Locations, Website content, Company info, Settings (3D, smooth scroll, cursor, demo notices, reset demo data) and My profile (details, password change).
- **Live updates:** changes appear on the public website straight away, including across browser tabs.

### Brand
- The official logo is used unmodified (white margins trimmed only) in the navbar, mobile menu, footer, admin sidebar and login. On dark surfaces it sits on a pearl plaque instead of being recoloured. The favicon set is a square crop of the original monogram.
- Palette: Black `#0B0B0B`, Deep Black `#111111`, Royal Gold `#D4A017`, Deep Gold `#B8860B`, Pearl `#F5F3ED`.

---

## The hero film (Blender → web)

| Step | Command / file |
|---|---|
| 1. Scene: villa, materials, lighting and camera path, fully procedural | `scripts/villa/build_scene.py` (Blender 5.x Python, e.g. `pip install bpy`) |
| 2. Render frames in Cycles (demo: frames 1,3,5,6,8,10… → three passes with `--step 5 --start 1/3/5`) | `python scripts/villa/build_scene.py -- --anim frames/ --step 5 --start 1 --res 1280x720 --samples 16` |
| 3. Interpolate to a smooth 30 fps master | `scripts/villa/assemble.sh frames media-src/villa-cgi-master.mp4` |
| 4. Grade, encode and publish to the site | `node scripts/build-hero-film.mjs scripts/villa/hero-film.cgi.json` |

Step 4 writes `public/media/hero/` (a 1080p short-GOP file for smooth scrubbing, a 720p mobile loop and a poster) and `src/lib/heroFilm.json`. Until a film is built, the hero falls back to a still photograph.

**Better quality on better hardware.** The demo film was rendered on a 2-core CPU with no GPU: 1280×720, 14–16 samples with OpenImageDenoise, 3 of every 5 frames path-traced and the remaining 2 motion-interpolated, then upscaled to 1080p. On a workstation GPU, rerun step 2 with `--res 1920x1080 --samples 128 --step 1` (and `--grass 1` for strand-level lawn) to get a noticeably sharper film from the same scene. The same pipeline also accepts licensed stock footage (`scripts/hero-film.json`).

## Project structure

```
public/brand/            official logo (PNG/WebP), favicons
scripts/villa/            Blender scene + frame assembly for the hero film
scripts/build-hero-film.mjs  grade/encode/publish the hero film
public/media/hero/         published hero film, mobile loop, poster
src/lib/                 types, store (data layer), seed data, images catalogue, motion, auth
src/components/ui|site|admin
src/pages/site|admin
```

### Data layer
All reads and writes go through `src/lib/store.ts`, which stores data in localStorage (key `osp_db`). The models in `src/lib/types.ts` are shaped like database rows (string IDs, foreign keys, ISO timestamps), so moving to **Supabase** or **Firebase** means rewriting only that one file.

---

## Demo limitations (be clear with the client)
- **Authentication is a demo only:** credentials are checked in the browser. This is not production security.
- **Data lives in the visitor's own browser.** It is not shared between devices or users. Use *Settings → Reset demo data* before a presentation.
- **Forms don't send anything:** submissions appear in the dashboard, but no email or CRM notification goes out.
- **Uploaded photos are stored as compressed data in localStorage** (about 5 MB browser limit). A warning appears if storage fills up.
- **Placeholder contact details:** phone, WhatsApp and email (`+971 4 000 0000`, `971500000000`) are placeholders. Edit them in *Company info*.
- **The hero CGI villa is an illustrative concept,** not a model of any listing (this is labelled on the page).

## Production recommendations
1. **Backend:** Supabase (Postgres + Auth + Storage) or Firebase. Swap `store.ts` for API calls and use row-level security.
2. **Images:** move to cloud storage with a CDN and image transforms (Supabase Storage, Cloudinary or Vercel Images). Use the client's own professional photography.
3. **Auth:** use a real identity provider with roles (admin / agent) and audit logs.
4. **Notifications:** send inquiry emails and WhatsApp Business API alerts, or push inquiries into a CRM (HubSpot, Zoho).
5. **Compliance:** show RERA/ORN and Trakheesi permit numbers per listing as Dubai rules require (there is a field in *Company info*). Have the privacy policy legally reviewed.
6. **SEO:** add pre-rendering/SSR (e.g. Next.js or vite-ssg), structured data (`RealEstateListing`), a sitemap and Open Graph images.
7. **Hosting:** Vercel or Netlify (SPA rewrites are included: `vercel.json`, `public/_redirects`).

## QA performed
- Automated browser tests (headless Chrome) cover **55 checks**: every filter, hero search, forms and validation, the gallery, WhatsApp links, admin guard and login, property create/edit/delete, persistence after refresh, draft hiding, the featured toggle, inquiry search/status/notes/delete, agent CRUD and visibility, content and company edits on the live site, categories, reset, logout, and mobile navigation.
- Separate checks: admin photo upload → public gallery; hero film scroll-scrubbing (playhead tracks scroll position), mobile autoplay, reduced-motion still fallback.
- Every public route on desktop (1440 px) and mobile (390 px): the logo loads, there's no horizontal overflow and no console errors.
- All 86 catalogue photos were load-tested and visually checked in a real browser.

Crafted by **KorvenzaTech**.
