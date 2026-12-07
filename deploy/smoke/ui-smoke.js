// Browser smoke test for a deployed HSI Utilities instance: drives the real UI against the real backend.
// Read-only by default. SMOKE_WRITE=1 adds one reversible write through the Bed Class screen
// (change the first admission's class and change it back, ticket SMOKE-<date>-UI). See README.md.
const { chromium } = require('playwright-core');

const BASE = process.env.SMOKE_BASE || 'http://localhost:8081';
const USER = process.env.SMOKE_USER || 'admin';
const PASS = process.env.SMOKE_PASS || 'admin123';
const MRN = process.env.SMOKE_MRN || '';
const WRITE = process.env.SMOKE_WRITE === '1';
const CHROME = process.env.SMOKE_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TICKET = `SMOKE-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-UI`;

const results = [];
function rec(name, ok, detail = '') { results.push({ name, ok }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' -- ' + detail : '')); }

(async () => {
  console.log(`Target ${BASE}  user ${USER}  MRN ${MRN || '(none: patient checks skipped)'}  writes ${WRITE ? 'ON' : 'off'}\n`);
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('hsi.lang', 'ms'); } catch (e) {} });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 160)); });
  page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message.slice(0, 160)));
  page.on('dialog', (d) => d.accept());

  const errorsVisible = async () => {
    const alerts = page.locator('.alert-error:visible');
    return (await alerts.count()) ? (await alerts.allInnerTexts()).join(' | ').replace(/\s+/g, ' ').slice(0, 200) : '';
  };
  async function go(route) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    await page.addStyleTag({ content: 'app-ai-assistant{display:none!important}' });
    await page.waitForTimeout(400);
  }
  const searchBox = () => page.locator('[shellsearch] input[type="text"], .search-row input[type="text"]').first();
  const searchBtn = () => page.locator('[shellsearch] button.btn-primary, .search-row button.btn-primary').first();
  async function settle() { await page.waitForLoadState('networkidle'); await page.waitForTimeout(500); }

  await go('/login');
  await page.locator('#login-username').fill(USER);
  await page.locator('#login-password').fill(PASS);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL('**/reports', { timeout: 20000 });
  rec('login -> /reports', true);
  const admin = (await page.locator('.role-pill').count()) ? (await page.locator('.role-pill').innerText()).includes('ADMIN') : false;

  await page.locator('app-language-toggle button', { hasText: 'EN' }).first().click();
  await page.waitForTimeout(300);
  rec('language toggle EN', (await page.locator('.menu .menu-label').first().innerText()).trim() === 'HSI Reports');
  await page.locator('app-language-toggle button', { hasText: 'BM' }).first().click();
  await page.waitForTimeout(300);
  rec('language toggle BM', (await page.locator('.menu .menu-label').first().innerText()).trim() === 'Laporan HSI');

  const manualHref = await page.locator('.menu a[href$=".pdf"]').first().getAttribute('href');
  const pdf = await page.request.get(BASE + '/' + manualHref);
  rec('sidebar manual link -> PDF', pdf.ok() && (pdf.headers()['content-type'] || '').includes('pdf'), `${manualHref} ${pdf.status()}`);

  const screens = [['/reports', 'Laporan HSI'], ['/reports/pd103', 'Laporan Pesakit Dalam'], ['/reports/dama-diagnosis', 'DAMA'], ['/discharge-date', 'Discaj'], ['/death-date', 'Kematian']];
  if (admin) screens.push(['/reports/audit', 'Log Audit'], ['/ticket-report', 'Laporan Tiket']);
  for (const [route, expect] of screens) {
    await go(route);
    const h1 = (await page.locator('h1').first().innerText()).trim();
    const err = await errorsVisible();
    rec(`screen ${route}`, h1.includes(expect) && !err, `h1="${h1}"${err ? ' error="' + err + '"' : ''}`);
  }

  await go('/reports/pd103');
  await page.locator('#pd103-ward').selectOption({ index: 1 });
  await page.locator('#pd103-date').fill(new Date().toISOString().slice(0, 10));
  await page.getByRole('button', { name: /Jana Laporan/ }).click();
  await settle();
  rec('PD103 generate', !(await errorsVisible()), `rows: ${await page.locator('table tbody tr').count()}`);

  if (MRN) {
    await go('/discharge-date');
    await page.locator('input[type="text"]').first().fill(MRN);
    await page.getByRole('button', { name: /Cari Rekod/ }).click();
    await settle();
    rec('discharge search', !(await errorsVisible()), `encounters: ${await page.locator('table tbody tr').count()}`);
  }

  if (admin) {
    await go('/reports/audit');
    await page.waitForTimeout(800);
    rec('Audit Log loads', !(await errorsVisible()), `rows: ${await page.locator('.audit-table tbody tr').count()}`);
    await go('/ticket-report');
    await page.waitForTimeout(800);
    const dashErr = await errorsVisible();
    await page.getByRole('button', { name: /Jana Laporan/ }).click();
    await settle();
    rec('Ticket report dashboard + list', !dashErr && !(await errorsVisible()), `rows: ${await page.locator('table tbody tr').count()}`);

    let dryRunSeen = false;
    if (MRN) {
      for (const slug of ['complete-transfer', 'unlock-document', 'birth-time', 'document-status', 'encounter-active', 'bed-class', 'multi-ward']) {
        await go('/fix/' + slug);
        if (await page.locator('.dry-run-badge').count()) dryRunSeen = true;
        await searchBox().fill(MRN);
        await searchBtn().click();
        await settle();
        const err = await errorsVisible();
        rec(`fix ${slug}: search`, !err, `rows: ${await page.locator('table tbody tr').count()}${err ? ' error="' + err + '"' : ''}`);
      }
    }
    await go('/fix/renumber-slots');
    rec('fix renumber-slots: schedules loaded', (await page.locator('[shellsearch] select option, .search-row select option').first().count()) > 0 && !(await errorsVisible()));
    await go('/fix/schedule-visibility');
    await page.locator('[shellsearch] select, .search-row select').first().selectOption({ index: 1 });
    await page.locator('[shellsearch] input[type="text"]:visible, .search-row input[type="text"]:visible').first().fill('KLINIK');
    await searchBtn().click();
    await settle();
    rec('fix schedule-visibility: search by name', !(await errorsVisible()), `rows: ${await page.locator('table tbody tr').count()}`);
    if (dryRunSeen) console.log('NOTE: DRY RUN badge shown; HIS fix writes are not saved on this server.');

    if (WRITE && MRN) {
      await go('/fix/bed-class');
      await searchBox().fill(MRN);
      await searchBtn().click();
      await settle();
      const rows = page.locator('table tbody tr');
      const original = (await rows.count()) ? (await rows.first().locator('td').nth(5).innerText()).trim().split(/\s+/)[0] : '';
      if (!original) {
        rec('WRITE Bed Class (skipped)', false, 'no admission with a class code for SMOKE_MRN');
      } else {
        await rows.first().locator('input[type="radio"]').check();
        await page.waitForTimeout(300);
        const sel = page.locator('[shellform] select, select.input').last();
        const options = await sel.locator('option').evaluateAll((os) => os.map((o) => o.value).filter((v) => v));
        const target = options.find((v) => v !== original);
        async function applyClass(value, label) {
          await sel.selectOption(value);
          await page.locator('.ticket-field input').fill(TICKET);
          await page.locator('textarea').first().fill('Smoke test ' + label + ' (auto-reverted)');
          await page.getByRole('button', { name: /Simpan Perubahan/ }).click();
          await settle();
          await page.waitForTimeout(300);
          const err = await errorsVisible();
          return { ok: (await page.locator('.alert-success:visible').count()) > 0 && !err, detail: err || (await page.locator('.alert-success').first().innerText()).replace(/\s+/g, ' ').trim() };
        }
        const r1 = await applyClass(target, `${original}->${target}`);
        rec(`WRITE Bed Class ${original} -> ${target}`, r1.ok, r1.detail);
        await searchBtn().click();
        await settle();
        await rows.first().locator('input[type="radio"]').check();
        await page.waitForTimeout(300);
        const r2 = await applyClass(original, `${target}->${original}`);
        rec(`WRITE Bed Class revert ${target} -> ${original}`, r2.ok, r2.detail);
        await searchBtn().click();
        await settle();
        const back = (await rows.first().locator('td').nth(5).innerText()).trim().split(/\s+/)[0];
        rec('Bed Class back to original', back === original, `class now "${back}"`);
      }
    }
  }

  await page.locator('button.logout').click();
  await page.waitForURL('**/login', { timeout: 10000 });
  rec('logout -> /login', true);
  rec('no browser console errors', consoleErrors.length === 0, consoleErrors.slice(0, 5).join(' || '));
  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nUI SMOKE: ${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('FAIL (script)', e); process.exit(2); });
