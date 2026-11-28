import puppeteer from 'puppeteer-core';
const B = 'http://localhost:4173';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.setViewport({ width: 1366, height: 900 });
await page.setRequestInterception(true);
page.on('request', (r) => (r.url().includes('unsplash') ? r.respond({ status: 404, body: '' }) : r.continue()));
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text()));
for (const m of ['type', 'click', 'select', '$eval']) { const o = page[m].bind(page); page[m] = async (sel, ...a) => { await page.waitForSelector(sel, { timeout: 6000 }).catch(() => {}); return o(sel, ...a); }; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, extra = '') => { results.push(`${ok ? 'PASS' : 'FAIL'}  ${name} ${extra}`); };
const go = async (p) => { await page.goto(B + p, { waitUntil: 'domcontentloaded' }); await sleep(900); };
const count = () => page.$eval('[data-result-count] strong', (e) => +e.textContent);
const clickJS = (sel) => page.$eval(sel, (e) => { e.scrollIntoView({ block: 'center' }); e.click(); });
const typeInto = async (sel, v) => { await page.focus(sel); await page.keyboard.down('Control'); await page.keyboard.press('KeyA'); await page.keyboard.up('Control'); await page.keyboard.press('Backspace'); await page.type(sel, v); };

try {
// fresh state
await go('/'); await page.evaluate(() => localStorage.clear()); await go('/');

// --- filters
await go('/properties'); const all = await count(); check('All properties count', all === 14, all);
await go('/buy'); const buy = await count(); await go('/rent'); const rent = await count(); check('Buy+Rent = all', buy + rent === all, `${buy}+${rent}`);
await go('/featured'); check('Featured count', (await count()) === 5, await count());
await go('/properties'); await page.select('#f-loc', 'loc-palm'); await sleep(300); check('Location filter (Palm)', (await count()) === 2, await count());
await page.select('#f-type', 'sale'); await sleep(300); check('Location + Buy', (await count()) === 2);
await go('/properties?min=10000000'); check('Min price 10M', (await count()) === 3, await count());
await go('/properties'); await page.select('#f-beds', '4'); await sleep(300); check('4+ beds', (await count()) === 5, await count());
await go('/properties?beds=4&baths=6'); check('4+ beds & 6+ baths (URL)', (await count()) === 2, await count()); await page.select('#f-baths', '5'); await sleep(300); check('Bath select 5+', (await count()) === 5, await count());
await go('/properties'); await page.type('#f-q', 'penthouse'); await sleep(300); check('Title search "penthouse"', (await count()) === 2, await count());
await go('/properties?sort=price_desc'); const prices = await page.$$eval('[data-property-card] p.font-display', (e) => e.map((x) => +x.textContent.replace(/\D/g, '').slice(0, 9)));
check('Sort price desc', prices[0] === 48000000, prices.slice(0, 3).join(','));
await go('/properties?location=loc-palm&category=cat-office'); check('Empty state shows', !!(await page.$('text/No properties match')));

// --- hero search
await go('/'); await sleep(800); await page.select('#hs-loc', 'loc-marina'); await page.click('[data-hero-search] button[type=submit]'); await sleep(900);
check('Hero search navigates', page.url().includes('/buy?location=loc-marina'), page.url());

// --- detail + viewing form validation + submit
await go('/properties/prp-1'); check('Detail title', (await page.$eval('[data-property-title]', (e) => e.textContent)).includes('Sky Penthouse'));
const wa = await page.$eval('[data-whatsapp-inquiry]', (e) => e.href); check('WhatsApp inquiry link', wa.startsWith('https://wa.me/971500000101?text='), wa.slice(0, 60));
await clickJS('[data-inquiry-form=viewing] button[type=submit]'); await sleep(300);
check('Viewing form validation errors', (await page.$$('[data-inquiry-form=viewing] [role=alert]')).length >= 4);
await page.type('#view-name', 'QA Tester'); await page.type('#view-email', 'qa@test.com'); await page.type('#view-phone', '+971501112233');
const d = new Date(Date.now() + 5 * 864e5); const ds = `${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}${d.getFullYear()}`;
await page.click('#view-date'); await page.keyboard.type(ds);
await clickJS('#view-consent'); await clickJS('[data-inquiry-form=viewing] button[type=submit]'); await sleep(1300);
check('Viewing inquiry submitted', !!(await page.$('[data-inquiry-success]')));
// gallery
await page.click('[data-gallery] button[aria-label="Next photo"]'); await sleep(200); check('Gallery advances', (await page.$eval('[data-gallery]', (e) => e.textContent)).includes('2 / 6'));

// contact + sell forms
await go('/contact'); await page.type('#contact-name', 'Contact QA'); await page.type('#contact-email', 'c@qa.com'); await page.type('#contact-phone', '0501234567'); await page.type('#contact-msg', 'Please call me back'); await clickJS('#contact-consent'); await clickJS('[data-inquiry-form=general] button[type=submit]'); await sleep(1200);
check('Contact form submitted', !!(await page.$('[data-inquiry-success]')));
await go('/sell'); await page.type('#sell-name', 'Seller QA'); await page.type('#sell-email', 's@qa.com'); await page.type('#sell-phone', '0509876543'); await page.select('#sell-sloc', 'Dubai Marina'); await page.select('#sell-stype', 'Villa'); await clickJS('#sell-consent'); await clickJS('[data-inquiry-form=sell] button[type=submit]'); await sleep(1200);
check('Sell form submitted', !!(await page.$('[data-inquiry-success]')));

// --- admin guard + login
await go('/admin'); check('Admin guard redirects to login', page.url().endsWith('/admin/login'));
await page.type('#l-email', 'admin@orakzaistar.ae'); await page.type('#l-pw', 'wrong'); await page.click('[data-login-form] button[type=submit]'); await sleep(800);
check('Wrong password rejected', !!(await page.$('[data-login-form] [role=alert]')));
await typeInto('#l-pw', 'OSP@demo2026'); await page.click('[data-login-form] button[type=submit]'); await sleep(1500);
check('Login works', page.url().endsWith('/admin'), page.url());
const stat = async (l) => page.$eval(`[data-stat="${l}"] p.font-display`, (e) => +e.textContent);
check('Dashboard total properties', (await stat('Total properties')) === 14);
check('Dashboard total inquiries = 26 + 3 new', (await stat('Total inquiries')) === 29, await stat('Total inquiries'));

// --- add property
await go('/admin/properties/new'); await clickJS('[data-save]'); await sleep(300);
check('Property form validation', (await page.$$('[data-property-form] [aria-invalid=true]')).length >= 3);
await page.type('#pf-title', 'QA Test Villa Emirates Hills'); await page.type('#pf-desc', 'A QA test listing with a long enough description for validation purposes.');
await page.select('#pf-type', 'rent'); await page.type('#pf-price', '555000'); await page.type('#pf-area', '5000'); await page.select('#pf-cat', 'cat-villa'); await page.select('#pf-loc', 'loc-hills');
await clickJS('[data-open-library]'); await sleep(400); const libBtns = await page.$$('[data-library] button'); await libBtns[5].click(); await libBtns[9].click();
await clickJS('[role=dialog] button.btn-gold'); await sleep(300);
await clickJS('#pf-featured'); await clickJS('[data-save]'); await sleep(1200);
check('Property created → list', page.url().endsWith('/admin/properties'));
const newRow = await page.$$eval('[data-admin-properties] tbody tr', (rs) => rs.map((r) => r.textContent).find((t) => t.includes('QA Test Villa')));
check('New property in admin list', !!newRow);
const newId = await page.$$eval('[data-admin-properties] tbody tr', (rs) => rs.find((r) => r.textContent.includes('QA Test Villa'))?.dataset.row);
// public reflects
await go('/rent'); const rentAfter = await count(); check('Public rent list reflects new property', rentAfter === rent + 1, `${rent}→${rentAfter}`);
await go('/featured'); check('Featured reflects new featured', (await count()) === 6, await count());
await go(`/properties/${newId}`); check('New property detail page', (await page.$eval('[data-property-title]', (e) => e.textContent)).includes('QA Test Villa'));

// --- edit
await go(`/admin/properties/${newId}/edit`); await typeInto('#pf-title', 'QA Edited Villa'); await page.select('#pf-type', 'sale'); await clickJS('[data-save]'); await sleep(1100);
await go(`/properties/${newId}`); const t2 = await page.$eval('[data-property-title]', (e) => e.textContent); const pr = await page.$eval('[data-property-price]', (e) => e.textContent);
check('Edit reflected on public page', t2 === 'QA Edited Villa' && !pr.includes('year'), `${t2} | ${pr}`);

// --- persistence after refresh
await page.reload({ waitUntil: 'domcontentloaded' }); await sleep(900); check('Persists after refresh', (await page.$eval('[data-property-title]', (e) => e.textContent)) === 'QA Edited Villa');

// --- status → draft hides from public
await go('/admin/properties'); await page.select(`#st-${newId}`, 'draft'); await sleep(300);
await go(`/properties/${newId}`); check('Draft hidden from public', !(await page.$('[data-property-title]')));

// --- feature toggle
await go('/admin/properties'); const featBefore = await page.$$eval('[data-feature-toggle][aria-pressed=true]', (e) => e.length);
await page.click(`[data-row="prp-1"] [data-feature-toggle]`); await sleep(300);
const featAfter = await page.$$eval('[data-feature-toggle][aria-pressed=true]', (e) => e.length); check('Unfeature toggle', featAfter === featBefore - 1, `${featBefore}→${featAfter}`);

// --- delete
await page.click(`[data-row="${newId}"] [data-delete]`); await sleep(300); await clickJS('[data-confirm]'); await sleep(400);
check('Delete property', !(await page.$(`[data-row="${newId}"]`)));
await go('/properties'); check('Public count after delete', (await count()) === 14, await count());

// --- inquiries
await go('/admin/inquiries'); await page.type('[data-inquiry-search]', 'QA Tester'); await sleep(300);
const rows = await page.$$('[data-inquiry-row]'); check('Inquiry search finds submitted', rows.length === 1, rows.length);
await rows[0].click(); await sleep(400); check('Inquiry detail shows related property', (await page.$eval('[data-inquiry-detail]', (e) => e.textContent)).includes('Sky Penthouse'));
await page.select('#iq-status', 'contacted'); await sleep(200);
await page.type('[data-note-input]', 'Called, viewing confirmed'); await clickJS('[data-add-note]'); await sleep(300);
check('Note added', (await page.$eval('[data-inquiry-detail]', (e) => e.textContent)).includes('Called, viewing confirmed'));
await page.keyboard.press('Escape'); await sleep(300);
await go('/admin/inquiries?status=contacted&q=QA%20Tester'); check('Status filter + updated status', (await page.$$('[data-inquiry-row]')).length === 1);
await go('/admin/inquiries?q=Contact%20QA'); (await page.$('[data-inquiry-row]')).click(); await sleep(400); await clickJS('[data-delete-inquiry]'); await sleep(300); await clickJS('[data-confirm]'); await sleep(400);
await go('/admin/inquiries?q=Contact%20QA'); check('Inquiry deleted', (await page.$$('[data-inquiry-row]')).length === 0);

// --- agents
await go('/admin/agents'); await clickJS('[data-add-agent]'); await sleep(300);
await page.type('#ag-name', 'QA Agent'); await page.type('#ag-title', 'Consultant'); await page.type('#ag-email', 'qa.agent@x.com'); await page.type('#ag-phone', '+971 50 111 2222');
await clickJS('[data-agent-form] button[type=submit]'); await sleep(400);
check('Agent added', !!(await page.$('[data-agent="QA Agent"]')));
await go('/agents'); check('Agent on public site', (await page.content()).includes('QA Agent'));
await go('/admin/agents'); await page.click('[data-agent="QA Agent"] button[aria-label="Toggle QA Agent active"]'); await sleep(300);
await go('/agents'); check('Inactive agent hidden', !(await page.content()).includes('QA Agent'));
await go('/admin/agents'); await page.click('[data-agent="QA Agent"] button[aria-label="Delete QA Agent"]'); await sleep(300); await clickJS('[data-confirm]'); await sleep(300);
check('Agent deleted', !(await page.$('[data-agent="QA Agent"]')));

// --- content & company
await go('/admin/content'); await typeInto('#c-title', 'QA Headline For Testing'); await clickJS('form button[type=submit]'); await sleep(300);
await go('/'); check('Content edit on homepage', ((await page.$eval('h1', (e) => e.getAttribute('aria-label'))) || '').includes('QA Headline'));
await go('/admin/company'); await typeInto('#co-wa', '971555000111'); await clickJS('form button[type=submit]'); await sleep(300);
await go('/'); check('Company WhatsApp updated site-wide', (await page.$eval('[data-whatsapp-fab]', (e) => e.href)).includes('971555000111'));

// --- categories / locations
await go('/admin/categories'); await clickJS('button.btn-gold'); await sleep(300); await page.type('#cat-name', 'Hotel Apartment'); await clickJS('[role=dialog] button[type=submit]'); await sleep(300);
check('Category added', (await page.content()).includes('Hotel Apartment'));
await go('/admin/locations'); check('Locations page lists', (await page.content()).includes('Palm Jumeirah'));

// --- reset & logout & mobile admin sidebar
await go('/admin/settings'); await clickJS('[data-reset]'); await sleep(300); await clickJS('[data-confirm]'); await sleep(400);
await go('/'); check('Reset restores content', ((await page.$eval('h1', (e) => e.getAttribute('aria-label'))) || '').startsWith('Discover Extraordinary'));
await go('/admin'); await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true }); await sleep(400);
await page.click('[data-admin-menu]'); await sleep(500); check('Mobile admin sidebar opens with logo', !!(await page.$('[role=dialog] img[data-logo]')));
await clickJS('[role=dialog] [data-logout]'); await sleep(600); check('Logout', page.url().endsWith('/admin/login'));
await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
await go('/'); await clickJS('button[aria-label="Open menu"]'); await sleep(500); check('Mobile nav drawer with logo', !!(await page.$('[role=dialog][aria-label=Menu] img[data-logo]')));
await clickJS('[role=dialog][aria-label=Menu] a[href="/rent"]'); await sleep(900); check('Mobile nav link navigates', page.url().endsWith('/rent'));

} catch (e) { results.push('ABORT ' + e.message.split('\n')[0] + ' @ ' + page.url()); }
console.log(results.join('\n'));
console.log('ERRORS:', errs.length ? errs.join('\n') : 'none');
await browser.close();
