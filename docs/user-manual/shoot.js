// Screenshots for the HSI Utilities user manual (BM). All API responses are mocked with
// fictional sample data so no real patient record appears in the manual.
// Needs playwright-core (npm i -g playwright-core, or a local node_modules); Chrome is launched from CHROME below.
const { chromium } = require('playwright-core');
const path = require('path');

const OUT = process.argv[2];
const BASE = 'http://localhost:8081';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const MRN = 'HSI000123';
const NAME = 'AHMAD BIN ABDULLAH (CONTOH)';
const IC = '800101-01-5555';
const USER = { authenticated: true, username: 'admin', fullName: 'Hospital Admin', role: 'ADMIN', department: 'Unit Teknologi Maklumat', message: 'Login successful.' };
const EDITOR = { editedBy: 'admin', editedName: 'Hospital Admin', editedRole: 'ADMIN' };

const WARDS = [
  { code: 'WD3A', name: 'WAD 03A' }, { code: 'WD3B', name: 'WAD 03B' }, { code: 'WD4A', name: 'WAD 04A' },
  { code: 'WD4B', name: 'WAD 04B' }, { code: 'WD5C', name: 'WAD 05C' }, { code: 'WD6A', name: 'WAD 06A' }
];

function pd103() {
  const disciplines = [{ code: '1', name: 'PERUBATAN' }, { code: '2', name: 'PEMBEDAHAN' }, { code: '5', name: 'ORTOPEDIK' }];
  const spec = [
    ['4', 'Bilangan pesakit yang dibawa dari hari kelmarin', null, 1, [[12, 9], [8, 6], [5, 4]]],
    ['5', 'Jumlah Bilangan Kemasukan', 'Dewasa (lebih 12 tahun)', 2, [[3, 2], [2, 1], [1, 2]]],
    ['6', '', 'Kanak-kanak ( 1 - 12 tahun )', 3, [[0, 0], [0, 0], [0, 0]]],
    ['7', '', 'Bayi ( di bawah 1 tahun )', 4, [[0, 0], [0, 0], [0, 0]]],
    ['8', 'Bilangan pesakit yang dipindah masuk dari wad-wad yang lain', null, 5, [[1, 0], [0, 1], [0, 0]]],
    ['9', '** Bilangan pesakit yang dipindah masuk dari disiplin lain di dalam wad yang', null, 6, [[0, 0], [0, 0], [0, 0]]],
    ['10', 'Jumlah bilangan pesakit', '( 4 + 5 + 6 + 7 + 8 + 9 )', 0, [[16, 11], [10, 8], [6, 6]]],
    ['11', 'Jumlah Bilangan Discaj', 'Balik ke rumah', 8, [[2, 1], [1, 2], [1, 0]]],
    ['12', '', 'Mati', 9, [[0, 0], [0, 0], [0, 0]]],
    ['13', '', 'Tanpa kebenaran', 10, [[0, 0], [0, 0], [0, 0]]],
    ['14', '', 'Dengan Risiko sendiri (DAMA)', 11, [[1, 0], [0, 0], [0, 0]]],
    ['15', '', 'Dipindah ke hospital lain', 12, [[0, 0], [0, 0], [0, 0]]],
    ['16', 'Bilangan pesakit dipindahkan keluar ke wad-wad lain', null, 13, [[0, 1], [0, 0], [0, 0]]],
    ['17', '** Bilangan pesakit yang dipindah keluar ke disiplin lain di dalam wad yang', null, 14, [[0, 0], [0, 0], [0, 0]]],
    ['18', 'Jumlah bilangan pesakit yang tinggal pada tengah malam', '[ 10 - ( 11 + 12 + 13 + 14 + 15 + 16 + 17)]', 0, [[13, 9], [9, 6], [5, 6]]],
    ['19', 'Bilangan pesakit yang masuk dan keluar pada hari yang sama', null, 16, [[0, 0], [0, 0], [0, 0]]],
    ['20', 'Bilangan Pesakit yang Tinggal Pada Tengah Malam Mengikut Kelas', 'Kelas 1', 17, [[1, 0], [0, 0], [0, 0]]],
    ['21', '', 'Kelas 2', 18, [[4, 3], [3, 2], [1, 2]]],
    ['22', '', 'Kelas 3', 19, [[8, 6], [6, 4], [4, 4]]]
  ];
  const rows = spec.map(([no, item, detail, metricIndex, m]) => {
    const disciplineMetrics = m.map(([male, female]) => ({ male, female }));
    const totalMale = disciplineMetrics.reduce((s, x) => s + x.male, 0);
    const totalFemale = disciplineMetrics.reduce((s, x) => s + x.female, 0);
    return { no, item, detail, metricIndex, editable: metricIndex > 0, totalMale, totalFemale, total: totalMale + totalFemale, disciplineMetrics };
  });
  return { reportDate: '2026-12-01', wardCode: 'WD4A', wardName: 'WAD 04A', disciplines, rows };
}

const DAMA = {
  fromDate: '2026-11-01', toDate: '2026-11-30', totalRecords: 3,
  rows: [
    { patientMrn: 'HSI000123', personRegister: 'R-000123', personName: NAME, diagnosisClinical: 'COMMUNITY ACQUIRED PNEUMONIA', dischargeTypeName: 'DISCHARGE AT OWN RISK', dischargeWard: 'WD4A', admissionDate: '2026-11-03 14:20:00', dischargeDate: '2026-11-06 11:00:00', personNewIc: IC, personAge: '46', personCurCity: 'JOHOR BAHRU', personCurState: 'JOHOR' },
    { patientMrn: 'HSI000456', personRegister: 'R-000456', personName: 'SITI BINTI HASSAN (CONTOH)', diagnosisClinical: 'ACUTE GASTROENTERITIS', dischargeTypeName: 'DISCHARGE AT OWN RISK', dischargeWard: 'WD3B', admissionDate: '2026-11-12 09:05:00', dischargeDate: '2026-11-13 16:30:00', personNewIc: '910202-01-6666', personAge: '35', personCurCity: 'PASIR GUDANG', personCurState: 'JOHOR' },
    { patientMrn: 'HSI000789', personRegister: 'R-000789', personName: 'LIM AH KOW (CONTOH)', diagnosisClinical: 'CLOSED FRACTURE LEFT TIBIA', dischargeTypeName: 'DISCHARGE AT OWN RISK', dischargeWard: 'WD5C', admissionDate: '2026-11-20 22:40:00', dischargeDate: '2026-11-22 10:15:00', personNewIc: '650303-01-7777', personAge: '61', personCurCity: 'KULAI', personCurState: 'JOHOR' }
  ]
};

const ENCOUNTERS = [
  { encounterId: '30210001', admissionId: '1310', patientMrn: MRN, personName: NAME, personNewIc: IC, dischargeWard: 'WD4A', dischargeWardName: 'WAD 04A', encounterDate: '2026-11-03 14:20:00', encounterDischargeDate: '2026-11-06 11:00:00', encDischargeDate: '2026-11-06', preDischargeDate: '2026-11-06', preDischargeTime: '11:00', deathDate: null, dischargeTypeCode: '4' },
  { encounterId: '30198765', admissionId: '1255', patientMrn: MRN, personName: NAME, personNewIc: IC, dischargeWard: 'WD3A', dischargeWardName: 'WAD 03A', encounterDate: '2026-08-15 08:10:00', encounterDischargeDate: '2026-08-19 15:30:00', encDischargeDate: '2026-08-19', preDischargeDate: '2026-08-19', preDischargeTime: '15:30', deathDate: null, dischargeTypeCode: '1' }
];
const DEATH_ENCOUNTERS = [
  { encounterId: '30177001', admissionId: '1190', patientMrn: MRN, personName: NAME, personNewIc: IC, dischargeWard: 'WD6A', dischargeWardName: 'WAD 06A', encounterDate: '2026-10-02 19:45:00', encounterDischargeDate: '2026-10-05 03:20:00', encDischargeDate: '2026-10-05', preDischargeDate: '2026-10-05', preDischargeTime: '03:20', deathDate: '2026-10-05 03:20:00', dischargeTypeCode: '2' }
];
const DISCHARGE_AUDIT = [
  { id: 1, module: 'DISCHARGE', ticketNo: 'HD-2026-00412', encounterId: '30210001', patientMrn: MRN, encounterDischargeDateBefore: '2026-11-06 09:00:00', encounterDischargeDateAfter: '2026-11-06 11:00:00', encDischargeDateBefore: '2026-11-06', encDischargeDateAfter: '2026-11-06', preDischargeDateBefore: '2026-11-06', preDischargeDateAfter: '2026-11-06', preDischargeTimeBefore: '09:00', preDischargeTimeAfter: '11:00', deathDateBefore: null, deathDateAfter: null, reason: 'Masa discaj sebenar mengikut nota wad', editedBy: 'admin', editedName: 'Hospital Admin', editedAt: '2026-11-07 10:12:33' }
];

function daily(from, to) {
  const out = [];
  const d = new Date(from + 'T00:00:00');
  const end = new Date(to + 'T00:00:00');
  let i = 0;
  while (d <= end) {
    const label = d.toISOString().slice(0, 10);
    out.push({ label, count: [0, 1, 0, 2, 3, 1, 0, 0, 4, 2, 1, 0, 1, 2, 0, 3, 1, 0, 0, 2, 1, 1, 0, 2, 0, 1, 3, 0, 1, 2, 1][i % 31] });
    d.setDate(d.getDate() + 1);
    i++;
  }
  return out;
}
const TICKET_ROWS = [
  { ticketNo: 'HD-2026-00412', module: 'DISCHARGE', editedAt: '2026-12-05 10:12:33', editedBy: 'admin', editedName: 'Hospital Admin', patientMrn: MRN, encounterId: '30210001', wardCode: null, wardName: null, reportDate: null, changeCount: 1, changeSummary: 'Discharge: 2026-11-06 09:00:00 -> 2026-11-06 11:00:00', reason: 'Masa discaj sebenar mengikut nota wad' },
  { ticketNo: 'HD-2026-00409', module: 'PD103', editedAt: '2026-12-04 16:40:02', editedBy: 'admin', editedName: 'Hospital Admin', patientMrn: null, encounterId: null, wardCode: 'WD4A', wardName: 'WAD 04A', reportDate: '2026-12-01', changeCount: 2, changeSummary: '2 sel PD103 dikemas kini', reason: null },
  { ticketNo: 'HD-2026-00401', module: 'COMPLETE_TRANSFER', editedAt: '2026-12-03 09:05:47', editedBy: 'admin', editedName: 'Hospital Admin', patientMrn: MRN, encounterId: '30210001', wardCode: null, wardName: null, reportDate: null, changeCount: 1, changeSummary: 'enc_transfers transfer_id=88123', reason: 'Pesakit tersangkut di senarai Out Waiting' },
  { ticketNo: 'HD-2026-00398', module: 'BED_CLASS', editedAt: '2026-12-02 14:22:10', editedBy: 'admin', editedName: 'Hospital Admin', patientMrn: 'HSI000456', encounterId: '30211002', wardCode: null, wardName: null, reportDate: null, changeCount: 1, changeSummary: 'enc_admissions admission_id=1322', reason: 'Kelas katil salah daftar' },
  { ticketNo: 'HD-2026-00390', module: 'DEATH', editedAt: '2026-12-01 11:48:51', editedBy: 'admin', editedName: 'Hospital Admin', patientMrn: MRN, encounterId: '30177001', wardCode: null, wardName: null, reportDate: null, changeCount: 1, changeSummary: 'Death: 2026-10-05 03:00:00 -> 2026-10-05 03:20:00', reason: 'Ikut sijil kematian' }
];
function ticketDashboard(from, to) {
  return { fromDate: from, toDate: to, totalTickets: 5, totalTransactions: 6, dischargeCount: 1, deathCount: 1, pd103Count: 2, activeUsers: 1, daily: daily(from, to), topUsers: [{ label: 'Hospital Admin', count: 6 }], fixModules: [{ label: 'COMPLETE_TRANSFER', count: 1 }, { label: 'BED_CLASS', count: 1 }] };
}

const AUDIT_TRAIL = {
  fromDate: '2026-11-07', toDate: '2026-12-07', totalRecords: 5, truncated: false, unavailableSources: [],
  rows: [
    { id: 'D-1', module: 'DISCHARGE', editedAt: '2026-12-05 10:12:33', ...EDITOR, ticketNo: 'HD-2026-00412', patientMrn: MRN, encounterId: '30210001', targetKey: 'admission 1310', reason: 'Masa discaj sebenar mengikut nota wad', changes: [{ field: 'encounterDischargeDate', before: '2026-11-06 09:00:00', after: '2026-11-06 11:00:00' }, { field: 'encDischargeDate', before: '2026-11-06', after: '2026-11-06' }, { field: 'preDischargeDate', before: '2026-11-06', after: '2026-11-06' }, { field: 'preDischargeTime', before: '09:00', after: '11:00' }] },
    { id: 'P-7', module: 'PD103', editedAt: '2026-12-04 16:40:02', ...EDITOR, ticketNo: 'HD-2026-00409', wardCode: 'WD4A', wardName: 'WAD 04A', reportDate: '2026-12-01', disciplineName: 'PERUBATAN', metricLabel: 'Row 5 - Kemasukan dewasa', changes: [{ field: 'male', before: '2', after: '3' }, { field: 'female', before: '2', after: '2' }] },
    { id: 'F-3', module: 'COMPLETE_TRANSFER', editedAt: '2026-12-03 09:05:47', ...EDITOR, ticketNo: 'HD-2026-00401', patientMrn: MRN, encounterId: '30210001', targetTable: 'enc_transfers', targetKey: 'transfer_id=88123', reason: 'Pesakit tersangkut di senarai Out Waiting', changes: [{ field: 'transferConfirmed', before: '0', after: '1' }] },
    { id: 'F-2', module: 'BED_CLASS', editedAt: '2026-12-02 14:22:10', ...EDITOR, ticketNo: 'HD-2026-00398', patientMrn: 'HSI000456', encounterId: '30211002', targetTable: 'enc_admissions', targetKey: 'admission_id=1322', reason: 'Kelas katil salah daftar', changes: [{ field: 'class_code', before: '3', after: '2' }] },
    { id: 'D-0', module: 'DEATH', editedAt: '2026-12-01 11:48:51', ...EDITOR, ticketNo: null, patientMrn: MRN, encounterId: '30177001', targetKey: 'admission 1190', reason: 'Ikut sijil kematian', changes: [{ field: 'deathDate', before: '2026-10-05 03:00:00', after: '2026-10-05 03:20:00' }] }
  ]
};

function fixAudit(module, targetTable, targetKey, before, after) {
  return [{ id: 1, module, ticketNo: 'HD-2026-00380', patientMrn: MRN, encounterId: '30210001', targetTable, targetKey, beforeJson: JSON.stringify(before), afterJson: JSON.stringify(after), reason: 'Contoh pembetulan terdahulu', editedBy: 'admin', editedName: 'Hospital Admin', editedAt: '2026-11-28 15:02:11' }];
}

const FIX = {
  'complete-transfer': {
    search: [{ transferId: 88123, encounterId: '30210001', patientMrn: MRN, personName: NAME, wardSource: 'WD4A', wardSourceName: 'WAD 04A', wardDestination: 'WD6A', wardDestinationName: 'WAD 06A', transferTimestamp: '2026-12-02 15:40:00', transferConfirmed: 0, destinationAdmissionActive: 1, destinationAdmissionConfirmed: 1 }],
    audit: fixAudit('COMPLETE_TRANSFER', 'enc_transfers', 'transfer_id=87990', { transferConfirmed: 0 }, { transferConfirmed: 1 })
  },
  'unlock-document': {
    search: [
      { docDetailAccessId: 501, docDetailId: 9001, encounterId: '30210001', patientMrn: MRN, personName: NAME, reportName: 'DISCHARGE SUMMARY', createdDate: '2026-11-06 10:05:00', uidUserid: 'DR.AZMI', datetimeOpen: '2026-12-01 09:15:00', datetimeClose: null, accessFlag: 1 },
      { docDetailAccessId: 502, docDetailId: 9002, encounterId: '30210001', patientMrn: MRN, personName: NAME, reportName: 'CLERKING NOTE', createdDate: '2026-11-03 15:00:00', uidUserid: 'DR.FARAH', datetimeOpen: '2026-12-01 11:40:00', datetimeClose: null, accessFlag: 1 }
    ],
    audit: fixAudit('UNLOCK_DOCUMENT', 'document_detail_access', 'doc_detail_access_id=480', { access_flag: 1, datetime_close: null }, { access_flag: 0, datetime_close: '2026-11-28 15:02:11' })
  },
  'birth-time': {
    search: [{ patientId: 123, personId: 456, patientMrn: MRN, personName: NAME, personBirthdate: '1980-01-01', personBirthtime: '' }],
    audit: []
  },
  'document-status': {
    search: [
      { docDetailId: 9001, encounterId: '30210001', patientMrn: MRN, personName: NAME, reportName: 'DISCHARGE SUMMARY', createdDate: '2026-11-06 10:05:00', createdBy: 'DR.AZMI', statusCode: '01', statusDetail: 'SUBMITTED' },
      { docDetailId: 9003, encounterId: '30210001', patientMrn: MRN, personName: NAME, reportName: 'DISCHARGE SUMMARY', createdDate: '2026-11-05 17:30:00', createdBy: 'DR.AZMI', statusCode: '107', statusDetail: 'MARK AS ERROR' }
    ],
    audit: fixAudit('DOCUMENT_STATUS', 'document_detail', 'doc_detail_id=9003', { status_code: '01' }, { status_code: '107' })
  },
  'encounter-active': {
    search: [
      { encounterId: 30210001, patientMrn: MRN, personName: NAME, domainCode: 'IN', encounterTimestamp: '2026-11-03 14:20:00', encounterActive: 1, dischargeDate: '2026-11-06 11:00:00', locationCode: 'WD4A', locationName: 'WAD 04A' },
      { encounterId: 30198765, patientMrn: MRN, personName: NAME, domainCode: 'IN', encounterTimestamp: '2026-08-15 08:10:00', encounterActive: 0, dischargeDate: '2026-08-19 15:30:00', locationCode: 'WD3A', locationName: 'WAD 03A' }
    ],
    audit: []
  },
  'bed-class': {
    classes: [{ classCode: '1', classDesc: 'Kelas 1 (hawa dingin) - 1 katil' }, { classCode: '2', classDesc: 'Kelas 2' }, { classCode: '3', classDesc: 'Kelas 3' }],
    search: [{ admissionId: 1310, encounterId: '30210001', patientMrn: MRN, wardCode: 'WD4A', wardName: 'WAD 04A', bedCode: '4A-12', classCode: '3', classDesc: 'Kelas 3', admissionActive: 1, admissionConfirmed: 1 }],
    audit: fixAudit('BED_CLASS', 'enc_admissions', 'admission_id=1255', { class_code: '3' }, { class_code: '2' })
  },
  'renumber-slots': {
    schedules: [{ code: 'KPM', name: 'KLINIK PAKAR MATA', hidden: false }, { code: 'KPO', name: 'KLINIK PAKAR ORTOPEDIK', hidden: false }, { code: 'KPP', name: 'KLINIK PAKAR PERUBATAN', hidden: false }],
    resources: [{ code: 'KPM-01', name: 'BILIK 1 - DR. AZMI', hidden: false }, { code: 'KPM-02', name: 'BILIK 2 - DR. FARAH', hidden: false }],
    search: {
      rows: [
        { reserveId: 7001, reserveIndex: 1, cancelled: false, patientMrn: 'HSI000123', personName: NAME, scheduleCode: 'KPM' },
        { reserveId: 7002, reserveIndex: 2, cancelled: true, patientMrn: 'HSI000456', personName: 'SITI BINTI HASSAN (CONTOH)', scheduleCode: 'KPM' },
        { reserveId: 7003, reserveIndex: 3, cancelled: false, patientMrn: 'HSI000789', personName: 'LIM AH KOW (CONTOH)', scheduleCode: 'KPM' },
        { reserveId: 7004, reserveIndex: 5, cancelled: false, patientMrn: 'HSI000321', personName: 'RAJU A/L MUTHU (CONTOH)', scheduleCode: 'KPM' },
        { reserveId: 7005, reserveIndex: null, cancelled: false, patientMrn: 'HSI000654', personName: 'NURUL BINTI ISMAIL (CONTOH)', scheduleCode: 'KPM' }
      ],
      changes: [{ reserveId: 7003, fromIndex: 3, toIndex: 2 }, { reserveId: 7004, fromIndex: 5, toIndex: 3 }, { reserveId: 7005, fromIndex: null, toIndex: 4 }]
    },
    audit: []
  },
  'schedule-visibility': {
    search: [
      { scheduleCode: 'KPM', scheduleName: 'KLINIK PAKAR MATA', hidden: true, reservationDates: null, patientMrn: null },
      { scheduleCode: 'KPM-SUB', scheduleName: 'KLINIK PAKAR MATA (SUBSPECIALTI)', hidden: false, reservationDates: null, patientMrn: null }
    ],
    opened: [{ scheduleCode: 'KPO', scheduleName: 'KLINIK PAKAR ORTOPEDIK', openedBy: 'Hospital Admin', openedAt: '2026-12-07 08:30:00' }],
    audit: []
  },
  'multi-ward': {
    search: [{
      encounterId: 30210001, patientMrn: MRN, encounterTimestamp: '2026-11-03 14:20:00',
      admissions: [
        { admissionId: 1309, wardCode: 'WD3A', wardName: 'WAD 03A', bedCode: '3A-05', admissionArrival: '2026-11-03 14:20:00', admissionDepart: '2026-11-04 10:00:00', admissionActive: 1, admissionConfirmed: 1 },
        { admissionId: 1310, wardCode: 'WD4A', wardName: 'WAD 04A', bedCode: '4A-12', admissionArrival: '2026-11-04 10:00:00', admissionDepart: null, admissionActive: 1, admissionConfirmed: 1 }
      ],
      transfers: [{ transferId: 88100, admissionSource: '1309', admissionDestination: '1310', wardSource: 'WD3A', wardSourceName: 'WAD 03A', wardDestination: 'WD4A', wardDestinationName: 'WAD 04A', transferTimestamp: '2026-11-04 10:00:00', transferConfirmed: 1 }],
      recentEncounters: [{ encounterId: 30210001, encounterTimestamp: '2026-11-03 14:20:00', dischargeDate: null, encounterActive: 1 }, { encounterId: 30198765, encounterTimestamp: '2026-08-15 08:10:00', dischargeDate: '2026-08-19 15:30:00', encounterActive: 0 }]
    }],
    audit: []
  }
};

function mock(route) {
  const req = route.request();
  const url = new URL(req.url());
  const p = url.pathname.replace(/^\/api/, '');
  const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

  if (p === '/auth/login' || p === '/auth/session') return json(USER);
  if (p === '/auth/logout') return json({});
  if (p === '/his-fix/mode') return json({ dryRun: false });
  if (p === '/reports/wards') return json(WARDS);
  if (p === '/reports/inpatient' && req.method() === 'GET') return json(pd103());
  if (p === '/reports/dama-diagnosis') return json(DAMA);
  if (p === '/discharge-date/encounters') return json(url.searchParams.get('mode') === 'DEATH' ? DEATH_ENCOUNTERS : ENCOUNTERS);
  if (p === '/discharge-date/audit') return json(DISCHARGE_AUDIT);
  if (p === '/tickets/dashboard') return json(ticketDashboard(url.searchParams.get('fromDate'), url.searchParams.get('toDate')));
  if (p === '/tickets/report') return json({ fromDate: url.searchParams.get('fromDate'), toDate: url.searchParams.get('toDate'), totalRecords: TICKET_ROWS.length, rows: TICKET_ROWS });
  if (p === '/audit-trail') return json(AUDIT_TRAIL);
  const m = p.match(/^\/his-fix\/([a-z-]+)\/([a-z-]+)$/);
  if (m) {
    const fix = FIX[m[1]];
    if (fix) {
      if (m[2] === 'search') return json(fix.search);
      if (m[2] === 'audit') return json(fix.audit);
      if (m[2] === 'classes') return json(fix.classes);
      if (m[2] === 'schedules') return json(fix.schedules);
      if (m[2] === 'resources') return json(fix.resources);
      if (m[2] === 'opened-today') return json(fix.opened);
    }
  }
  console.log('UNMOCKED', req.method(), url.pathname + url.search);
  return json({ message: 'unmocked ' + p }, 404);
}

(async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 860 }, deviceScaleFactor: 1, locale: 'ms-MY' });
  await ctx.addInitScript(() => { try { localStorage.setItem('hsi.lang', 'ms'); } catch (e) {} });
  const page = await ctx.newPage();
  await page.route(/\/api\//, mock);
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));

  const shots = [];
  async function shot(name, opts = {}) {
    await page.waitForLoadState('networkidle');
    // Sticky sidebar/topbar must sit at the top, otherwise a full-page capture shows them mid-page.
    await page.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('.content, .main-area').forEach((el) => { el.scrollTop = 0; }); });
    await page.waitForTimeout(350);
    const file = path.join(OUT, 'img', name + '.jpg');
    await page.screenshot({ path: file, type: 'jpeg', quality: 88, fullPage: true, ...opts });
    shots.push(name);
    console.log('shot', name);
  }
  // The floating AI Assistant pill overlaps content in full-page captures; the manual describes it in text.
  const hideAssistant = () => page.addStyleTag({ content: 'app-ai-assistant{display:none!important}' });
  async function go(route) {
    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    await hideAssistant();
    await page.waitForTimeout(300);
  }
  const searchBtn = () => page.locator('[shellsearch] button.btn-primary, .search-row button.btn-primary').first();
  async function fixSearch(route, mrn = MRN) {
    await go(route);
    await page.locator('[shellsearch] input[type="text"], .search-row input[type="text"]').first().fill(mrn);
    await searchBtn().click();
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(300);
  }
  async function fillTicket(ticket = 'HD-2026-00415', reason = 'Contoh: pembetulan mengikut aduan wad') {
    const t = page.locator('input.ticket-field, .ticket-field input, input[placeholder*="tiket"]').first();
    await t.fill(ticket);
    const r = page.locator('textarea').first();
    if (await r.count()) await r.fill(reason);
  }

  // 1. Login
  await go('/login');
  await shot('01-log-masuk');
  await page.locator('#login-username').fill('admin');
  await page.locator('#login-password').fill('admin123');
  await page.locator('button[type="submit"]').click();
  await page.waitForURL('**/reports', { timeout: 15000 });

  // 2. Reports menu + navigation
  await shot('02-menu-laporan');
  await shot('03-bar-sisi', { fullPage: false, clip: { x: 0, y: 0, width: 316, height: 860 } });
  await shot('04-bar-atas', { fullPage: false, clip: { x: 316, y: 0, width: 1050, height: 80 } });

  // 3. PD103
  await go('/reports/pd103');
  await page.locator('#pd103-ward').selectOption('WD4A');
  await page.locator('#pd103-date').fill('2026-12-01');
  await shot('05-pd103-parameter', { fullPage: false });
  await page.getByRole('button', { name: /Jana Laporan/ }).click();
  await shot('06-pd103-laporan');
  await page.getByRole('button', { name: /Mod Kemas Kini/ }).click();
  await page.waitForTimeout(300);
  const ticketPd = page.locator('#pd103-ticket');
  if (await ticketPd.count()) await ticketPd.fill('HD-2026-00415');
  await shot('07-pd103-kemas-kini');

  // 4. DAMA
  await go('/reports/dama-diagnosis');
  const dates = page.locator('input[type="date"]');
  await dates.nth(0).fill('2026-11-01');
  await dates.nth(1).fill('2026-11-30');
  await page.getByRole('button', { name: /Jana$/ }).click();
  await shot('08-dama');

  // 5. Discharge
  await go('/discharge-date');
  await page.locator('input[type="text"]').first().fill('000123');
  await page.getByRole('button', { name: /Cari Rekod/ }).click();
  await shot('09-discaj-carian');
  await page.getByRole('button', { name: /Pilih/ }).first().click();
  await page.waitForTimeout(300);
  await fillTicket();
  await shot('10-discaj-kemas-kini');

  // 6. Death
  await go('/death-date');
  await page.locator('input[type="text"]').first().fill('000123');
  await page.getByRole('button', { name: /Cari Rekod/ }).click();
  await page.getByRole('button', { name: /Pilih/ }).first().click();
  await page.waitForTimeout(300);
  await fillTicket();
  await shot('11-kematian-kemas-kini');

  // 7. Ticket report
  await go('/ticket-report');
  await shot('12-tiket-dashboard');
  await page.getByRole('button', { name: /Jana Laporan/ }).click();
  await shot('13-tiket-senarai');

  // 8. Audit log
  await go('/reports/audit');
  await shot('14-log-audit');

  // 9. HIS fixes
  await fixSearch('/fix/complete-transfer');
  await page.getByRole('button', { name: /Pilih$/ }).first().click();
  await fillTicket('HD-2026-00415', 'Pesakit tersangkut di senarai Out Waiting');
  await shot('15-fix-pindahan');

  await fixSearch('/fix/unlock-document');
  await page.locator('tbody input[type="checkbox"]').first().check();
  await fillTicket('HD-2026-00416', 'Dokumen terkunci selepas sesi doktor terputus');
  await shot('16-fix-buka-kunci');

  await fixSearch('/fix/birth-time');
  await page.getByRole('button', { name: /Pilih$/ }).first().click();
  const timeInput = page.locator('input[type="time"], input[placeholder*="HH"]').first();
  if (await timeInput.count()) await timeInput.fill('07:45');
  await fillTicket('HD-2026-00417', 'Masa lahir mengikut rekod bilik bersalin');
  await shot('17-fix-masa-lahir');

  await fixSearch('/fix/document-status');
  await page.locator('tbody input[type="radio"]').first().check();
  await fillTicket('HD-2026-00418', 'Discharge summary salah pesakit');
  await shot('18-fix-status-dokumen');

  await fixSearch('/fix/encounter-active');
  await page.locator('tbody input[type="radio"]').first().check();
  await page.waitForTimeout(200);
  const newActive0 = page.locator('input[name="newActive"]').first();
  if (await newActive0.count()) await newActive0.check();
  await fillTicket('HD-2026-00419', 'Encounter masih aktif selepas discaj');
  await shot('19-fix-encounter-aktif');

  await fixSearch('/fix/bed-class');
  await page.locator('tbody input[type="radio"]').first().check();
  await page.waitForTimeout(200);
  const classSel = page.locator('[shellform] select, .summary-strip select, select.input').last();
  if (await classSel.count()) await classSel.selectOption('2');
  await fillTicket('HD-2026-00420', 'Kelas katil salah daftar');
  await shot('20-fix-kelas-katil');

  await go('/fix/renumber-slots');
  const sels = page.locator('[shellsearch] select, .search-row select');
  await sels.nth(0).selectOption('KPM');
  await page.waitForTimeout(300);
  await sels.nth(1).selectOption('KPM-01');
  await page.locator('[shellsearch] input[type="date"], .search-row input[type="date"]').first().fill('2026-12-08');
  await searchBtn().click();
  await page.waitForTimeout(400);
  await fillTicket('HD-2026-00421', 'Nombor slot berlompat selepas pembatalan');
  await shot('21-fix-susun-slot');

  await go('/fix/schedule-visibility');
  const modeSel = page.locator('[shellsearch] select, .search-row select').first();
  await modeSel.selectOption({ index: 1 });
  await page.waitForTimeout(200);
  await page.locator('[shellsearch] input[type="text"]:visible, .search-row input[type="text"]:visible').first().fill('Klinik Pakar Mata');
  await searchBtn().click();
  await page.waitForTimeout(400);
  const chooseBtn = page.locator('tbody button').first();
  if (await chooseBtn.count()) await chooseBtn.click();
  await page.waitForTimeout(200);
  await fillTicket('HD-2026-00422', 'Jadual perlu dipaparkan untuk temujanji hari ini');
  await shot('22-fix-papar-jadual');

  await fixSearch('/fix/multi-ward');
  await page.locator('tbody input[type="checkbox"]').first().check();
  await page.waitForTimeout(300);
  const valSel = page.locator('tbody select').first();
  if (await valSel.count()) await valSel.selectOption('0');
  await fillTicket('HD-2026-00423', 'Pesakit masih dipaparkan di wad lama');
  await shot('23-fix-banyak-wad');

  // Language toggle close-up + mobile view
  await go('/reports');
  await shot('24-tukar-bahasa', { fullPage: false, clip: { x: 1150, y: 0, width: 216, height: 80 } });
  await page.setViewportSize({ width: 400, height: 820 });
  await go('/reports');
  await shot('25-mudah-alih', { fullPage: false });

  await browser.close();
  console.log('DONE', shots.length, 'screenshots');
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
