import { Dictionary } from '../i18n.types';

// Laporan Tiket (ADMIN): dashboard + ticket list.
export const TICKETS_DICT: Dictionary = {
  'tickets.breadcrumb': { ms: 'Laluan navigasi', en: 'Breadcrumb' },
  'tickets.title': { ms: 'Laporan Tiket', en: 'Ticket Report' },
  'tickets.subtitle': {
    ms: 'Semua kemas kini yang didaftarkan dengan No. Tiket: Kemas Kini Masa Discaj, Kemas Kini Tarikh Kematian, PD103 dan Pembetulan HIS. Jana dashboard untuk ringkasan, atau jana laporan untuk senarai penuh tiket.',
    en: 'All updates registered with a Ticket No: Update Discharge Time, Update Death Date, PD103 and HIS Corrections. Generate the dashboard for a summary, or generate the report for the full ticket list.'
  },

  // Filters and actions
  'tickets.period': { ms: 'Tempoh Laporan', en: 'Report Period' },
  'tickets.fromDate': { ms: 'Dari Tarikh', en: 'From Date' },
  'tickets.toDate': { ms: 'Hingga Tarikh', en: 'To Date' },
  'tickets.generating': { ms: 'Menjana...', en: 'Generating...' },
  'tickets.generateDashboard': { ms: 'Jana Dashboard', en: 'Generate Dashboard' },
  'tickets.generateReport': { ms: 'Jana Laporan', en: 'Generate Report' },
  'tickets.downloading': { ms: 'Memuat turun...', en: 'Downloading...' },
  'tickets.generatingDashboard': { ms: 'Menjana dashboard...', en: 'Generating dashboard...' },

  // Dashboard
  'tickets.dashboardPeriod': { ms: 'Dashboard bagi tempoh', en: 'Dashboard for the period' },
  'tickets.until': { ms: 'hingga', en: 'to' },
  'tickets.totalTickets': { ms: 'Jumlah Tiket', en: 'Total Tickets' },
  'tickets.totalTicketsMeta': { ms: 'No. Tiket unik yang didaftarkan', en: 'Unique Ticket Nos registered' },
  'tickets.totalTransactions': { ms: 'Jumlah Transaksi', en: 'Total Transactions' },
  'tickets.totalTransactionsMeta': { ms: 'Simpanan yang menggunakan No. Tiket', en: 'Saves made with a Ticket No' },
  'tickets.activeUsers': { ms: 'Pengguna Aktif', en: 'Active Users' },
  'tickets.activeUsersMeta': { ms: 'Pengguna yang membuat kemas kini', en: 'Users who made updates' },
  'tickets.daily': { ms: 'Transaksi Harian', en: 'Daily Transactions' },
  'tickets.dailySubtitle': { ms: 'Bilangan transaksi bertiket mengikut hari.', en: 'Number of ticketed transactions per day.' },
  'tickets.noTransactions': { ms: 'Tiada transaksi dalam tempoh ini.', en: 'No transactions in this period.' },
  'tickets.dailyChartAria': { ms: 'Transaksi harian dari {from} hingga {to}', en: 'Daily transactions from {from} to {to}' },
  'tickets.dailyBarTitle': { ms: '{date}: {n} transaksi', en: '{date}: {n} transactions' },
  'tickets.byModule': { ms: 'Mengikut Modul', en: 'By Module' },
  'tickets.byModuleSubtitle': { ms: 'Pecahan transaksi bertiket.', en: 'Breakdown of ticketed transactions.' },
  'tickets.barDischarge': { ms: 'Kemas Kini Masa Discaj', en: 'Update Discharge Time' },
  'tickets.barDeath': { ms: 'Kemas Kini Tarikh Kematian', en: 'Update Death Date' },
  'tickets.barPd103': { ms: 'Laporan Pesakit Dalam PD103', en: 'PD103 Inpatient Report' },
  'tickets.topUsers': { ms: 'Pengguna Teratas', en: 'Top Users' },
  'tickets.noUsers': { ms: 'Tiada pengguna.', en: 'No users.' },

  // Ticket list
  'tickets.list': { ms: 'Senarai Tiket', en: 'Ticket List' },
  'tickets.recordCount': { ms: '{n} rekod', en: '{n} records' },
  'tickets.listSubtitle': {
    ms: 'Tempoh {from} hingga {to}. Kemas Kini PD103 dikumpul satu baris bagi setiap simpanan.',
    en: 'Period {from} to {to}. PD103 updates are grouped into one row per save.'
  },
  'tickets.generatingReport': { ms: 'Menjana laporan...', en: 'Generating report...' },
  'tickets.noTickets': { ms: 'Tiada tiket dalam tempoh dipilih.', en: 'No tickets in the selected period.' },
  'tickets.colModule': { ms: 'Modul', en: 'Module' },
  'tickets.colEditedAt': { ms: 'Tarikh Kemas Kini', en: 'Updated At' },
  'tickets.colEditedBy': { ms: 'Oleh', en: 'By' },
  'tickets.colReference': { ms: 'Rujukan', en: 'Reference' },
  'tickets.colChanges': { ms: 'Perubahan', en: 'Changes' },

  // Module labels (audit sources incl. HIS fix modules)
  'tickets.module.discharge': { ms: 'Discaj', en: 'Discharge' },
  'tickets.module.death': { ms: 'Kematian', en: 'Death' },
  'tickets.module.pd103': { ms: 'PD103', en: 'PD103' },
  'tickets.module.completeTransfer': { ms: 'Lengkapkan Pindahan (Out Waiting)', en: 'Complete Transfer (Out Waiting)' },
  'tickets.module.unlockDocument': { ms: 'Buka Kunci Dokumen', en: 'Unlock Document' },
  'tickets.module.birthTime': { ms: 'Kemas Kini Masa Kelahiran', en: 'Update Birth Time' },
  'tickets.module.documentStatus': { ms: 'Status Dokumen (Tanda sebagai Ralat)', en: 'Document Status (Mark as Error)' },
  'tickets.module.encounterActive': { ms: 'Bendera Aktif Encounter', en: 'Encounter Active Flag' },
  'tickets.module.bedClass': { ms: 'Kemas Kini Kelas Katil', en: 'Update Bed Class' },
  'tickets.module.renumberSlots': { ms: 'Susun Semula Slot Temujanji', en: 'Renumber Appointment Slots' },
  'tickets.module.scheduleVisibility': { ms: 'Papar/Sembunyi Jadual', en: 'Show/Hide Schedule' },
  'tickets.module.multiWard': { ms: 'Pesakit di Banyak Wad', en: 'Patient in Many Wards' },

  // Messages set in TS
  'tickets.dashboardFailed': { ms: 'Tidak dapat memuatkan dashboard tiket.', en: 'Unable to load ticket dashboard.' },
  'tickets.reportFailed': { ms: 'Tidak dapat memuatkan laporan tiket.', en: 'Unable to load ticket report.' },
  'tickets.emptyFile': { ms: 'Fail kosong diterima daripada pelayan.', en: 'Empty file received from server.' },
  'tickets.downloadFailed': { ms: 'Tidak dapat memuat turun fail Excel.', en: 'Unable to download Excel file.' },
  'tickets.datesRequired': { ms: 'Sila pilih Dari Tarikh dan Hingga Tarikh.', en: 'Please select From Date and To Date.' },
  'tickets.dateOrder': { ms: 'Dari Tarikh tidak boleh selepas Hingga Tarikh.', en: 'From Date cannot be after To Date.' },
  'tickets.adminOnly': { ms: 'Laporan Tiket hanya untuk pengguna ADMIN.', en: 'Ticket Report is for ADMIN users only.' }
};
