import { Dictionary } from '../i18n.types';

export const REPORTS_DICT: Dictionary = {
  // Shared within the reports area
  'reports.generating': { ms: 'Menjana...', en: 'Generating...' },
  'reports.male': { ms: 'Lelaki', en: 'Male' },
  'reports.female': { ms: 'Perempuan', en: 'Female' },
  'reports.status.ready': { ms: 'Sedia', en: 'Ready' },
  'reports.status.placeholder': { ms: 'Belum Dibina', en: 'Placeholder' },

  // Frequencies (reports menu)
  'reports.freq.daily': { ms: 'Harian', en: 'Daily' },
  'reports.freq.monthly': { ms: 'Bulanan', en: 'Monthly' },
  'reports.freq.yearly': { ms: 'Tahunan', en: 'Annual' },
  'reports.freq.current': { ms: 'Semasa', en: 'Current' },
  'reports.freq.tbc': { ms: 'Belum Ditentukan', en: 'TBC' },
  'reports.freq.newRequest': { ms: 'Permohonan baharu', en: 'New request' },

  // Reports menu
  'reports.menu.title': { ms: 'Laporan HSI', en: 'HSI Reports' },
  'reports.menu.eyebrow': { ms: 'Sub-Sistem Pelaporan Klinikal', en: 'Clinical Reporting Sub-System' },
  'reports.menu.subtitle': {
    ms: 'Pilih modul laporan HSI yang hendak dibuka. Modul bertanda <strong>Sedia</strong> sudah aktif, manakala yang lain disediakan sebagai placeholder untuk pembangunan seterusnya.',
    en: 'Select the HSI report module to open. Modules marked <strong>Ready</strong> are active, while the others are placeholders for future development.'
  },
  'reports.menu.moduleCollection': { ms: 'Koleksi Modul', en: 'Module Collection' },
  'reports.menu.moduleCount': { ms: '{n} Modul', en: '{n} Modules' },
  'reports.menu.moduleCollectionMeta': { ms: 'Laporan HSI dalam portal ini', en: 'HSI reports in this portal' },
  'reports.menu.availability': { ms: 'Ketersediaan', en: 'Availability' },
  'reports.menu.readyCount': { ms: '{n} Sedia Digunakan', en: '{n} Ready to Use' },
  'reports.menu.inDevelopment': { ms: 'Dalam Pembangunan', en: 'In Development' },
  'reports.menu.placeholderCount': { ms: '{n} Belum Dibina', en: '{n} Placeholders' },
  'reports.menu.inDevelopmentMeta': { ms: 'Menu disediakan, logik report belum dibina', en: 'Menu available, report logic not yet built' },
  'reports.menu.searchPlaceholder': { ms: 'Cari modul laporan mengikut nama atau kata kunci...', en: 'Search report modules by name or keyword...' },
  'reports.menu.searchAria': { ms: 'Cari modul laporan', en: 'Search report modules' },
  'reports.menu.frequency': { ms: 'Kekerapan', en: 'Frequency' },
  'reports.menu.listTitle': { ms: 'Senarai Modul Sistem', en: 'System Module List' },
  'reports.menu.shownCount': { ms: '{shown} daripada {total} modul', en: '{shown} of {total} modules' },
  'reports.menu.openReport': { ms: 'Buka Laporan', en: 'Open Report' },
  'reports.menu.noResultsTitle': { ms: 'Tiada modul laporan dijumpai', en: 'No report modules found' },
  'reports.menu.noResultsHint': {
    ms: 'Sila laraskan semula kata kunci carian atau tetapan tapisan anda.',
    en: 'Please adjust your search keyword or filter settings.'
  },

  // Menu categories
  'reports.category.wardCensus': { ms: 'Banci Wad', en: 'Ward Census' },
  'reports.category.lean': { ms: 'Lean Healthcare', en: 'Lean Healthcare' },
  'reports.category.etd': { ms: 'Unit ETD', en: 'ETD Unit' },
  'reports.category.clinicalRecords': { ms: 'Rekod Klinikal', en: 'Clinical Records' },
  'reports.category.psychiatryEtd': { ms: 'Psikiatri & ETD', en: 'Psychiatry & ETD' },
  'reports.category.interDepartment': { ms: 'Inter-Jabatan', en: 'Inter-Department' },
  'reports.category.userAccess': { ms: 'Akses Pengguna', en: 'User Access' },
  'reports.category.dischargeCompliance': { ms: 'Pematuhan Discaj', en: 'Discharge Compliance' },
  'reports.category.epidemiology': { ms: 'Banci Epidemiologi', en: 'Epidemiology Census' },

  // Individual reports: menu title / menu card description / placeholder page description and status
  'reports.pd103.menuTitle': { ms: 'Kemas Kini PD103 Bancian Harian Wad', en: 'Update PD103 Daily Ward Census' },
  'reports.pd103.menuDesc': {
    ms: 'Modul sedia ada untuk semakan, cetakan, dan kemas kini data PD103.',
    en: 'Existing module to review, print and update PD103 data.'
  },

  'reports.lean.title': { ms: 'Data Lean', en: 'Lean Data' },
  'reports.lean.menuDesc': { ms: 'Menu awal untuk report Data Lean.', en: 'Initial menu for the Lean Data report.' },
  'reports.lean.description': {
    ms: 'Listing atau report untuk data Lean seperti yang diminta oleh HSI.',
    en: 'Listing or report of Lean data as requested by HSI.'
  },
  'reports.lean.status': { ms: 'Menu disediakan. Logik report belum dibina.', en: 'Menu available. Report logic not yet built.' },

  'reports.admissionEtd.title': { ms: 'Data Admission (ETD) Bulanan', en: 'Monthly Admission Data (ETD)' },
  'reports.admissionEtd.menuDesc': {
    ms: 'Menu awal untuk laporan admission ETD secara bulanan.',
    en: 'Initial menu for the monthly ETD admission report.'
  },
  'reports.admissionEtd.description': {
    ms: 'Laporan bulanan untuk data admission berdasarkan ETD.',
    en: 'Monthly report of admission data based on ETD.'
  },
  'reports.admissionEtd.status': {
    ms: 'Menu disediakan. Query dan output report belum dibina.',
    en: 'Menu available. Report query and output not yet built.'
  },

  'reports.dama.title': { ms: 'Data Diagnosis DAMA Bulanan', en: 'Monthly DAMA Diagnosis Data' },
  'reports.dama.menuDesc': {
    ms: 'Pilih tempoh tarikh dan jana fail Excel untuk kes discaj jenis DAMA.',
    en: 'Select a date range and generate an Excel file for DAMA discharges.'
  },

  'reports.referralEmergency.title': { ms: 'Referral Jabatan Kecemasan ke Psikiatri', en: 'Emergency Department Referrals to Psychiatry' },
  'reports.referralEmergency.menuDesc': {
    ms: 'Menu awal untuk laporan tahunan referral dari Jabatan Kecemasan.',
    en: 'Initial menu for the annual report of referrals from the Emergency Department.'
  },
  'reports.referralEmergency.description': {
    ms: 'Laporan tahunan bilangan referral daripada Jabatan Kecemasan ke Jabatan Psikiatri.',
    en: 'Annual report of the number of referrals from the Emergency Department to the Psychiatry Department.'
  },
  'reports.referralEmergency.status': { ms: 'Menu disediakan. Report tahunan belum dibina.', en: 'Menu available. Annual report not yet built.' },

  'reports.referralOther.title': { ms: 'Referral Jabatan Lain ke Psikiatri', en: 'Other Department Referrals to Psychiatry' },
  'reports.referralOther.menuDesc': {
    ms: 'Menu awal untuk laporan tahunan referral dari Medical, Surgical, Ortho, O&G dan Paeds.',
    en: 'Initial menu for the annual report of referrals from Medical, Surgical, Ortho, O&G and Paeds.'
  },
  'reports.referralOther.description': {
    ms: 'Laporan tahunan referral daripada Medical, Surgical, Ortho, O&G dan Paeds ke Jabatan Psikiatri.',
    en: 'Annual report of referrals from Medical, Surgical, Ortho, O&G and Paeds to the Psychiatry Department.'
  },
  'reports.referralOther.status': { ms: 'Menu disediakan. Report tahunan belum dibina.', en: 'Menu available. Annual report not yet built.' },

  'reports.activeUsers.title': { ms: 'Data Semua UserID Aktif', en: 'All Active User IDs' },
  'reports.activeUsers.menuDesc': {
    ms: 'Menu awal untuk listing semua userID yang masih aktif.',
    en: 'Initial menu for a listing of all user IDs that are still active.'
  },
  'reports.activeUsers.description': {
    ms: 'Listing semua userID yang masih aktif sehingga kini.',
    en: 'Listing of all user IDs that are still active to date.'
  },
  'reports.activeUsers.status': {
    ms: 'Menu disediakan. Sumber data user aktif belum disambungkan.',
    en: 'Menu available. Active user data source not yet connected.'
  },

  'reports.dischargeSummary.title': { ms: 'Pesakit Tanpa Discharge Summary Baharu', en: 'Patients Without a New Discharge Summary' },
  'reports.dischargeSummary.menuDesc': {
    ms: 'Menu awal untuk exception report selepas pembatalan discharge summary.',
    en: 'Initial menu for the exception report after a discharge summary is cancelled.'
  },
  'reports.dischargeSummary.description': {
    ms: 'Senarai pesakit yang doktor tidak submit discharge summary selepas pembatalan dan penghantaran baharu.',
    en: 'List of patients whose doctor did not submit a discharge summary after cancellation and resubmission.'
  },
  'reports.dischargeSummary.status': {
    ms: 'Menu disediakan. Kriteria semakan exception belum dibina.',
    en: 'Menu available. Exception check criteria not yet built.'
  },

  'reports.referralBreakdown.title': { ms: 'Kes Rujukan ke Psikiatri Mengikut Jenis Kes', en: 'Psychiatry Referral Cases by Case Type' },
  'reports.referralBreakdown.menuDesc': {
    ms: 'Menu awal untuk pecahan kes baharu dan kes ulangan.',
    en: 'Initial menu for the breakdown of new and repeat cases.'
  },
  'reports.referralBreakdown.description': {
    ms: 'Laporan tahunan referral daripada Medical, Surgical, O&G, Paed dan Ortho dengan pecahan kes baharu dan ulangan.',
    en: 'Annual report of referrals from Medical, Surgical, O&G, Paed and Ortho with a breakdown of new and repeat cases.'
  },
  'reports.referralBreakdown.status': {
    ms: 'Menu disediakan. Pecahan kes baharu dan ulangan belum dibina.',
    en: 'Menu available. New and repeat case breakdown not yet built.'
  },

  // Placeholder page
  'reports.placeholder.defaultTitle': { ms: 'Laporan', en: 'Report' },
  'reports.placeholder.defaultDescription': {
    ms: 'Menu placeholder untuk report yang akan dibina kemudian.',
    en: 'Placeholder menu for a report to be built later.'
  },
  'reports.placeholder.defaultStatus': { ms: 'Belum dibina', en: 'Not yet built' },
  'reports.placeholder.pendingBuild': { ms: 'Menunggu Pembangunan', en: 'Pending Build' },
  'reports.placeholder.currentStatus': { ms: 'Status Semasa', en: 'Current Status' },
  'reports.placeholder.backToList': { ms: 'Kembali ke senarai report', en: 'Back to report list' },
  'reports.placeholder.openPd103': { ms: 'Buka modul PD103', en: 'Open PD103 module' },

  // PD103 inpatient report (on-screen controls only; the printed form stays in official Malay)
  'reports.pd103.title': { ms: 'Laporan Pesakit Dalam', en: 'Inpatient Reports' },
  'reports.pd103.reportLabel': { ms: 'Laporan', en: 'Report' },
  'reports.pd103.startDate': { ms: 'Tarikh Mula', en: 'Start Date' },
  'reports.pd103.generate': { ms: 'Jana Laporan', en: 'Generate Report' },
  'reports.pd103.printLandscape': { ms: 'Cetak (Landskap)', en: 'Print (Landscape)' },
  'reports.pd103.ticketPlaceholder': { ms: 'Wajib sebelum Simpan', en: 'Required before Save' },
  'reports.pd103.editMode': { ms: 'Mod Kemas Kini (Admin)', en: 'Edit Mode (Admin)' },
  'reports.pd103.editModeActive': { ms: 'Mod Kemas Kini Aktif', en: 'Edit Mode Active' },
  'reports.pd103.censusDetails': { ms: 'Butir-Butir Banci', en: 'Census Details' },
  'reports.pd103.disciplineCount': { ms: '{n} Disiplin', en: '{n} Disciplines' },
  'reports.pd103.empty': {
    ms: 'Tiada data laporan untuk wad dan tarikh yang dipilih.',
    en: 'No report data available for the selected ward and date.'
  },
  'reports.pd103.wardListError': {
    ms: 'Gagal memuatkan senarai wad. HTTP {status}',
    en: 'Unable to load ward list. HTTP {status}'
  },
  'reports.pd103.httpUnknown': { ms: 'tidak diketahui', en: 'unknown' },
  'reports.pd103.selectWard': { ms: 'Sila pilih wad terlebih dahulu.', en: 'Please select a ward first.' },
  'reports.pd103.generateError': { ms: 'Gagal menjana data laporan.', en: 'Unable to generate report data.' },
  'reports.pd103.adminOnlyEdit': {
    ms: 'Hanya pengguna ADMIN boleh mengemas kini laporan ini.',
    en: 'Only ADMIN users can edit this report.'
  },
  'reports.pd103.noChanges': { ms: 'Tiada perubahan untuk disimpan.', en: 'No changes to save.' },
  'reports.pd103.ticketRequired': {
    ms: 'Sila masukkan No. Tiket sebelum menyimpan.',
    en: 'Please enter the Ticket No before saving.'
  },
  'reports.pd103.saveSuccess': { ms: 'Data laporan berjaya dikemas kini.', en: 'Report data updated successfully.' },
  'reports.pd103.adminOnlySave': {
    ms: 'Hanya pengguna ADMIN boleh menyimpan perubahan laporan.',
    en: 'Only ADMIN users can save report changes.'
  },
  'reports.pd103.saveError': { ms: 'Gagal menyimpan perubahan laporan.', en: 'Unable to save report changes.' },

  // DAMA diagnosis report
  'reports.dama.subtitle': {
    ms: 'Pilih tempoh tarikh untuk semakan kes discaj jenis <strong>Discharge Against Medical Advise (DAMA)</strong>, kemudian export terus ke Excel.',
    en: 'Select a date range to review discharges of type <strong>Discharge Against Medical Advise (DAMA)</strong>, then export directly to Excel.'
  },
  'reports.dama.downloading': { ms: 'Memuat turun...', en: 'Downloading...' },
  'reports.dama.generateExcel': { ms: 'Jana Excel', en: 'Generate Excel' },
  'reports.dama.filterTitle': { ms: 'Parameter Tapisan Rekod', en: 'Record Filter Parameters' },
  'reports.dama.fromDate': { ms: 'Tarikh Dari', en: 'From Date' },
  'reports.dama.toDate': { ms: 'Tarikh Hingga', en: 'To Date' },
  'reports.dama.generate': { ms: 'Jana', en: 'Generate' },
  'reports.dama.totalRecords': { ms: 'Total Rekod', en: 'Total Records' },
  'reports.dama.casesUnit': { ms: 'Kes', en: 'Cases' },
  'reports.dama.totalMeta': { ms: 'Kes discaj DAMA dalam tempoh dipilih', en: 'DAMA discharges in the selected period' },
  'reports.dama.topWard': { ms: 'Wad Tertinggi', en: 'Top Ward' },
  'reports.dama.casesPercentParen': { ms: '{n} kes ({p}%)', en: '{n} cases ({p}%)' },
  'reports.dama.casesPercentDot': { ms: '{n} kes · {p}%', en: '{n} cases · {p}%' },
  'reports.dama.period': { ms: 'Tempoh', en: 'Period' },
  'reports.dama.fromTo': { ms: 'Dari – Hingga', en: 'From – To' },
  'reports.dama.topDiagnoses': { ms: 'Diagnosis Paling Kerap', en: 'Most Frequent Diagnoses' },
  'reports.dama.topDiagnosesMeta': { ms: 'Dikira daripada {n} rekod yang dipaparkan.', en: 'Calculated from {n} displayed records.' },
  'reports.dama.byWard': { ms: 'Taburan Mengikut Wad', en: 'Distribution by Ward' },
  'reports.dama.byWardMeta': { ms: 'Wad discaj bagi kes DAMA.', en: 'Discharge ward for DAMA cases.' },
  'reports.dama.preview': { ms: 'Preview Rekod', en: 'Record Preview' },
  'reports.dama.recordCount': { ms: '{n} rekod', en: '{n} records' },
  'reports.dama.previewMeta': {
    ms: 'Preview ini tunjuk kolum penting. Fail Excel akan mengandungi kolum penuh seperti query asal.',
    en: 'This preview shows the key columns. The Excel file contains all columns from the original query.'
  },
  'reports.dama.empty': { ms: 'Tiada rekod dijumpai untuk tempoh dipilih.', en: 'No records found for the selected period.' },
  'reports.dama.col.register': { ms: 'No. Daftar', en: 'Register' },
  'reports.dama.col.name': { ms: 'Nama', en: 'Name' },
  'reports.dama.col.diagnosis': { ms: 'Diagnosis', en: 'Diagnosis' },
  'reports.dama.col.dischargeType': { ms: 'Jenis Discaj', en: 'Discharge Type' },
  'reports.dama.col.dischargeWard': { ms: 'Wad Discaj', en: 'Discharge Ward' },
  'reports.dama.col.admission': { ms: 'Kemasukan', en: 'Admission' },
  'reports.dama.col.discharge': { ms: 'Discaj', en: 'Discharge' },
  'reports.dama.col.newIc': { ms: 'IC Baru', en: 'New IC' },
  'reports.dama.col.age': { ms: 'Umur', en: 'Age' },
  'reports.dama.col.city': { ms: 'Bandar', en: 'City' },
  'reports.dama.col.state': { ms: 'Negeri', en: 'State' },
  'reports.dama.col.cityState': { ms: 'Bandar / Negeri', en: 'City / State' },
  'reports.dama.notSpecified': { ms: 'Tidak dinyatakan', en: 'Not specified' },
  'reports.dama.found': { ms: 'Jumpa {n} rekod untuk tempoh dipilih.', en: 'Found {n} records for the selected period.' },
  'reports.dama.loadError': { ms: 'Gagal memuatkan laporan diagnosis DAMA.', en: 'Unable to load DAMA diagnosis report.' },
  'reports.dama.emptyFile': { ms: 'Fail kosong diterima daripada pelayan.', en: 'Empty file received from server.' },
  'reports.dama.fileGenerated': { ms: 'Fail {file} berjaya dijana.', en: 'File {file} generated successfully.' },
  'reports.dama.downloadError': { ms: 'Gagal memuat turun fail Excel.', en: 'Unable to download Excel file.' },
  'reports.dama.datesRequired': { ms: 'Sila pilih Tarikh Dari dan Tarikh Hingga.', en: 'Please select both From Date and To Date.' },
  'reports.dama.dateOrder': {
    ms: 'Tarikh Dari tidak boleh lewat daripada Tarikh Hingga.',
    en: 'From Date cannot be later than To Date.'
  },

  // Audit log: every audited transaction (PD103, discharge/death, HIS fixes)
  'reports.audit.breadcrumb': { ms: 'Log Audit', en: 'Audit Log' },
  'reports.audit.title': { ms: 'Log Audit Transaksi', en: 'Transaction Audit Log' },
  'reports.audit.subtitle': {
    ms: 'Semua transaksi kemas kini: PD103, masa discaj, tarikh kematian dan Pembetulan HIS, dengan nilai sebelum dan selepas.',
    en: 'Every update transaction: PD103, discharge time, death date and HIS corrections, with before and after values.'
  },
  'reports.audit.adminOnly': { ms: 'ADMIN sahaja', en: 'ADMIN only' },
  'reports.audit.transactions': { ms: 'Transaksi', en: 'Transactions' },
  'reports.audit.currentFilter': { ms: 'Bagi penapis semasa', en: 'For the current filter' },
  'reports.audit.users': { ms: 'Pengguna', en: 'Users' },
  'reports.audit.usersMeta': { ms: 'Pengguna yang membuat perubahan', en: 'Users who made changes' },
  'reports.audit.noTicket': { ms: 'Tanpa No. Tiket', en: 'Without Ticket No' },
  'reports.audit.noTicketMeta': { ms: 'Rekod lama sebelum No. Tiket diwajibkan', en: 'Older records from before Ticket No was required' },
  'reports.audit.filters': { ms: 'Penapis', en: 'Filters' },
  'reports.audit.fromDate': { ms: 'Dari Tarikh', en: 'From Date' },
  'reports.audit.toDate': { ms: 'Hingga Tarikh', en: 'To Date' },
  'reports.audit.module': { ms: 'Modul', en: 'Module' },
  'reports.audit.allModules': { ms: 'Semua Modul', en: 'All Modules' },
  'reports.audit.searchLabel': { ms: 'Carian', en: 'Search' },
  'reports.audit.searchPlaceholder': { ms: 'No. Tiket, MRN, encounter, wad atau pengguna', en: 'Ticket No, MRN, encounter, ward or user' },
  'reports.audit.trail': { ms: 'Jejak Audit', en: 'Audit Trail' },
  'reports.audit.entryCount': { ms: '{n} entri', en: '{n} entries' },
  'reports.audit.loading': { ms: 'Memuatkan log audit...', en: 'Loading audit log...' },
  'reports.audit.empty': {
    ms: 'Tiada rekod audit dijumpai bagi penapis semasa.',
    en: 'No audit records found for the current filter.'
  },
  'reports.audit.truncated': {
    ms: 'Terlalu banyak rekod. Hanya {n} transaksi terkini dipaparkan; kecilkan tempoh atau tambah penapis.',
    en: 'Too many records. Only the latest {n} transactions are shown; narrow the period or add a filter.'
  },
  'reports.audit.unavailable': {
    ms: 'Sebahagian jadual audit tidak dapat dibaca: {sources}',
    en: 'Some audit tables could not be read: {sources}'
  },
  'reports.audit.col.editedAt': { ms: 'Masa', en: 'Time' },
  'reports.audit.col.record': { ms: 'Rekod', en: 'Record' },
  'reports.audit.col.changes': { ms: 'Perubahan', en: 'Changes' },
  'reports.audit.col.reason': { ms: 'Sebab', en: 'Reason' },
  'reports.audit.discipline': { ms: 'Disiplin', en: 'Discipline' },
  'reports.audit.reportDate': { ms: 'Tarikh Laporan', en: 'Report Date' },
  'reports.audit.encounter': { ms: 'Encounter', en: 'Encounter' },
  'reports.audit.noChanges': { ms: 'Tiada butiran perubahan', en: 'No change details' },
  'reports.audit.value': { ms: 'Nilai', en: 'Value' },
  'reports.audit.field.encounterDischargeDate': { ms: 'Tarikh discaj (encounters)', en: 'Discharge date (encounters)' },
  'reports.audit.field.encDischargeDate': { ms: 'Tarikh discaj (enc_discharges)', en: 'Discharge date (enc_discharges)' },
  'reports.audit.field.preDischargeDate': { ms: 'Tarikh pra-discaj', en: 'Pre-discharge date' },
  'reports.audit.field.preDischargeTime': { ms: 'Masa pra-discaj', en: 'Pre-discharge time' },
  'reports.audit.field.deathDate': { ms: 'Tarikh kematian', en: 'Death date' },
  'reports.audit.adminOnlyView': {
    ms: 'Hanya pengguna ADMIN boleh melihat log audit.',
    en: 'Only ADMIN users can view the audit log.'
  },
  'reports.audit.loadError': { ms: 'Gagal memuatkan log audit.', en: 'Unable to load the audit log.' },
  'reports.audit.dateOrder': { ms: 'Dari Tarikh tidak boleh selepas Hingga Tarikh.', en: 'From Date cannot be after To Date.' }
};
