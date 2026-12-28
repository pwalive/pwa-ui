/* Every word the parts say, in English. Other languages: src/lang. Your own words: addTexts('en', { ... }). */

export const en = {
  close: 'Close',
  not_now: 'Not Now',
  got_it: 'Got It',
  // install
  install_title: 'Install {name}',
  install_text: 'Opens from your home screen, starts fast and has its own window.',
  install_button: 'Install App',
  install_how: 'Show Me How',
  install_free: 'Free, no app store needed',
  installed: 'Installed',
  install_open: 'Open the App',
  step_ios_share: 'Tap the Share button. If you do not see it, tap ⋯ first.',
  step_ios_other: 'Tap the Share button in the address bar',
  step_ios_add: 'Scroll down and choose “Add to Home Screen”',
  step_ios_confirm: 'Tap “Add”. The app is on your home screen.',
  step_mac_file: 'Open the “File” menu',
  step_mac_dock: 'Choose “Add to Dock”',
  step_mac_confirm: 'Click “Add”. The app is in your Dock.',
  step_android_menu: 'Open the browser menu',
  step_android_add: 'Choose “Add to Home screen”',
  step_android_confirm: 'Confirm. The app is on your home screen.',
  step_firefox_bar: 'Click the web app button in the address bar',
  step_firefox_confirm: 'Confirm. The app gets its own window.',
  open_title: 'Open This Page in Your Browser',
  open_text: '{app} opened this page in its own small browser, where apps cannot be installed.',
  open_text_any: 'Another app opened this page in its own small browser, where apps cannot be installed.',
  open_step_menu: 'Open the menu at the top',
  open_step_browser: 'Choose “Open in browser”',
  open_copy: 'Copy Link',
  copied: 'Link copied',
  copy_failed: 'The link could not be copied',
  // update
  update_title: 'New Version Available',
  update_text: 'Restart the app to use it.',
  update_button: 'Restart',
  update_notes: 'What is new',
  update_working: 'Updating…',
  update_reload_title: 'The App Was Updated',
  update_reload_text: 'Reload this window when you are ready.',
  update_reload: 'Reload',
  // network
  offline: 'You are offline',
  offline_since: 'You are offline. Last updated {time}.',
  online: 'Back online',
  retry: 'Try Again',
  // notifications
  push_title: 'Turn On Notifications?',
  push_text: 'We write only when something matters to you. You can turn it off at any time.',
  push_button: 'Turn On',
  push_working: 'One moment…',
  push_on_title: 'Notifications Are On',
  push_on_text: 'You get them on this device.',
  push_off: 'Turn Off',
  push_blocked_title: 'Notifications Are Blocked',
  push_blocked_text: 'Allow them in the settings of your browser or device, then come back.',
  push_install_title: 'Install the App First',
  push_install_text: 'On iPhone and iPad, notifications work in the installed app.',
  push_failed: 'That did not work. Please try again.',
  push_topics: 'What should we tell you about?',
  // share
  share: 'Share',
  // sync
  sync_saved: 'All changes saved',
  sync_saving: 'Saving…',
  sync_waiting_one: '1 change waiting',
  sync_waiting: '{n} changes waiting',
  sync_failed: 'Not saved',
  // storage
  storage_title: 'Storage on This Device',
  storage_used: '{used} of {quota} used',
  storage_safe: 'Protected: the browser keeps it',
  storage_unsafe: 'The browser may clear it when space runs out',
  storage_protect: 'Protect',
  // screen, theme, app bar, refresh
  awake: 'Keep Screen On',
  awake_unsupported: 'This browser cannot keep the screen on',
  theme: 'Appearance',
  theme_system: 'System',
  theme_light: 'Light',
  theme_dark: 'Dark',
  back: 'Back',
  menu: 'Menu',
  refresh_working: 'Refreshing…',
  refresh_done: 'Up to date',
  // phone link, drafts, rows
  phone_title: 'Continue on Your Phone',
  phone_text: 'Point the camera of your phone at this code. The page opens there, and you can install it.',
  phone_code: 'QR code for {address}',
  draft_back: 'Your draft is back. Last change: {time}.',
  draft_again: 'Start Over',
  draft_removed: 'Draft removed.',
  undo: 'Undo',
  actions: 'Actions',
  // news and settings
  news_title: 'What’s New',
  news_text: 'The app was updated to version {version}.',
  news_button: 'Show Me',
  version: 'Version {version}',
  version_newest: 'You have the newest version.',
  update_check: 'Check for Updates',
  checking: 'Checking…',
  push_name: 'Notifications',
  share_app: 'Share This App',
  // store badge
  store_small: 'Find it on the',
  store_big: 'PWA Store',
};

export type TextKey = keyof typeof en;
export type Texts = Partial<Record<TextKey, string>>;

const all: Record<string, Texts> = { en };
const listeners = new Set<() => void>();
export const onTexts = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

/** Adds a language, or changes single words of one. */
export function addTexts(language: string, texts: Texts) {
  const key = language.toLowerCase();
  all[key] = { ...all[key], ...texts };
  listeners.forEach((listener) => listener());
}

/** Text in a language such as 'pt-BR': tries 'pt-br', then 'pt', then English. */
export function text(language: string, key: TextKey, values: Record<string, string | number> = {}): string {
  const full = language.toLowerCase();
  const found = all[full]?.[key] ?? all[full.split('-')[0]!]?.[key] ?? en[key];
  return found.replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));
}
export const languages = () => Object.keys(all);
