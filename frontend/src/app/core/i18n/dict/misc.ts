import { Dictionary } from '../i18n.types';

// Legacy dashboard, maintenance request queue and the AI Assistant chrome.
export const MISC_DICT: Dictionary = {
  // Dashboard (legacy maintenance dashboard)
  'dashboard.totalRequests': { ms: 'Jumlah Permohonan', en: 'Total Requests' },
  'dashboard.open': { ms: 'Dibuka', en: 'Open' },
  'dashboard.inProgress': { ms: 'Dalam Tindakan', en: 'In Progress' },
  'dashboard.completed': { ms: 'Selesai', en: 'Completed' },
  'dashboard.recentTitle': { ms: 'Permohonan Utiliti Terkini', en: 'Recent Utilities Requests' },
  'dashboard.recentSubtitle': {
    ms: 'Gambaran semasa untuk pasukan fasiliti, bioperubatan dan kejuruteraan.',
    en: 'Live snapshot for facilities, biomedical, and engineering teams.'
  },
  'dashboard.colTitle': { ms: 'Tajuk', en: 'Title' },
  'dashboard.colLocation': { ms: 'Lokasi', en: 'Location' },
  'dashboard.colPriority': { ms: 'Keutamaan', en: 'Priority' },
  'dashboard.colAssignedTeam': { ms: 'Pasukan Ditugaskan', en: 'Assigned Team' },

  // Maintenance request queue
  'maintenance.title': { ms: 'Barisan Permohonan Utiliti', en: 'Utilities Request Queue' },
  'maintenance.subtitle': {
    ms: 'Senarai operasi untuk saringan, pembaikan dan tugasan susulan hospital.',
    en: 'Operational list for hospital screening, repairs, and follow-up tasks.'
  },
  'maintenance.location': { ms: 'Lokasi', en: 'Location' },
  'maintenance.assigned': { ms: 'Ditugaskan', en: 'Assigned' },

  // AI Assistant (UI chrome only; chat replies come from the backend)
  'assistant.title': { ms: 'AI Assistant', en: 'AI Assistant' },
  'assistant.close': { ms: 'Tutup AI', en: 'Close AI' },
  'assistant.adminTag': { ms: 'Admin AI', en: 'Admin AI' },
  'assistant.subtitle': {
    ms: 'Bantuan read-only untuk report, menu, dan panduan sistem.',
    en: 'Read-only help for reports, menus and system guidance.'
  },
  'assistant.roleUser': { ms: 'Anda', en: 'You' },
  'assistant.roleAi': { ms: 'AI', en: 'AI' },
  'assistant.download': { ms: 'Muat Turun', en: 'Download' },
  'assistant.replying': { ms: 'AI sedang menjawab...', en: 'AI is replying...' },
  'assistant.placeholder': {
    ms: 'Tanya tentang report, menu, atau langkah deploy...',
    en: 'Ask about reports, menus or deployment steps...'
  },
  'assistant.sending': { ms: 'Menghantar...', en: 'Sending...' },
  'assistant.send': { ms: 'Hantar', en: 'Send' },
  'assistant.welcome': {
    ms: 'Saya AI Assistant untuk HSI Utilities. Saya boleh bantu terangkan menu, report sedia ada, dan langkah asas troubleshooting atau deploy.',
    en: 'I am the AI Assistant for HSI Utilities. I can help explain the menus, available reports, and basic troubleshooting or deployment steps.'
  },
  'assistant.noReply': { ms: 'Tiada jawapan diterima.', en: 'No reply received.' },
  'assistant.sessionExpired': { ms: 'Session anda mungkin telah tamat. Sila login semula.', en: 'Your session may have expired. Please log in again.' },
  'assistant.adminOnly': { ms: 'AI Assistant hanya dibenarkan untuk pengguna ADMIN.', en: 'AI Assistant is only available to ADMIN users.' },
  'assistant.unreachable': {
    ms: 'AI Assistant tidak dapat dihubungi sekarang. Cuba lagi sebentar.',
    en: 'AI Assistant cannot be reached right now. Please try again shortly.'
  }
};
