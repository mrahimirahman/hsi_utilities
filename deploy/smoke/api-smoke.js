// API smoke test for a deployed HSI Utilities instance (nginx in front of the backend).
// Read-only by default. SMOKE_WRITE=1 adds one reversible write: the test patient's discharge time
// +1 minute, then set back (ticket SMOKE-<date>-API). See README.md.
const BASE = (process.env.SMOKE_BASE || 'http://localhost:8081') + '/api';
const USER = process.env.SMOKE_USER || 'admin';
const PASS = process.env.SMOKE_PASS || 'admin123';
const MRN = process.env.SMOKE_MRN || '';
const WRITE = process.env.SMOKE_WRITE === '1';
const today = new Date().toISOString().slice(0, 10);
const TICKET = `SMOKE-${today.replace(/-/g, '')}-API`;
const from = process.env.SMOKE_FROM || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);

let cookie = '';
const results = [];
function rec(name, ok, detail = '') { results.push({ name, ok }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' -- ' + detail : '')); }
async function call(method, path, body, opts = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (cookie && !opts.noCookie) headers.Cookie = cookie;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  // A request sent without the session cookie gets a fresh session; never let it replace the logged-in one.
  if (!opts.noCookie) for (const sc of res.headers.getSetCookie()) if (sc.startsWith('JSESSIONID')) cookie = sc.split(';')[0];
  const ct = res.headers.get('content-type') || '';
  const text = await res.text();
  let data = null;
  if (ct.includes('json')) { try { data = JSON.parse(text); } catch (e) {} }
  return { status: res.status, ct, data, text };
}
const isArr = (r) => r.status === 200 && Array.isArray(r.data);

(async () => {
  console.log(`Target ${BASE}  user ${USER}  MRN ${MRN || '(none: patient checks skipped)'}  writes ${WRITE ? 'ON' : 'off'}\n`);
  let r = await call('POST', '/auth/login', { username: USER, password: PASS });
  rec('POST /auth/login', r.status === 200 && r.data && r.data.authenticated, `${r.status} ${r.data && r.data.fullName} ${r.data && r.data.role}`);
  if (r.status !== 200) { console.log('\nCannot log in; stopping.'); process.exit(1); }
  const admin = r.data.role === 'ADMIN';
  r = await call('GET', '/auth/session'); rec('GET /auth/session', r.status === 200 && r.data.authenticated);

  r = await call('GET', '/reports/wards'); rec('GET /reports/wards', isArr(r) && r.data.length > 0, `${r.data && r.data.length} wards`);
  const ward = r.data && r.data[0] ? r.data[0].code : 'WD3A';
  r = await call('GET', `/reports/inpatient?wardCode=${ward}&reportDate=${today}`); rec(`GET /reports/inpatient ${ward} ${today}`, r.status === 200 && r.data && Array.isArray(r.data.rows), `${r.status} rows=${r.data && r.data.rows && r.data.rows.length}`);
  r = await call('GET', `/reports/dama-diagnosis?fromDate=${from}&toDate=${today}`); rec('GET /reports/dama-diagnosis', r.status === 200 && r.data && Array.isArray(r.data.rows), `${r.status} totalRecords=${r.data && r.data.totalRecords}`);
  r = await call('GET', `/reports/dama-diagnosis/export?fromDate=${from}&toDate=${today}`); rec('GET /reports/dama-diagnosis/export', r.status === 200 && r.ct.includes('excel'), `${r.status} ${r.ct}`);

  let enc = null;
  if (MRN) {
    r = await call('GET', `/discharge-date/encounters?mrn=${MRN}&mode=DISCHARGE`); rec('GET /discharge-date/encounters DISCHARGE', isArr(r), `${r.status} ${r.data && r.data.length} encounters`);
    enc = isArr(r) && r.data.length ? r.data[0] : null;
    r = await call('GET', `/discharge-date/encounters?mrn=${MRN}&mode=DEATH`); rec('GET /discharge-date/encounters DEATH', isArr(r), `${r.data && r.data.length} encounters`);
    r = await call('GET', `/discharge-date/audit?mrn=${MRN}`); rec('GET /discharge-date/audit', isArr(r), `${r.data && r.data.length} rows`);
  }

  if (admin) {
    r = await call('GET', '/his-fix/mode'); rec('GET /his-fix/mode', r.status === 200 && r.data && typeof r.data.dryRun === 'boolean', JSON.stringify(r.data) + (r.data && r.data.dryRun ? '  <-- DRY RUN: HIS fixes are not saved' : ''));
    r = await call('GET', '/reports/audit'); rec('GET /reports/audit', isArr(r), `${r.data && r.data.length} rows`);
    r = await call('GET', `/tickets/dashboard?fromDate=${from}&toDate=${today}`); rec('GET /tickets/dashboard', r.status === 200 && r.data && typeof r.data.totalTransactions === 'number', `tickets=${r.data && r.data.totalTickets} transactions=${r.data && r.data.totalTransactions}`);
    r = await call('GET', `/tickets/report?fromDate=${from}&toDate=${today}`); rec('GET /tickets/report', r.status === 200 && r.data && Array.isArray(r.data.rows), `${r.data && r.data.totalRecords} rows`);
    r = await call('GET', `/tickets/report/export?fromDate=${from}&toDate=${today}`); rec('GET /tickets/report/export', r.status === 200 && r.ct.includes('excel'), r.ct);
    r = await call('GET', `/audit-trail?fromDate=${from}&toDate=${today}`); rec('GET /audit-trail', r.status === 200 && r.data && Array.isArray(r.data.rows) && r.data.unavailableSources.length === 0, `rows=${r.data && r.data.totalRecords} unavailable=${r.data && JSON.stringify(r.data.unavailableSources)}`);
    r = await call('GET', `/audit-trail?fromDate=${today}&toDate=${from}`); rec('GET /audit-trail reversed dates -> 400', r.status === 400, `${r.status} ${r.data && r.data.message}`);
    r = await call('GET', `/audit-trail?fromDate=${from}&toDate=${today}`, null, { noCookie: true }); rec('GET /audit-trail without session -> 401', r.status === 401, String(r.status));

    if (MRN) {
      for (const slug of ['complete-transfer', 'unlock-document', 'birth-time', 'document-status', 'encounter-active', 'bed-class', 'multi-ward']) {
        r = await call('GET', `/his-fix/${slug}/search?mrn=${MRN}`); rec(`GET /his-fix/${slug}/search`, isArr(r), `${r.status} ${r.data && r.data.length} rows`);
        r = await call('GET', `/his-fix/${slug}/audit?mrn=${MRN}`); rec(`GET /his-fix/${slug}/audit`, isArr(r), `${r.data && r.data.length} rows`);
      }
    }
    r = await call('GET', '/his-fix/bed-class/classes'); rec('GET /his-fix/bed-class/classes', isArr(r) && r.data.length > 0, `${r.data && r.data.length} classes`);
    r = await call('GET', '/his-fix/renumber-slots/schedules'); rec('GET /his-fix/renumber-slots/schedules', isArr(r), `${r.data && r.data.length} schedules`);
    const sched = isArr(r) && r.data.length ? r.data[0].code : '';
    r = await call('GET', `/his-fix/renumber-slots/resources?scheduleCode=${encodeURIComponent(sched)}`); rec('GET /his-fix/renumber-slots/resources', isArr(r), `${r.data && r.data.length} resources for ${sched}`);
    r = await call('GET', '/his-fix/schedule-visibility/search?name=KLINIK'); rec('GET /his-fix/schedule-visibility/search?name=', isArr(r), `${r.data && r.data.length} schedules`);
    r = await call('GET', '/his-fix/schedule-visibility/opened-today'); rec('GET /his-fix/schedule-visibility/opened-today', isArr(r), `${r.data && r.data.length} opened today`);
    r = await call('POST', '/his-fix/complete-transfer/apply', {}); rec('POST his-fix apply {} -> 400', r.status === 400, `${r.status} ${r.data && r.data.message}`);
  } else {
    r = await call('GET', `/audit-trail?fromDate=${from}&toDate=${today}`); rec('GET /audit-trail as non-admin -> 403', r.status === 403, String(r.status));
  }

  if (enc) {
    r = await call('POST', '/discharge-date/encounters', { encounterId: enc.encounterId, mode: 'DISCHARGE', dischargeDate: enc.encounterDischargeDate, preDischargeDate: enc.preDischargeDate, preDischargeTime: enc.preDischargeTime, ticketNo: '', reason: 'smoke' });
    rec('POST discharge without ticket -> 400', r.status === 400, `${r.status} ${r.data && r.data.message}`);
  }
  if (WRITE && enc && enc.encounterDischargeDate) {
    const orig = { d: enc.encounterDischargeDate, pd: enc.preDischargeDate, pt: enc.preDischargeTime };
    const plus = new Date(orig.d.replace(' ', 'T'));
    plus.setMinutes(plus.getMinutes() + 1);
    const pad = (n) => String(n).padStart(2, '0');
    const newD = `${plus.getFullYear()}-${pad(plus.getMonth() + 1)}-${pad(plus.getDate())} ${pad(plus.getHours())}:${pad(plus.getMinutes())}:${pad(plus.getSeconds())}`;
    const body = (d) => ({ encounterId: enc.encounterId, mode: 'DISCHARGE', dischargeDate: d, preDischargeDate: orig.pd || d.slice(0, 10), preDischargeTime: orig.pt || d.slice(11, 16), ticketNo: TICKET, reason: 'Smoke test (auto-reverted)' });
    r = await call('POST', '/discharge-date/encounters', body(newD)); rec(`WRITE discharge ${orig.d} -> ${newD}`, r.status === 200 && r.data && r.data.encounterDischargeDate === newD, `${r.status} ${r.data && (r.data.encounterDischargeDate || r.data.message)}`);
    r = await call('POST', '/discharge-date/encounters', body(orig.d)); rec(`WRITE discharge revert -> ${orig.d}`, r.status === 200 && r.data && r.data.encounterDischargeDate === orig.d, `${r.status} ${r.data && (r.data.encounterDischargeDate || r.data.message)}`);
    r = await call('GET', `/discharge-date/encounters?mrn=${MRN}&mode=DISCHARGE`); const back = isArr(r) ? r.data.find((x) => x.encounterId === enc.encounterId) : null;
    rec('re-read shows the original values', back && back.encounterDischargeDate === orig.d && back.preDischargeDate === orig.pd && back.preDischargeTime === orig.pt, back && `${back.encounterDischargeDate} / ${back.preDischargeDate} ${back.preDischargeTime}`);
    r = await call('GET', `/discharge-date/audit?encounterId=${enc.encounterId}`); const smoke = isArr(r) ? r.data.filter((x) => x.ticketNo === TICKET) : [];
    rec('discharge audit has both smoke rows', smoke.length >= 2, `${smoke.length} rows with ${TICKET}`);
  } else if (WRITE) {
    rec('WRITE discharge (skipped)', false, 'SMOKE_MRN has no inpatient encounter with a discharge date');
  }

  r = await call('POST', '/auth/logout', {}); rec('POST /auth/logout', r.status === 200 || r.status === 204, String(r.status));
  r = await call('GET', '/auth/session'); rec('GET /auth/session after logout -> not authenticated', r.status === 401 || (r.data && r.data.authenticated === false), String(r.status));

  const failed = results.filter((x) => !x.ok).length;
  console.log(`\nAPI SMOKE: ${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('FAIL (script)', e); process.exit(2); });
