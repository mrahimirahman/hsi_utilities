import { Dictionary } from '../i18n.types';

export const AUTH_DICT: Dictionary = {
  'auth.ministry': { ms: 'Kementerian Kesihatan Malaysia', en: 'Ministry of Health Malaysia' },
  'auth.itUnit': { ms: 'Unit Teknologi Maklumat', en: 'Information Technology Unit' },
  'auth.workspace': { ms: 'Ruang Kerja Utiliti HIS@KKM', en: 'HIS@KKM Utilities Workspace' },
  'auth.portalTitle': { ms: 'Portal Utiliti & Pelaporan HIS@KKM', en: 'HIS@KKM Utilities & Reporting Portal' },
  'auth.portalIntro': {
    ms: 'Laporan HSI, kemas kini tarikh discaj dan kematian pesakit, serta jejak audit untuk setiap perubahan rekod.',
    en: 'HSI reports, patient discharge and death date updates, and an audit trail for every record change.'
  },
  'auth.feature.reports': { ms: 'Laporan HSI', en: 'HSI Reports' },
  'auth.feature.reportsDesc': { ms: 'PD103 Bancian Harian Wad dan Data Diagnosis DAMA Bulanan', en: 'PD103 Daily Ward Census and Monthly DAMA Diagnosis Data' },
  'auth.feature.discharge': { ms: 'Kemas Kini Masa Discaj & Tarikh Kematian', en: 'Update Discharge Time & Death Date' },
  'auth.feature.dischargeDesc': { ms: 'Pembetulan rekod discaj terus pada pangkalan data HIS', en: 'Correct discharge records directly in the HIS database' },
  'auth.feature.audit': { ms: 'Log Audit', en: 'Audit Log' },
  'auth.feature.auditDesc': { ms: 'Setiap suntingan direkodkan dengan nilai asal dan baharu', en: 'Every edit is recorded with its original and new values' },
  'auth.notice': {
    ms: 'Sistem ini untuk kegunaan kakitangan yang diberi kuasa sahaja. Semua perubahan rekod direkodkan dalam audit log.',
    en: 'This system is for authorised staff only. All record changes are logged in the audit log.'
  },
  'auth.formTitle': { ms: 'Log Masuk Pengguna', en: 'User Login' },
  'auth.formIntro': { ms: 'Masukkan User ID dan kata laluan anda untuk meneruskan.', en: 'Enter your User ID and password to continue.' },
  'auth.userId': { ms: 'User ID', en: 'User ID' },
  'auth.userIdPlaceholder': { ms: 'Masukkan user ID', en: 'Enter user id' },
  'auth.userIdRequired': { ms: 'User ID diperlukan.', en: 'User ID is required.' },
  'auth.password': { ms: 'Kata Laluan', en: 'Password' },
  'auth.passwordPlaceholder': { ms: 'Masukkan kata laluan', en: 'Enter password' },
  'auth.passwordRequired': { ms: 'Kata laluan diperlukan.', en: 'Password is required.' },
  'auth.showPassword': { ms: 'Papar kata laluan', en: 'Show password' },
  'auth.hidePassword': { ms: 'Sembunyi kata laluan', en: 'Hide password' },
  'auth.login': { ms: 'Log Masuk', en: 'Log In' },
  'auth.signingIn': { ms: 'Sedang log masuk...', en: 'Signing in...' },
  'auth.loginFailed': { ms: 'Log masuk gagal. Sila cuba lagi.', en: 'Login failed. Please try again.' },
  'auth.defaultAccess': { ms: 'Akses lalai:', en: 'Default access:' },
  'auth.withAi': { ms: 'Dengan Pembantu AI', en: 'With AI Assistant' },
  'auth.copyright': { ms: 'Hak Cipta Terpelihara', en: 'All Rights Reserved' }
};
