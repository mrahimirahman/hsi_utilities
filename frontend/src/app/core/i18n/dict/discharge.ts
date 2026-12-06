import { Dictionary } from '../i18n.types';

// Update Discharge Time / Update Death Date (one component, mode DISCHARGE / DEATH).
export const DISCHARGE_DICT: Dictionary = {
  'discharge.breadcrumb': { ms: 'Laluan navigasi', en: 'Breadcrumb' },
  'discharge.titleDischarge': { ms: 'Kemas Kini Masa Discaj', en: 'Update Discharge Time' },
  'discharge.titleDeath': { ms: 'Kemas Kini Tarikh Kematian', en: 'Update Death Date' },
  'discharge.subtitleDischarge': {
    ms: 'Pembetulan tarikh discaj pesakit (Borang Aduan HIS@KKM). Cari pesakit melalui MRN, pilih encounter, kemudian kemas kini tarikh discaj. Setiap perubahan direkod dalam audit trail.',
    en: 'Correction of patient discharge dates (HIS@KKM Complaint Form). Search for the patient by MRN, select the encounter, then update the discharge date. Every change is recorded in the audit trail.'
  },
  'discharge.subtitleDeath': {
    ms: 'Pembetulan tarikh & masa kematian pesakit (rekod dengan death_date). Cari pesakit melalui MRN, pilih encounter, kemudian kemas kini tarikh kematian dan tarikh discaj. Setiap perubahan direkod dalam audit trail.',
    en: 'Correction of patient date & time of death (records with death_date). Search for the patient by MRN, select the encounter, then update the death date and discharge date. Every change is recorded in the audit trail.'
  },

  // Step 1: search
  'discharge.step1Title': { ms: 'Cari Rekod Pesakit', en: 'Search Patient Record' },
  'discharge.step1Subtitle': { ms: 'Cari pesakit melalui MRN.', en: 'Search for the patient by MRN.' },
  'discharge.mrnLabel': { ms: 'MRN Pesakit', en: 'Patient MRN' },
  'discharge.mrnPlaceholder': { ms: 'cth. 321155', en: 'e.g. 321155' },
  'discharge.searchRecord': { ms: 'Cari Rekod', en: 'Search Records' },

  // Step 2: encounter list
  'discharge.step2Title': { ms: 'Rekod Admission (IN)', en: 'Admission Records (IN)' },
  'discharge.step2TitleDeath': { ms: 'Rekod Admission (IN) - Ada Tarikh Kematian', en: 'Admission Records (IN) - With Death Date' },
  'discharge.step2Subtitle': { ms: 'Pilih rekod yang hendak dibetulkan.', en: 'Select the record to correct.' },
  'discharge.recordsFound': { ms: '{n} rekod dijumpai', en: '{n} records found' },
  'discharge.emptyDischarge': { ms: 'Tiada rekod admission dijumpai untuk MRN ini.', en: 'No admission records found for this MRN.' },
  'discharge.emptyDeath': { ms: 'Tiada rekod dengan tarikh kematian dijumpai untuk MRN ini.', en: 'No records with a death date found for this MRN.' },
  'discharge.colName': { ms: 'Nama', en: 'Name' },
  'discharge.colNewIc': { ms: 'IC Baru', en: 'New IC' },
  'discharge.colEncounterId': { ms: 'ID Encounter', en: 'Encounter ID' },
  'discharge.colEncounterDate': { ms: 'Tarikh Encounter', en: 'Encounter Date' },
  'discharge.dischargeWard': { ms: 'Wad Discaj', en: 'Discharge Ward' },
  'discharge.deathDate': { ms: 'Tarikh Kematian', en: 'Death Date' },
  'discharge.colDischargeEncounters': { ms: 'Discaj (encounters)', en: 'Discharge (encounters)' },
  'discharge.colDischargeEncDischarges': { ms: 'Discaj (enc_discharges)', en: 'Discharge (enc_discharges)' },
  'discharge.preDischargeDate': { ms: 'Tarikh Pra-Discaj', en: 'Pre Discharge Date' },
  'discharge.preDischargeTime': { ms: 'Masa Pra-Discaj', en: 'Pre Discharge Time' },
  'discharge.selected': { ms: 'Dipilih', en: 'Selected' },
  'discharge.select': { ms: 'Pilih', en: 'Select' },

  // Step 3: edit form
  'discharge.step3TitleDischarge': { ms: 'Kemas Kini Tarikh Discaj', en: 'Update Discharge Date' },
  'discharge.encounterBadge': { ms: 'Encounter {id}', en: 'Encounter {id}' },
  'discharge.admission': { ms: 'Kemasukan', en: 'Admission' },
  'discharge.deathDateTime': { ms: 'Tarikh & Masa Kematian', en: 'Death Date & Time' },
  'discharge.dischargeDateTime': { ms: 'Tarikh & Masa Discaj', en: 'Discharge Date & Time' },
  'discharge.current': { ms: 'Semasa:', en: 'Current:' },
  'discharge.ticketPlaceholder': { ms: 'cth. no. Borang Aduan / tiket helpdesk', en: 'e.g. Complaint Form no. / helpdesk ticket' },
  'discharge.ticketHint': { ms: 'Wajib diisi bagi setiap kemas kini.', en: 'Required for every update.' },
  'discharge.reasonLabel': { ms: 'Penerangan / Sebab', en: 'Description / Reason' },
  'discharge.reasonMax': { ms: 'Maks. 500 aksara', en: 'Max. 500 characters' },
  'discharge.reasonPlaceholder': {
    ms: 'cth. Salah tarikh discaj, tarikh betul 20/11/26 (Borang Aduan Wad Dahlia)',
    en: 'e.g. Wrong discharge date, correct date 20/11/26 (Wad Dahlia Complaint Form)'
  },
  'discharge.auditNote': { ms: 'Setiap perubahan direkod dalam audit trail.', en: 'Every change is recorded in the audit trail.' },
  'discharge.saveChanges': { ms: 'Simpan Perubahan', en: 'Save Changes' },

  // Step 4: audit trail
  'discharge.auditTitle': { ms: 'Jejak Audit', en: 'Audit Trail' },
  'discharge.auditSubtitle': { ms: 'Sejarah perubahan untuk encounter ini (sebelum → selepas).', en: 'Change history for this encounter (before → after).' },
  'discharge.auditCount': { ms: '{n} rekod', en: '{n} records' },
  'discharge.auditEmpty': { ms: 'Tiada perubahan direkodkan.', en: 'No changes recorded.' },
  'discharge.colEditedAt': { ms: 'Tarikh Kemas Kini', en: 'Updated At' },
  'discharge.colEditedBy': { ms: 'Oleh', en: 'By' },

  // Messages set in TS
  'discharge.mrnRequired': { ms: 'Sila masukkan MRN pesakit.', en: 'Please enter the patient MRN.' },
  'discharge.searchFailed': { ms: 'Tidak dapat mencari encounter pesakit.', en: 'Unable to search patient encounters.' },
  'discharge.ticketRequired': { ms: 'Sila masukkan No. Tiket.', en: 'Please enter the Ticket No.' },
  'discharge.datesRequired': {
    ms: 'Sila lengkapkan Tarikh & Masa Discaj, Tarikh Pra-Discaj dan Masa Pra-Discaj.',
    en: 'Please complete Discharge Date & Time, Pre Discharge Date and Pre Discharge Time.'
  },
  'discharge.deathDateRequired': { ms: 'Sila lengkapkan Tarikh & Masa Kematian.', en: 'Please complete Death Date & Time.' },
  'discharge.confirmDischarge': {
    ms: 'Kemas Kini tarikh discaj untuk {mrn} (encounter {encounterId}), No. Tiket {ticketNo}?',
    en: 'Update the discharge date for {mrn} (encounter {encounterId}), Ticket No {ticketNo}?'
  },
  'discharge.confirmDeath': {
    ms: 'Kemas Kini tarikh kematian untuk {mrn} (encounter {encounterId}), No. Tiket {ticketNo}?',
    en: 'Update the death date for {mrn} (encounter {encounterId}), Ticket No {ticketNo}?'
  },
  'discharge.savedDischarge': { ms: 'Tarikh discaj berjaya dikemas kini.', en: 'Discharge date updated successfully.' },
  'discharge.savedDeath': { ms: 'Tarikh kematian berjaya dikemas kini.', en: 'Death date updated successfully.' },
  'discharge.saveFailed': { ms: 'Tidak dapat mengemaskini tarikh discaj.', en: 'Unable to update discharge date.' }
};
