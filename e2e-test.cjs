const puppeteer = require('puppeteer-core');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://127.0.0.1:4782/';
const OUT = '/workspace/pntr-smart-stand-prototype/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--hide-scrollbars', '--lang=en-US'] });
  const ctx = b.defaultBrowserContext();
  await ctx.overridePermissions(new URL(URL0).origin, ['clipboard-read', 'clipboard-write', 'clipboard-sanitized-write']);
  const p = await b.newPage();
  if (URL0.includes('pinggy')) await p.setExtraHTTPHeaders({ 'X-Pinggy-No-Screen': 'true' });
  const errors = [];
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  p.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url() + ' ' + (r.failure() && r.failure().errorText)));
  p.on('response', (r) => { if (r.status() >= 400) errors.push('http ' + r.status() + ' ' + r.url()); });
  await p.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
  const dl = OUT + 'test-downloads';
  fs.rmSync(dl, { recursive: true, force: true }); fs.mkdirSync(dl, { recursive: true });
  const cdp = await p.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
  await p.goto(URL0 + '#customer', { waitUntil: 'networkidle0' });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: 'networkidle0' });
  await p.evaluate(() => document.fonts.ready);
  const R = [];
  const ok = (name, cond, extra) => R.push((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? ' [' + extra + ']' : ''));
  const pill = () => p.$eval('[data-testid=live-pill]', (e) => e.textContent.replace(/[^0-9]/g, ''));
  const clickText = async (sel, text) => {
    const ok = await p.evaluate((sel, text) => { const el = [...document.querySelectorAll(sel)].find((e) => e.textContent.includes(text)); if (el) { el.click(); return true } return false }, sel, text);
    if (!ok) throw new Error('not found: ' + sel + ' ' + text);
    await sleep(250);
  };
  const hub = '[data-testid=hub] ';
  const closeSheet = async () => { await p.click(hub + '[role=dialog] button[aria-label]'); await sleep(300); };

  const t0 = Number(await pill());
  ok('initial total 1066', t0 === 1066, t0);
  await clickText('[data-testid=simulator] button', 'Chair 1 – Carlos');
  await clickText('[data-testid=simulator] button', 'NFC Tap');
  // Pay
  await p.click(hub + '[data-btn=pay]'); await sleep(400);
  ok('pay modal opens', await p.$eval(hub + '[role=dialog]', (e) => e.textContent.includes('MIAMI FADE CO. LLC') && e.textContent.includes('pay@miamifadeco.com')));
  ok('zelle QR svg rendered', !!(await p.$(hub + '[role=dialog] svg[aria-label="Zelle QR code"] path')));
  await clickText(hub + '[role=dialog] button', 'Copy Zelle');
  ok('copy zelle -> Copied!', await p.$eval(hub + '[role=dialog]', (e) => e.textContent.includes('Copied!')));
  ok('clipboard = zelle', (await p.evaluate(() => navigator.clipboard.readText())) === 'pay@miamifadeco.com');
  await clickText(hub + '[role=dialog] button', 'Venmo');
  ok('venmo toast', await p.$eval('[data-testid=phone-toast]', (e) => e.textContent.includes('Venmo')));
  await closeSheet();
  // Wifi
  await p.click(hub + '[data-btn=wifi]'); await sleep(400);
  await clickText(hub + '[role=dialog] button', 'Copy Password');
  ok('clipboard = wifi pass', (await p.evaluate(() => navigator.clipboard.readText())) === 'FreshCut305!');
  await closeSheet();
  // Review (QR method)
  await clickText('[data-testid=simulator] button', 'QR Scan');
  await p.click(hub + '[data-btn=review]'); await sleep(400);
  ok('review modal no-gating badge', await p.$eval(hub + '[role=dialog]', (e) => e.textContent.includes('no filtering')));
  await closeSheet();
  // Maria stand: book, instagram, contact
  await clickText('[data-testid=simulator] button', 'Chair 2 – Maria');
  await p.click(hub + '[data-btn=book]'); await sleep(300);
  ok('book toast uses url', await p.$eval('[data-testid=phone-toast]', (e) => e.textContent.includes('miamifadeco.com/book')));
  await p.click(hub + '[data-btn=instagram]'); await sleep(300);
  await p.click(hub + '[data-btn=contact]'); await sleep(1200);
  const files = fs.readdirSync(dl);
  ok('vcf downloaded', files.includes('Miami_Fade_Co.vcf'), files.join(','));
  if (files.includes('Miami_Fade_Co.vcf')) { const v = fs.readFileSync(dl + '/Miami_Fade_Co.vcf', 'utf8'); ok('vcf content', v.includes('BEGIN:VCARD') && v.includes('FN:MIAMI FADE CO.') && v.includes('EMAIL') && v.includes('ADR') && v.includes('URL:https://miamifadeco.com')); }
  // feedback
  await p.click(hub + '[data-btn=feedback]'); await sleep(300);
  await p.type(hub + '[role=dialog] input', 'Alex');
  await p.type(hub + '[role=dialog] textarea', 'Great cut!');
  await clickText(hub + '[role=dialog] button', 'Send message');
  ok('feedback sent', await p.$eval(hub + '[role=dialog]', (e) => e.textContent.includes('Sent!')));
  await closeSheet();
  const t1 = Number(await pill());
  ok('live pill +6 (feedback not counted)', t1 === t0 + 6, t1);
  // Spanish
  await clickText(hub + 'button', 'ES');
  const es = await p.$eval('[data-testid=hub]', (e) => e.textContent);
  ok('spanish translation', es.includes('Páganos') && es.includes('Déjanos una reseña') && es.includes('Con tecnología de') && es.includes('Buenas noches'));
  await p.click(hub + '[data-btn=pay]'); await sleep(300);
  ok('spanish modal', await p.$eval(hub + '[role=dialog]', (e) => e.textContent.includes('Copiar Zelle') && e.textContent.includes('Destinatario')));
  await closeSheet();
  await clickText(hub + 'button', 'EN');
  // time of day routing
  await clickText('[data-testid=simulator] button', 'Morning');
  ok('morning spotlight = book first', await p.evaluate(() => { const first = document.querySelector('[data-testid=hub] [data-btn]'); return first.getAttribute('data-btn') === 'book' && document.querySelector('[data-testid=spotlight-banner]').textContent.includes('Good morning') }));
  await clickText('[data-testid=simulator] button', 'Evening');
  await clickText('[data-testid=simulator] button', 'Chair 1 – Carlos');
  await clickText('[data-testid=simulator] button', 'NFC Tap');
  await p.click('[data-testid=simulate-tap]'); await sleep(200);
  await p.click('[data-testid=simulate-tap]'); await sleep(3200);
  await p.mouse.move(5, 5);
  await p.evaluate(() => { document.querySelector('[data-testid=hub] > div').scrollTop = 0; });
  await sleep(300);
  await p.screenshot({ path: OUT + 'shot-customer-hub.png' });
  ok('screenshot customer', true);

  // Owner
  await p.click('[data-view=owner]'); await sleep(700);
  const ov = await p.$eval('[data-testid=overview]', (e) => e.textContent);
  const t2 = Number(await pill());
  ok('owner KPI total matches pill', ov.includes(t2.toLocaleString('en-US')), t2);
  ok('owner new reviews 24', ov.includes('New Reviews This Month24'));
  ok('owner NFC/QR updated', ov.includes('NFC Tap') && ov.includes('706') && ov.includes('369'), 'nfc706 qr369 expected');
  ok('leaderboard order', await p.$eval('[data-testid=leaderboard]', (e) => e.textContent.indexOf('Front Counter') < e.textContent.indexOf('Chair 1 – Carlos')));
  ok('session label', ov.includes('+9 live this session'));
  await sleep(1500);
  await p.screenshot({ path: OUT + 'shot-owner-dashboard.png' });

  // My Page edits
  await p.click('[data-tab=mypage]'); await sleep(500);
  await p.click('[data-editor=wifi] [role=switch]'); await sleep(200);
  await p.click('[aria-label="Miami Teal"]'); await sleep(200);
  const inp = await p.$('[data-editor=book] input');
  await inp.click({ count: 3 }); await p.keyboard.press('Backspace'); await inp.type('Book with Carlos');
  await p.select('[aria-label="Evening spotlight"]', 'book'); await sleep(300);
  const prev = await p.evaluate(() => { const h = document.querySelector('[data-testid=hub-preview]'); return { wifi: !!h.querySelector('[data-btn=wifi]'), first: h.querySelector('[data-btn]').getAttribute('data-btn'), label: h.textContent.includes('Book with Carlos'), accent: h.getAttribute('style') } });
  ok('preview reflects edits', !prev.wifi && prev.first === 'book' && prev.label && /2DD4BF/i.test(prev.accent), JSON.stringify(prev));
  await p.evaluate(() => { const h = document.querySelector('[data-testid=hub-preview] > div'); h.scrollTop = 0; window.scrollTo(0, 0); });
  await sleep(300);
  await p.screenshot({ path: OUT + 'shot-owner-mypage.png' });
  await p.click('[data-view=customer]'); await sleep(500);
  const cust = await p.evaluate(() => { const h = document.querySelector('[data-testid=hub]'); return { wifi: !!h.querySelector('[data-btn=wifi]'), first: h.querySelector('[data-btn]').getAttribute('data-btn'), label: h.textContent.includes('Book with Carlos'), accent: h.getAttribute('style') } });
  ok('customer view reflects edits', !cust.wifi && cust.first === 'book' && cust.label && /2DD4BF/i.test(cust.accent), JSON.stringify(cust));
  // Reviews
  await p.click('[data-view=owner]'); await sleep(300);
  await p.click('[data-tab=reviews]'); await sleep(400);
  await clickText('[data-testid=reviews] button', 'Copy Suggested Reply');
  ok('copy suggested reply', (await p.evaluate(() => navigator.clipboard.readText())).startsWith('Jason, thank you'));
  await p.screenshot({ path: OUT + 'shot-owner-reviews.png' });
  // Stands
  await p.click('[data-tab=stands]'); await sleep(400);
  await clickText('[data-testid=stands] button', 'Forward to My Web Person');
  ok('dns email copied', (await p.evaluate(() => navigator.clipboard.readText())).includes('cname.pntr.link'));
  await p.click('[data-testid=order-stand]'); await sleep(300);
  await p.type('[role=dialog] input', 'Andre');
  await p.click('[data-testid=place-order]'); await sleep(300);
  ok('order placed + stand added', (await p.$eval('[data-testid=stands]', (e) => e.textContent)).includes('Chair 3 – Andre'));
  await clickText('[role=dialog] button', 'Done');
  await p.screenshot({ path: OUT + 'shot-owner-stands.png' });
  // persistence
  await p.reload({ waitUntil: 'networkidle0' }); await sleep(400);
  ok('persisted after reload', Number(await pill()) === t2);
  // reset
  await p.click('[aria-label="Reset demo"]'); await sleep(300);
  ok('reset demo', Number(await pill()) === 1066);

  // Mobile
  const m = await b.newPage();
  if (URL0.includes('pinggy')) await m.setExtraHTTPHeaders({ 'X-Pinggy-No-Screen': 'true' });
  m.on('pageerror', (e) => errors.push('mobile pageerror: ' + e.message));
  await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await m.goto(URL0 + '#customer', { waitUntil: 'networkidle0' }); await sleep(800);
  await m.screenshot({ path: OUT + 'shot-mobile-customer.png' });
  await m.goto(URL0 + '#owner/overview', { waitUntil: 'networkidle0' }); await sleep(800);
  await m.screenshot({ path: OUT + 'shot-mobile-owner.png' });
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  ok('mobile no horizontal overflow', !overflow);

  console.log(R.join('\n'));
  console.log('ERRORS (' + errors.length + '):\n' + errors.join('\n'));
  await b.close();
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
