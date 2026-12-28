export type Language = "en" | "bn";

export const LANGUAGES = {
  EN: "en" as const,
  BN: "bn" as const,
} as const;

export const LANGUAGE_NAMES = {
  [LANGUAGES.EN]: "English",
  [LANGUAGES.BN]: "বাংলা",
} as const;

export const TRANSLATIONS = {
  [LANGUAGES.EN]: {
    account: "AbabilX account",
    accountHint: "Your shortcuts in every browser",
    signIn: "Sign in",
    signOut: "Sign out",
    signedIn: "Signed in. Your shortcuts are kept in your account.",
    signInFailed: "Sign-in did not work. Please try again.",
    shortcutsSaved: "Shortcuts are saved",
    shortcutsSyncing: "Saving…",
    shortcutsOffline: "Not saved yet, trying again later",
    shortcutsTooMany: "More than 200 shortcuts cannot be saved",
    general: "General",
    wallpaper: "Wallpaper",
    reset: "Reset",
    backup: "Backup",
    historyCleared: "History cleared",
    dailyWallpaper: "New wallpaper every day",
    wallpaperChoice: "Choose from",
    wallpaperAll: "All",
    wallpaperByTheme: "Light / dark theme",
    wallpaperByTime: "Day / night",
    upload: "Upload",
    color: "Color",
    left: "Left",
    right: "Right",
    timeFormat: "Time format",
    showSeconds: "Show seconds",
    // Settings Menu
    settings: "Settings",
    theme: "Theme",
    light: "Light",
    dark: "Dark",
    system: "System",
    language: "Language",
    autoOrderTabs: "Most used shortcuts first",
    showClock: "Show clock",
    showRightSidebar: "Notes at the right edge",
    autoFocusSearch: "Ready to type in new tabs",
    clockPosition: "Position",
    searchEngine: "Search engine",
    searchHistory: "Search History",
    history: "History",
    google: "Google",
    duckduckgo: "DuckDuckGo",
    bing: "Bing",
    brave: "Brave",
    deleteShortcut: "delete",
    center: "Center",
    exportProfile: "Export",
    importProfile: "Import",
    importProfileConfirmTitle: "Import this backup?",
    importProfileConfirmDescription:
      "This replaces your shortcuts and settings. Notes and wallpaper stay as they are.",
    profileImportInvalid: "This is not a LaunchTab backup file.",
    profileImportSuccess: "Backup imported.",

    // Clock
    clock: "Clock",

    // Notepad
    stickyNotes: "Sticky Notes",
    stickyNoteTitle: "Sticky Note Title",
    searchStickyNotes: "Search sticky notes...",
    noStickyNotesFound: "No sticky notes found",
    untitledStickyNote: "Untitled Sticky Note",
    noStickyContent: "No content...",
    savedStatus: "Saved",
    setReminder: "Set Reminder",
    clearReminder: "Clear Reminder",
    hours: "Hours",
    minutes: "Minutes",
    hoursShort: "h",
    minutesShort: "m",
    scheduled: "Scheduled",
    overdue: "Overdue",
    reminderMax24h: "Reminder must be between 1 minute and 24 hours.",
    reminderInvalidNumbers: "Please enter valid hours and minutes.",
    reminderSetFailed: "Failed to set reminder.",
    deleteStickyNoteTitle: "Delete Sticky Note?",
    deleteStickyNoteDescriptionPrefix: "Are you sure you want to delete",
    thisStickyNote: "this sticky note",
    stickyAlarmTitle: "Sticky Note Alarm",
    reminderDefaultMessage: "Your sticky note reminder is due now.",
    turnOffAlarm: "Turn Off Alarm",
    clear: "Clear",
    writeYourNotesHere: "Write your notes here...",

    // Projects
    cancel: "Cancel",
    thisActionCannotBeUndone: "This action cannot be undone.",

    // Todos
    high: "High",

    // Tabs
    keyboardShortcut: "Keyboard Shortcut",
    recordShortcut: "Record Shortcut",
    pressKeys: "Press any key combination...",
    shortcutInUse: "This shortcut is already in use",
    clearShortcut: "Clear Shortcut",
    openInNewWindow: "Open in new window",
    setShortcutDescription:
      "Set a keyboard shortcut for quick access to this tab.",
    shortcut: "Shortcut",
    resetEverything: "Reset everything",
    resetWarning:
      "This permanently deletes your shortcuts, notes, history and settings. It cannot be undone.",

    // Common
    save: "Save",
    edit: "Edit",
    search: "Search",
    back: "Back",
  },

  [LANGUAGES.BN]: {
    account: "AbabilX অ্যাকাউন্ট",
    accountHint: "আপনার শর্টকাট সব ব্রাউজারে",
    signIn: "সাইন ইন",
    signOut: "সাইন আউট",
    signedIn: "সাইন ইন হয়েছে। শর্টকাট এখন অ্যাকাউন্টে থাকবে।",
    signInFailed: "সাইন ইন হয়নি। আবার চেষ্টা করুন।",
    shortcutsSaved: "শর্টকাট সেভ আছে",
    shortcutsSyncing: "সেভ হচ্ছে…",
    shortcutsOffline: "এখনো সেভ হয়নি, পরে আবার চেষ্টা হবে",
    shortcutsTooMany: "২০০টার বেশি শর্টকাট সেভ করা যায় না",
    general: "সাধারণ",
    wallpaper: "ওয়ালপেপার",
    reset: "রিসেট",
    backup: "ব্যাকআপ",
    historyCleared: "হিস্টোরি মুছে ফেলা হয়েছে",
    dailyWallpaper: "প্রতিদিন নতুন ওয়ালপেপার",
    wallpaperChoice: "কোনগুলো থেকে",
    wallpaperAll: "সব",
    wallpaperByTheme: "থিম অনুযায়ী",
    wallpaperByTime: "দিন / রাত",
    upload: "আপলোড",
    color: "রং",
    left: "বামে",
    right: "ডানে",
    timeFormat: "সময়ের ধরন",
    showSeconds: "সেকেন্ড দেখান",
    // Settings Menu
    settings: "সেটিংস",
    theme: "থিম",
    light: "আলো",
    dark: "অন্ধকার",
    system: "সিস্টেম",
    language: "ভাষা",
    autoOrderTabs: "বেশি ব্যবহৃত শর্টকাট আগে",
    showClock: "ঘড়ি দেখান",
    showRightSidebar: "ডান পাশে নোট",
    autoFocusSearch: "নতুন ট্যাবে সরাসরি লেখা শুরু",
    clockPosition: "অবস্থান",
    searchEngine: "সার্চ ইঞ্জিন",
    searchHistory: "সার্চ হিস্টোরি",
    history: "হিস্টোরি",
    google: "Google",
    duckduckgo: "DuckDuckGo",
    bing: "Bing",
    brave: "Brave",
    deleteShortcut: "delete",
    center: "মাঝে",
    exportProfile: "এক্সপোর্ট",
    importProfile: "ইমপোর্ট",
    importProfileConfirmTitle: "এই ব্যাকআপ ইমপোর্ট করবেন?",
    importProfileConfirmDescription:
      "আপনার শর্টকাট আর সেটিংস বদলে যাবে। নোট আর ওয়ালপেপার আগের মতোই থাকবে।",
    profileImportInvalid: "এটা LaunchTab-এর ব্যাকআপ ফাইল না।",
    profileImportSuccess: "ব্যাকআপ ইমপোর্ট হয়েছে।",

    // Clock
    clock: "ঘড়ি",

    // Notepad
    stickyNotes: "স্টিকি নোট",
    stickyNoteTitle: "স্টিকি নোট শিরোনাম",
    searchStickyNotes: "স্টিকি নোট খুঁজুন...",
    noStickyNotesFound: "কোনো স্টিকি নোট পাওয়া যায়নি",
    untitledStickyNote: "শিরোনামহীন স্টিকি নোট",
    noStickyContent: "কোনো কনটেন্ট নেই...",
    savedStatus: "সেভড",
    setReminder: "রিমাইন্ডার সেট করুন",
    clearReminder: "রিমাইন্ডার মুছুন",
    hours: "ঘন্টা",
    minutes: "মিনিট",
    hoursShort: "ঘ",
    minutesShort: "মি",
    scheduled: "নির্ধারিত",
    overdue: "সময় পেরিয়ে গেছে",
    reminderMax24h: "রিমাইন্ডার ১ মিনিট থেকে ২৪ ঘন্টার মধ্যে হতে হবে।",
    reminderInvalidNumbers: "সঠিক ঘন্টা ও মিনিট দিন।",
    reminderSetFailed: "রিমাইন্ডার সেট করা যায়নি।",
    deleteStickyNoteTitle: "স্টিকি নোট মুছবেন?",
    deleteStickyNoteDescriptionPrefix: "আপনি কি নিশ্চিত যে আপনি মুছতে চান",
    thisStickyNote: "এই স্টিকি নোট",
    stickyAlarmTitle: "স্টিকি নোট এলার্ম",
    reminderDefaultMessage: "আপনার স্টিকি নোট রিমাইন্ডারের সময় হয়েছে।",
    turnOffAlarm: "এলার্ম বন্ধ করুন",
    clear: "মুছুন",
    writeYourNotesHere: "এখানে আপনার নোট লিখুন...",

    // Projects
    cancel: "বাতিল",
    thisActionCannotBeUndone: "এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।",

    // Todos
    high: "উচ্চ",

    // Tabs
    keyboardShortcut: "কীবোর্ড শর্টকাট",
    recordShortcut: "শর্টকাট রেকর্ড করুন",
    pressKeys: "যেকোনো কী কম্বিনেশন চাপুন...",
    shortcutInUse: "এই শর্টকাটটি ইতিমধ্যে ব্যবহৃত হচ্ছে",
    clearShortcut: "শর্টকাট মুছুন",
    openInNewWindow: "নতুন উইন্ডোতে খুলুন",
    setShortcutDescription:
      "এই ট্যাবে দ্রুত অ্যাক্সেসের জন্য একটি কীবোর্ড শর্টকাট সেট করুন।",
    shortcut: "শর্টকাট",
    resetEverything: "সব রিসেট করুন",
    resetWarning:
      "আপনার শর্টকাট, নোট, হিস্টোরি আর সেটিংস স্থায়ীভাবে মুছে যাবে। আর ফেরত আনা যাবে না।",

    // Common
    save: "সংরক্ষণ",
    edit: "সম্পাদনা",
    search: "খুঁজুন",
    back: "পেছনে",
  },
} as const;

export const getTranslation = (language: Language, key: string): string => {
  return (
    TRANSLATIONS[language][
      key as keyof (typeof TRANSLATIONS)[typeof language]
    ] || key
  );
};

export const useTranslation = (language: Language) => {
  return (key: string) => getTranslation(language, key);
};
