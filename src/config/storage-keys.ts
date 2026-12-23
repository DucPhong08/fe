export const STORAGE_KEYS = {
  prefs: 'base-fe-prefs',
  legacyTheme: 'base-fe-theme',
  autosavePref: 'base-fe-pref-autosave',
  syncUrlPref: 'base-fe-pref-sync-url',
  keepPrevPref: 'base-fe-pref-keep-prev',
  usersColumns: 'users-columns-v1',
} as const;

export const WINDOW_EVENTS = {
  prefsChange: 'base-fe-prefs-change',
  localStorage: 'base-fe-local-storage',
  sessionExpired: 'session-expired',
} as const;
