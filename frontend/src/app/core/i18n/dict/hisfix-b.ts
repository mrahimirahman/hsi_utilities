import { Dictionary } from '../i18n.types';

export const HISFIX_B_DICT: Dictionary = {
  // Encounter Active Flag
  'hisfix.encounterActive.title': { ms: 'Bendera Encounter Aktif', en: 'Encounter Active Flag' },
  'hisfix.encounterActive.description': {
    ms: "Tidak boleh arrive pesakit di wad — mesej 'Please Discharge Patient in ED First'. Cari MRN, pilih encounter (20 terkini) dan pilih sendiri nilai encounter_active (0 atau 1); admin menentukan encounter dan nilai yang betul.",
    en: "Cannot arrive the patient in the ward — message 'Please Discharge Patient in ED First'. Search by MRN, pick the encounter (latest 20) and choose the encounter_active value (0 or 1) yourself; the admin decides the correct encounter and value."
  },
  'hisfix.encounterActive.resultsTitle': { ms: 'Encounter', en: 'Encounter' },
  'hisfix.encounterActive.empty': { ms: 'Tiada encounter dijumpai untuk MRN ini.', en: 'No encounters found for this MRN.' },
  'hisfix.encounterActive.colEncounter': { ms: 'Encounter', en: 'Encounter' },
  'hisfix.encounterActive.colDomain': { ms: 'Domain', en: 'Domain' },
  'hisfix.encounterActive.colEncounterDate': { ms: 'Tarikh Encounter', en: 'Encounter Date' },
  'hisfix.encounterActive.colActive': { ms: 'Aktif', en: 'Active' },
  'hisfix.encounterActive.colDischargeDate': { ms: 'Tarikh Discharge', en: 'Discharge Date' },
  'hisfix.encounterActive.colLocation': { ms: 'Lokasi', en: 'Location' },
  'hisfix.encounterActive.selectAria': { ms: 'Pilih encounter {id}', en: 'Select encounter {id}' },
  'hisfix.encounterActive.currentValue': { ms: 'Encounter / Nilai Semasa', en: 'Encounter / Current Value' },
  'hisfix.encounterActive.newValueLegend': { ms: 'Nilai encounter_active baharu (pilih satu)', en: 'New encounter_active value (choose one)' },
  'hisfix.encounterActive.option0': { ms: '0 (tidak aktif)', en: '0 (inactive)' },
  'hisfix.encounterActive.option1': { ms: '1 (aktif)', en: '1 (active)' },
  'hisfix.encounterActive.confirm': {
    ms: 'Ubah encounter {id} (MRN {mrn}).\nencounter_active: {from} -> {to}',
    en: 'Change encounter {id} (MRN {mrn}).\nencounter_active: {from} -> {to}'
  },
  'hisfix.encounterActive.dryRunDone': {
    ms: 'DRY RUN: encounter_active {from} -> {to} (tidak disimpan).',
    en: 'DRY RUN: encounter_active {from} -> {to} (not saved).'
  },
  'hisfix.encounterActive.success': { ms: 'Encounter active berjaya dikemas kini.', en: 'Encounter active updated successfully.' },

  // Update Bed Class
  'hisfix.bedClass.title': { ms: 'Kemas Kini Kelas Katil', en: 'Update Bed Class' },
  'hisfix.bedClass.description': {
    ms: 'Kelas katil (class_code) pada admission salah. Cari MRN, pilih admission pada encounter dalam-pesakit terkini dan pilih kelas yang betul daripada senarai kelas aktif.',
    en: 'The bed class (class_code) on an admission is wrong. Search by MRN, pick the admission on the latest inpatient encounter and choose the correct class from the list of active classes.'
  },
  'hisfix.bedClass.resultsTitle': { ms: 'Admission', en: 'Admission' },
  'hisfix.bedClass.empty': { ms: 'Tiada admission dijumpai untuk MRN ini.', en: 'No admissions found for this MRN.' },
  'hisfix.bedClass.colAdmission': { ms: 'Admission', en: 'Admission' },
  'hisfix.bedClass.colBed': { ms: 'Katil', en: 'Bed' },
  'hisfix.bedClass.colClass': { ms: 'Kelas', en: 'Class' },
  'hisfix.bedClass.colActive': { ms: 'Aktif', en: 'Active' },
  'hisfix.bedClass.colConfirmed': { ms: 'Disahkan', en: 'Confirmed' },
  'hisfix.bedClass.selectAria': { ms: 'Pilih admission {id}', en: 'Select admission {id}' },
  'hisfix.bedClass.currentClass': { ms: 'Admission / Kelas Semasa', en: 'Admission / Current Class' },
  'hisfix.bedClass.noOriginalClass': {
    ms: 'Kelas asal kosong; rekod ini tidak boleh dibetulkan di sini.',
    en: 'The original class is empty; this record cannot be fixed here.'
  },
  'hisfix.bedClass.newClassLabel': { ms: 'Kelas baharu', en: 'New class' },
  'hisfix.bedClass.selectClass': { ms: '-- Pilih kelas --', en: '-- Select class --' },
  'hisfix.bedClass.classesLoadFailed': { ms: 'Senarai kelas gagal dimuatkan.', en: 'Failed to load the class list.' },
  'hisfix.bedClass.confirm': {
    ms: 'Ubah admission {id} (MRN {mrn}, katil {bed}).\nclass_code: {from} -> {to}',
    en: 'Change admission {id} (MRN {mrn}, bed {bed}).\nclass_code: {from} -> {to}'
  },
  'hisfix.bedClass.dryRunDone': {
    ms: 'DRY RUN: class_code {from} -> {to} (tidak disimpan).',
    en: 'DRY RUN: class_code {from} -> {to} (not saved).'
  },
  'hisfix.bedClass.success': { ms: 'Kelas katil berjaya dikemas kini.', en: 'Bed class updated successfully.' },

  // Renumber Appointment Slots
  'hisfix.renumberSlots.title': { ms: 'Susun Semula Slot Temujanji', en: 'Renumber Appointment Slots' },
  'hisfix.renumberSlots.auditSubtitle': { ms: 'Sejarah pembetulan untuk sumber ini', en: 'Fix history for this resource' },
  'hisfix.renumberSlots.description': {
    ms: 'Nombor slot temujanji (reserve_index) bercelaru: ada jurang atau nombor berganda. Pilih jadual, sumber dan tarikh, semak pratonton, kemudian susun semula slot aktif kepada 1..N (slot dibatalkan tidak diubah).',
    en: 'Appointment slot numbers (reserve_index) are out of order: there are gaps or duplicate numbers. Choose the schedule, resource and date, review the preview, then renumber the active slots to 1..N (cancelled slots are not changed).'
  },
  'hisfix.renumberSlots.scheduleLabel': { ms: 'Jadual', en: 'Schedule' },
  'hisfix.renumberSlots.selectSchedule': { ms: '-- Pilih jadual --', en: '-- Select schedule --' },
  'hisfix.renumberSlots.resourceLabel': { ms: 'Sumber', en: 'Resource' },
  'hisfix.renumberSlots.selectResource': { ms: '-- Pilih sumber --', en: '-- Select resource --' },
  'hisfix.renumberSlots.hiddenSuffix': { ms: 'tersembunyi', en: 'hidden' },
  'hisfix.renumberSlots.resultsTitle': { ms: 'Slot Temujanji', en: 'Appointment Slots' },
  'hisfix.renumberSlots.recordsBadge': { ms: '{n} rekod, {changed} akan diubah', en: '{n} record(s), {changed} to be changed' },
  'hisfix.renumberSlots.empty': { ms: 'Tiada temujanji dijumpai untuk pilihan ini.', en: 'No appointments found for this selection.' },
  'hisfix.renumberSlots.alreadySequential': {
    ms: 'Nombor slot sudah berturutan; tiada perubahan diperlukan.',
    en: 'Slot numbers are already sequential; no changes needed.'
  },
  'hisfix.renumberSlots.colIndex': { ms: 'Indeks', en: 'Index' },
  'hisfix.renumberSlots.colName': { ms: 'Nama', en: 'Name' },
  'hisfix.renumberSlots.colPreview': { ms: 'Pratonton', en: 'Preview' },
  'hisfix.renumberSlots.cancelled': { ms: 'Dibatalkan', en: 'Cancelled' },
  'hisfix.renumberSlots.changesLabel': { ms: 'Perubahan', en: 'Changes' },
  'hisfix.renumberSlots.changesSummary': { ms: '{n} slot aktif akan dinomborkan semula', en: '{n} active slot(s) will be renumbered' },
  'hisfix.renumberSlots.schedulesLoadFailed': { ms: 'Senarai jadual gagal dimuatkan.', en: 'Failed to load the schedule list.' },
  'hisfix.renumberSlots.resourcesLoadFailed': { ms: 'Senarai sumber gagal dimuatkan.', en: 'Failed to load the resource list.' },
  'hisfix.renumberSlots.selectionRequired': { ms: 'Sila pilih jadual, sumber dan tarikh.', en: 'Please choose a schedule, resource and date.' },
  'hisfix.renumberSlots.confirm': {
    ms: 'Susun semula {n} slot (sumber {resource}, {date}, jadual {schedule}).',
    en: 'Renumber {n} slot(s) (resource {resource}, {date}, schedule {schedule}).'
  },
  'hisfix.renumberSlots.dryRunDone': {
    ms: 'DRY RUN: {n} slot akan disusun semula (tidak disimpan).',
    en: 'DRY RUN: {n} slot(s) would be renumbered (not saved).'
  },
  'hisfix.renumberSlots.success': { ms: '{n} slot berjaya disusun semula.', en: '{n} slot(s) renumbered successfully.' },

  // Show/Hide Schedule
  'hisfix.scheduleVisibility.title': { ms: 'Papar/Sembunyi Jadual', en: 'Show/Hide Schedule' },
  'hisfix.scheduleVisibility.auditSubtitle': { ms: 'Sejarah pembetulan untuk jadual ini', en: 'Fix history for this schedule' },
  'hisfix.scheduleVisibility.description': {
    ms: 'Jadual asal pesakit tersembunyi sehingga temujanji tidak dapat dibuka. Cari melalui MRN atau nama jadual, paparkan jadual itu, dan sembunyikan semula pada hujung hari (app_resources tidak diubah).',
    en: "The patient's original schedule is hidden, so the appointment cannot be opened. Search by MRN or schedule name, show that schedule, and hide it again at the end of the day (app_resources is not changed)."
  },
  'hisfix.scheduleVisibility.searchBy': { ms: 'Cari mengikut', en: 'Search by' },
  'hisfix.scheduleVisibility.modeMrn': { ms: 'MRN pesakit', en: 'Patient MRN' },
  'hisfix.scheduleVisibility.modeName': { ms: 'Nama jadual', en: 'Schedule name' },
  'hisfix.scheduleVisibility.mrnPlaceholder': { ms: 'cth. HSI000123', en: 'e.g. HSI000123' },
  'hisfix.scheduleVisibility.namePlaceholder': { ms: 'cth. Klinik Pakar Mata', en: 'e.g. Klinik Pakar Mata' },
  'hisfix.scheduleVisibility.searchButton': { ms: 'Cari Jadual', en: 'Search Schedules' },
  'hisfix.scheduleVisibility.resultsTitle': { ms: 'Jadual', en: 'Schedules' },
  'hisfix.scheduleVisibility.scheduleCount': { ms: '{n} jadual', en: '{n} schedule(s)' },
  'hisfix.scheduleVisibility.empty': { ms: 'Tiada jadual dijumpai.', en: 'No schedules found.' },
  'hisfix.scheduleVisibility.colCode': { ms: 'Kod', en: 'Code' },
  'hisfix.scheduleVisibility.colName': { ms: 'Nama Jadual', en: 'Schedule Name' },
  'hisfix.scheduleVisibility.colAppointmentDate': { ms: 'Tarikh Temujanji', en: 'Appointment Date' },
  'hisfix.scheduleVisibility.colOpenedBy': { ms: 'Dibuka oleh', en: 'Opened by' },
  'hisfix.scheduleVisibility.statusHidden': { ms: 'Tersembunyi', en: 'Hidden' },
  'hisfix.scheduleVisibility.statusShown': { ms: 'Dipaparkan', en: 'Shown' },
  'hisfix.scheduleVisibility.show': { ms: 'Paparkan', en: 'Show' },
  'hisfix.scheduleVisibility.hide': { ms: 'Sembunyikan', en: 'Hide' },
  'hisfix.scheduleVisibility.openedToday': { ms: 'Dibuka hari ini', en: 'Opened today' },
  'hisfix.scheduleVisibility.openedEmpty': { ms: 'Tiada jadual yang dibuka hari ini.', en: 'No schedules were opened today.' },
  'hisfix.scheduleVisibility.rehideHint': {
    ms: 'Isi No. Tiket pada bahagian Sahkan Pembetulan di bawah sebelum menekan butang ini.',
    en: 'Fill in the Ticket No in the Confirm Fix section below before pressing this button.'
  },
  'hisfix.scheduleVisibility.rehideAll': { ms: 'Sembunyikan semula semua', en: 'Hide all again' },
  'hisfix.scheduleVisibility.changesLabel': { ms: 'Perubahan', en: 'Change' },
  'hisfix.scheduleVisibility.noneSelected': {
    ms: 'Tiada jadual dipilih. Gunakan butang pada senarai, atau "Sembunyikan semula semua".',
    en: 'No schedule selected. Use the button on the list, or "Hide all again".'
  },
  'hisfix.scheduleVisibility.nameRequired': { ms: 'Sila masukkan nama jadual.', en: 'Please enter the schedule name.' },
  'hisfix.scheduleVisibility.confirmNone': {
    ms: 'Pilih jadual pada senarai untuk dipaparkan/disembunyikan, atau tekan "Sembunyikan semula semua".',
    en: 'Choose a schedule on the list to show/hide, or press "Hide all again".'
  },
  'hisfix.scheduleVisibility.confirmShow': { ms: 'Paparkan jadual {name} ({code}).', en: 'Show schedule {name} ({code}).' },
  'hisfix.scheduleVisibility.confirmHide': { ms: 'Sembunyikan jadual {name} ({code}).', en: 'Hide schedule {name} ({code}).' },
  'hisfix.scheduleVisibility.selectFirst': { ms: 'Pilih jadual pada senarai dahulu.', en: 'Choose a schedule on the list first.' },
  'hisfix.scheduleVisibility.dryRunShow': {
    ms: 'DRY RUN: jadual {code} akan dipaparkan (tidak disimpan).',
    en: 'DRY RUN: schedule {code} would be shown (not saved).'
  },
  'hisfix.scheduleVisibility.dryRunHide': {
    ms: 'DRY RUN: jadual {code} akan disembunyikan (tidak disimpan).',
    en: 'DRY RUN: schedule {code} would be hidden (not saved).'
  },
  'hisfix.scheduleVisibility.successShow': { ms: 'Jadual {code} berjaya dipaparkan.', en: 'Schedule {code} shown successfully.' },
  'hisfix.scheduleVisibility.successHide': { ms: 'Jadual {code} berjaya disembunyikan.', en: 'Schedule {code} hidden successfully.' },
  'hisfix.scheduleVisibility.rehideConfirm': {
    ms: 'Sembunyikan semula {n} jadual yang dibuka hari ini?',
    en: 'Hide again the {n} schedule(s) opened today?'
  },
  'hisfix.scheduleVisibility.rehideDryRun': {
    ms: 'DRY RUN: {n} jadual akan disembunyikan semula (tidak disimpan).',
    en: 'DRY RUN: {n} schedule(s) would be hidden again (not saved).'
  },
  'hisfix.scheduleVisibility.rehideSuccess': {
    ms: '{n} jadual berjaya disembunyikan semula.',
    en: '{n} schedule(s) hidden again successfully.'
  },
  'hisfix.scheduleVisibility.rehideFailed': { ms: 'Sembunyi semula gagal.', en: 'Re-hiding failed.' },

  // Patient in Many Wards
  'hisfix.multiWard.title': { ms: 'Pesakit di Banyak Wad', en: 'Patient in Many Wards' },
  'hisfix.multiWard.description': {
    ms: 'Pesakit dipaparkan di beberapa wad serentak kerana flag admission_active / admission_confirmed atau transfer_confirmed tertinggal selepas pemindahan. Cari MRN, tandakan "Betulkan" hanya pada baris yang salah dan pilih nilai 0/1 yang betul; baris lain tidak disentuh.',
    en: 'The patient appears in several wards at once because the admission_active / admission_confirmed or transfer_confirmed flag was left behind after a transfer. Search by MRN, tick "Fix" only on the wrong rows and choose the correct 0/1 value; other rows are not touched.'
  },
  'hisfix.multiWard.empty': {
    ms: 'Tiada encounter dalam-pesakit dijumpai untuk MRN ini.',
    en: 'No inpatient encounters found for this MRN.'
  },
  'hisfix.multiWard.encounterSubtitle': { ms: 'MRN {mrn} · daftar {date}', en: 'MRN {mrn} · registered {date}' },
  'hisfix.multiWard.warningBefore': {
    ms: 'Penginapan sebenar yang terdahulu (wad lama yang pesakit memang pernah duduk) dan pemindahan yang sudah disahkan biasanya',
    en: 'Genuine earlier stays (old wards the patient really stayed in) and transfers that are already confirmed are usually'
  },
  'hisfix.multiWard.warningStrong': { ms: 'dibiarkan', en: 'left as they are' },
  'hisfix.multiWard.warningAfter': {
    ms: '. Betulkan hanya baris yang menyebabkan pesakit muncul di wad yang salah. Tiada butang "kosongkan semua wad lain" — setiap baris mesti dipilih sendiri.',
    en: '. Fix only the rows that make the patient appear in the wrong ward. There is no "clear all other wards" button — each row must be chosen individually.'
  },
  'hisfix.multiWard.patientLabel': { ms: 'Pesakit (MRN)', en: 'Patient (MRN)' },
  'hisfix.multiWard.encounterLabel': { ms: 'Encounter dalam-pesakit (terkini dahulu)', en: 'Inpatient encounter (latest first)' },
  'hisfix.multiWard.dischargeShort': { ms: 'discaj', en: 'discharge' },
  'hisfix.multiWard.admissionsTitle': { ms: 'Kemasukan (enc_admissions)', en: 'Admissions (enc_admissions)' },
  'hisfix.multiWard.transfersTitle': { ms: 'Pemindahan (enc_transfers)', en: 'Transfers (enc_transfers)' },
  'hisfix.multiWard.recordCount': { ms: '{n} rekod', en: '{n} record(s)' },
  'hisfix.multiWard.noAdmissions': { ms: 'Tiada admission bagi encounter ini.', en: 'No admissions for this encounter.' },
  'hisfix.multiWard.noTransfers': { ms: 'Tiada pemindahan bagi encounter ini.', en: 'No transfers for this encounter.' },
  'hisfix.multiWard.colFix': { ms: 'Betulkan', en: 'Fix' },
  'hisfix.multiWard.colBed': { ms: 'Katil', en: 'Bed' },
  'hisfix.multiWard.colArrival': { ms: 'Tiba', en: 'Arrived' },
  'hisfix.multiWard.colDepart': { ms: 'Keluar', en: 'Left' },
  'hisfix.multiWard.colActive': { ms: 'Aktif', en: 'Active' },
  'hisfix.multiWard.colConfirmed': { ms: 'Disahkan', en: 'Confirmed' },
  'hisfix.multiWard.colFromTo': { ms: 'Dari → Ke', en: 'From → To' },
  'hisfix.multiWard.fixAdmissionAria': { ms: 'Betulkan admission {id}', en: 'Fix admission {id}' },
  'hisfix.multiWard.fixTransferAria': { ms: 'Betulkan transfer {id}', en: 'Fix transfer {id}' },
  'hisfix.multiWard.changesLabel': { ms: 'Perubahan ({n} baris)', en: 'Changes ({n} row(s))' },
  'hisfix.multiWard.confirm': {
    ms: 'Ubah {n} baris pada encounter {id} (MRN {mrn}):',
    en: 'Change {n} row(s) on encounter {id} (MRN {mrn}):'
  },
  'hisfix.multiWard.dryRunDone': { ms: 'DRY RUN: {n} baris disemak (tidak disimpan).', en: 'DRY RUN: {n} row(s) checked (not saved).' },
  'hisfix.multiWard.success': { ms: '{n} baris berjaya dikemas kini.', en: '{n} row(s) updated successfully.' }
};
