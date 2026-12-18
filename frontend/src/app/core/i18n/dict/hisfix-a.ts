import { Dictionary } from '../i18n.types';

export const HISFIX_A_DICT: Dictionary = {
  // Shared shell (his-fix-shell.component) and text common to every fix screen.
  'hisfix.shell.group': { ms: 'Pembetulan HIS', en: 'HIS Fixes' },
  'hisfix.shell.breadcrumb': { ms: 'Laluan navigasi', en: 'Breadcrumb' },
  'hisfix.shell.dryRunBadge': { ms: 'DRY RUN — tiada perubahan disimpan', en: 'DRY RUN — no changes saved' },
  'hisfix.shell.step1': { ms: 'Cari Rekod Pesakit', en: 'Search Patient Record' },
  'hisfix.shell.step3': { ms: 'Sahkan Pembetulan', en: 'Confirm Fix' },
  'hisfix.shell.step4': { ms: 'Audit Trail', en: 'Audit Trail' },
  'hisfix.shell.ticketPlaceholder': { ms: 'cth. no. Borang Aduan / tiket helpdesk', en: 'e.g. complaint form no. / helpdesk ticket' },
  'hisfix.shell.ticketHint': { ms: 'Wajib diisi bagi setiap pembetulan.', en: 'Required for every fix.' },
  'hisfix.shell.reasonLabel': { ms: 'Penerangan / Sebab', en: 'Description / Reason' },
  'hisfix.shell.reasonMax': { ms: 'Maks. 500 aksara', en: 'Max. 500 characters' },
  'hisfix.shell.reasonPlaceholder': {
    ms: 'cth. Pesakit sudah dipindahkan, rekod pemindahan tergantung',
    en: 'e.g. Patient already transferred, transfer record stuck'
  },
  'hisfix.shell.auditNote': { ms: 'Setiap perubahan direkod dalam audit trail.', en: 'Every change is recorded in the audit trail.' },
  'hisfix.shell.saveChanges': { ms: 'Simpan Perubahan', en: 'Save Changes' },
  'hisfix.shell.auditSubtitleDefault': { ms: 'Sejarah pembetulan untuk pesakit ini', en: 'Fix history for this patient' },
  'hisfix.shell.beforeAfter': { ms: '(sebelum → selepas).', en: '(before → after).' },
  'hisfix.shell.recordCount': { ms: '{n} rekod', en: '{n} record(s)' },
  'hisfix.shell.by': { ms: 'Oleh', en: 'By' },
  'hisfix.shell.record': { ms: 'Rekod', en: 'Record' },
  'hisfix.shell.change': { ms: 'Perubahan', en: 'Change' },
  'hisfix.shell.enterTicketNo': { ms: 'Sila masukkan No. Tiket.', en: 'Please enter the Ticket No.' },
  'hisfix.shell.confirmDefault': { ms: 'Teruskan perubahan ini?', en: 'Proceed with this change?' },
  'hisfix.shell.patientMrn': { ms: 'MRN Pesakit', en: 'Patient MRN' },
  'hisfix.shell.mrnPlaceholder': { ms: 'cth. 321155', en: 'e.g. 321155' },
  'hisfix.shell.searchRecords': { ms: 'Cari Rekod', en: 'Search Records' },
  'hisfix.shell.recordsFound': { ms: '{n} rekod dijumpai', en: '{n} record(s) found' },
  'hisfix.shell.name': { ms: 'Nama', en: 'Name' },
  'hisfix.shell.select': { ms: 'Pilih', en: 'Select' },
  'hisfix.shell.selected': { ms: 'Dipilih', en: 'Selected' },
  'hisfix.shell.empty': { ms: '(kosong)', en: '(empty)' },
  'hisfix.shell.enterMrn': { ms: 'Sila masukkan MRN pesakit.', en: 'Please enter the patient MRN.' },
  'hisfix.shell.searchFailed': { ms: 'Carian gagal.', en: 'Search failed.' },
  'hisfix.shell.fixFailed': { ms: 'Pembetulan gagal.', en: 'Fix failed.' },

  // Complete Transfer (Out Waiting)
  'hisfix.completeTransfer.title': { ms: 'Lengkapkan Pindahan (Out Waiting)', en: 'Complete Transfer (Out Waiting)' },
  'hisfix.completeTransfer.description': {
    ms: 'Pesakit sudah dipindahkan tetapi masih tersangkut dalam senarai Out Waiting kerana transfer_confirmed = 0. Cari MRN, pilih pemindahan, kemudian tetapkan transfer_confirmed = 1.',
    en: 'The patient has been transferred but is still stuck in the Out Waiting list because transfer_confirmed = 0. Search the MRN, select the transfer, then set transfer_confirmed = 1.'
  },
  'hisfix.completeTransfer.step2': { ms: 'Pemindahan Belum Disahkan', en: 'Unconfirmed Transfers' },
  'hisfix.completeTransfer.empty': { ms: 'Tiada pemindahan tergantung dijumpai untuk MRN ini.', en: 'No pending transfers found for this MRN.' },
  'hisfix.completeTransfer.fromWard': { ms: 'Dari Wad', en: 'From Ward' },
  'hisfix.completeTransfer.toWard': { ms: 'Ke Wad', en: 'To Ward' },
  'hisfix.completeTransfer.transferTime': { ms: 'Masa Pindah', en: 'Transfer Time' },
  'hisfix.completeTransfer.destAdmission': {
    ms: 'Admission Destinasi (active / confirmed)',
    en: 'Destination Admission (active / confirmed)'
  },
  'hisfix.completeTransfer.confirm': {
    ms: 'Sahkan pemindahan {mrn}: {from} -> {to} (transfer {id}).\ntransfer_confirmed: {old} -> 1',
    en: 'Confirm transfer {mrn}: {from} -> {to} (transfer {id}).\ntransfer_confirmed: {old} -> 1'
  },
  'hisfix.completeTransfer.dryRunResult': {
    ms: 'DRY RUN: transfer_confirmed {old} -> {value} (tidak disimpan).',
    en: 'DRY RUN: transfer_confirmed {old} -> {value} (not saved).'
  },
  'hisfix.completeTransfer.success': { ms: 'Pemindahan berjaya disahkan.', en: 'Transfer confirmed successfully.' },

  // Unlock Document
  'hisfix.unlockDocument.title': { ms: 'Buka Kunci Dokumen', en: 'Unlock Document' },
  'hisfix.unlockDocument.description': {
    ms: "Dokumen klinikal tersangkut sebagai 'sedang dibuka' (access_flag = 1) dan tidak boleh disunting. Cari MRN, tandakan dokumen, kemudian tetapkan access_flag = 0 (90 hari terkini sahaja).",
    en: "Clinical documents stuck as 'currently open' (access_flag = 1) cannot be edited. Search the MRN, tick the documents, then set access_flag = 0 (last 90 days only)."
  },
  'hisfix.unlockDocument.step2': { ms: 'Dokumen Terkunci', en: 'Locked Documents' },
  'hisfix.unlockDocument.empty': {
    ms: 'Tiada dokumen terkunci dijumpai untuk MRN ini (90 hari terkini).',
    en: 'No locked documents found for this MRN (last 90 days).'
  },
  'hisfix.unlockDocument.selectAll': { ms: 'Pilih semua', en: 'Select all' },
  'hisfix.unlockDocument.selectAccess': { ms: 'Pilih akses {id}', en: 'Select access {id}' },
  'hisfix.unlockDocument.note': { ms: 'Nota', en: 'Note' },
  'hisfix.unlockDocument.created': { ms: 'Dicipta', en: 'Created' },
  'hisfix.unlockDocument.openedBy': { ms: 'Dibuka Oleh', en: 'Opened By' },
  'hisfix.unlockDocument.openedAt': { ms: 'Masa Buka', en: 'Opened At' },
  'hisfix.unlockDocument.summary': {
    ms: 'document_detail_access ({n} rekod): access_flag 1 → 0',
    en: 'document_detail_access ({n} record(s)): access_flag 1 → 0'
  },
  'hisfix.unlockDocument.capped': {
    ms: '{n} rekod terkini dipaparkan; buka kunci, kemudian cari semula untuk baki',
    en: 'Latest {n} records shown; unlock them, then search again for the rest',
  },
  'hisfix.unlockDocument.maxDocs': { ms: 'Maksimum {max} dokumen sekali gus.', en: 'Maximum {max} documents at a time.' },
  'hisfix.unlockDocument.confirm': {
    ms: 'Buka kunci {n} dokumen untuk MRN {mrn}.\naccess_flag: 1 -> 0',
    en: 'Unlock {n} document(s) for MRN {mrn}.\naccess_flag: 1 -> 0'
  },
  'hisfix.unlockDocument.dryRunResult': {
    ms: 'DRY RUN: {n} dokumen akan dibuka kunci (access_flag 1 -> 0, tidak disimpan).',
    en: 'DRY RUN: {n} document(s) would be unlocked (access_flag 1 -> 0, not saved).'
  },
  'hisfix.unlockDocument.success': { ms: '{n} dokumen berjaya dibuka kunci.', en: '{n} document(s) unlocked successfully.' },

  // Update Birth Time
  'hisfix.birthTime.title': { ms: 'Kemas Kini Masa Lahir', en: 'Update Birth Time' },
  'hisfix.birthTime.description': {
    ms: 'Masa lahir pesakit salah atau kosong dalam rekod persons. Cari MRN, pilih pesakit, kemudian masukkan masa lahir yang betul (HH:mm).',
    en: "The patient's birth time is wrong or empty in the persons record. Search the MRN, select the patient, then enter the correct birth time (HH:mm)."
  },
  'hisfix.birthTime.empty': { ms: 'Tiada pesakit dijumpai untuk MRN ini.', en: 'No patient found for this MRN.' },
  'hisfix.birthTime.birthDate': { ms: 'Tarikh Lahir', en: 'Date of Birth' },
  'hisfix.birthTime.currentBirthTime': { ms: 'Masa Lahir Semasa', en: 'Current Birth Time' },
  'hisfix.birthTime.birthDateCurrentTime': { ms: 'Tarikh Lahir / Masa Semasa', en: 'Date of Birth / Current Time' },
  'hisfix.birthTime.newBirthTime': { ms: 'Masa Lahir Baharu', en: 'New Birth Time' },
  'hisfix.birthTime.confirm': {
    ms: 'Ubah masa lahir {mrn} (person {personId}).\nperson_birthtime: {old} -> {value}',
    en: 'Change birth time for {mrn} (person {personId}).\nperson_birthtime: {old} -> {value}'
  },
  'hisfix.birthTime.dryRunResult': {
    ms: 'DRY RUN: person_birthtime {old} -> {value} (tidak disimpan).',
    en: 'DRY RUN: person_birthtime {old} -> {value} (not saved).'
  },
  'hisfix.birthTime.success': { ms: 'Masa lahir berjaya dikemas kini.', en: 'Birth time updated successfully.' },

  // Document Status (Mark as Error)
  'hisfix.documentStatus.title': { ms: 'Status Dokumen (Tanda Ralat)', en: 'Document Status (Mark as Error)' },
  'hisfix.documentStatus.description': {
    ms: "Nota klinikal perlu ditanda 'Mark As Error' (atau dikembalikan ke 'Submitted'). Cari MRN, pilih dokumen, kemudian tukar status_code antara 01 dan 107 (90 hari terkini sahaja).",
    en: "A clinical note needs to be marked 'Mark As Error' (or reverted to 'Submitted'). Search the MRN, select the document, then switch status_code between 01 and 107 (last 90 days only)."
  },
  'hisfix.documentStatus.step2': { ms: 'Dokumen', en: 'Documents' },
  'hisfix.documentStatus.empty': {
    ms: 'Tiada dokumen (Submitted / Mark As Error) dijumpai untuk MRN ini (90 hari terkini).',
    en: 'No documents (Submitted / Mark As Error) found for this MRN (last 90 days).'
  },
  'hisfix.documentStatus.note': { ms: 'Nota', en: 'Note' },
  'hisfix.documentStatus.createdBy': { ms: 'Dicipta Oleh', en: 'Created By' },
  'hisfix.documentStatus.selectDoc': { ms: 'Pilih dokumen {id}', en: 'Select document {id}' },
  'hisfix.documentStatus.actionMarkError': { ms: 'Tandakan Mark as Error', en: 'Mark as Error' },
  'hisfix.documentStatus.actionRevert': { ms: 'Kembalikan ke Submitted', en: 'Revert to Submitted' },
  'hisfix.documentStatus.confirm': {
    ms: '{action} untuk dokumen {id} (MRN {mrn}).\nstatus_code: {old} -> {value}',
    en: '{action} for document {id} (MRN {mrn}).\nstatus_code: {old} -> {value}'
  },
  'hisfix.documentStatus.dryRunResult': {
    ms: 'DRY RUN: status_code {old} -> {value} (tidak disimpan).',
    en: 'DRY RUN: status_code {old} -> {value} (not saved).'
  },
  'hisfix.documentStatus.success': { ms: 'Status dokumen berjaya dikemas kini.', en: 'Document status updated successfully.' }
};
