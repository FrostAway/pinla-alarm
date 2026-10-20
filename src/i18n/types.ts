export type Language = 'vi' | 'en';

export interface TranslationSchema {
  // Common & Branding
  appName: string;
  appBadge: string;
  appSubtitle: string;
  languageName: string;
  switchLanguage: string;
  
  // Theme & Header
  switchToLight: string;
  switchToDark: string;
  headphonesConnected: string;
  headphonesDisconnected: string;
  headphonesButtonLabel: string;
  headphonesUnpluggedLabel: string;
  headphonesModalTitle: string;
  
  // Realtime clock & banner
  currentTimeBanner: string;
  upcomingAlarm: string;
  headphonesOnlyBadge: string;
  speakerAndHeadphonesBadge: string;
  
  // Time until
  inDaysHours: (days: number, hours: number) => string;
  inHoursMins: (hours: number, mins: number) => string;
  inMins: (mins: number) => string;
  
  // Repeat days
  repeatOnce: string;
  repeatDaily: string;
  repeatWeekdays: string;
  repeatWeekends: string;
  daysShort: { [key: number]: string };
  
  // Active Timer Player
  playingState: string;
  fadingState: string;
  waitingHeadphonesState: string;
  pausedState: string;
  autoStopIn: string;
  scheduledAt: (time: string) => string;
  changeTrack: string;
  add5Mins: string;
  add15Mins: string;
  add30Mins: string;
  pause: string;
  resume: string;
  stop: string;
  mute: string;
  unmute: string;
  
  // Headphone waiting alert
  waitingAlertTitle: string;
  waitingAlertDesc: string;
  pluggedInPlayNow: string;
  playThroughSpeakerAnyway: string;
  
  // Timers List Section
  timersSectionTitle: string;
  timersSectionDesc: string;
  clearAll: string;
  clearAllConfirm: string;
  addTimer: string;
  noTimersTitle: string;
  noTimersDesc: string;
  addNewTimerBtn: string;
  
  // Timer Card
  playingBadge: string;
  disabledBadge: string;
  playForMinsThenStop: (mins: number) => string;
  fadeOutSeconds: (secs: number) => string;
  previewNow: string;
  previewing: string;
  timerEnabledToggle: string;
  timerDisabledToggle: string;
  duplicateTooltip: string;
  editTooltip: string;
  deleteTooltip: string;
  deleteConfirm: string;
  defaultSoundName: string;
  
  // Tools & Options
  toolsSectionTitle: string;
  soundLibraryCardTitle: string;
  soundLibraryCardSub: (builtInCount: number, customCount: number) => string;
  buildGuideCardTitle: string;
  buildGuideCardSub: string;
  
  // Footer
  footerHeadphonesNote: string;
  footerMediaSessionNote: string;
  
  // Offline Indicator
  offlineTitle: string;
  offlineDesc: string;
  
  // Timer Edit Modal
  editModalCreateTitle: string;
  editModalEditTitle: string;
  editModalSubtitle: string;
  timeTargetSection: string;
  hourLabel: string;
  minuteLabel: string;
  quickTimesTitle: string;
  timerTitleLabel: string;
  timerTitlePlaceholder: string;
  playDurationLabel: string;
  quickDurationsTitle: string;
  soundSelectLabel: string;
  changeSoundBtn: string;
  repeatSectionLabel: string;
  headphonesOnlyLabel: string;
  headphonesOnlyDesc: string;
  fadeOutLabel: string;
  secondsSuffix: string;
  endActionLabel: string;
  endActionStop: string;
  endActionPinkNoise: string;
  endActionChime: string;
  cancelBtn: string;
  saveTimerBtn: string;
  durationValidationError: string;
  
  // Quick presets in edit modal
  quickPresetNight: string;
  quickPresetLate: string;
  quickPresetEarly: string;
  quickPresetMorning: string;
  quickPresetAfternoon: string;
  quickPresetSleep: string;
  
  // Headphone Modal
  headphoneModalHeader: string;
  headphoneModalSubtitle: string;
  headphoneDetectedStatus: string;
  headphoneNotDetectedStatus: string;
  rescanDevices: string;
  manualStatusToggleTitle: string;
  manualStatusToggleDesc: string;
  howItWorksTitle: string;
  howItWorksRule1Title: string;
  howItWorksRule1Desc: string;
  howItWorksRule2Title: string;
  howItWorksRule2Desc: string;
  howItWorksRule3Title: string;
  howItWorksRule3Desc: string;
  audioOutputDevicesTitle: string;
  requestPermissionBtn: string;
  doneBtn: string;
  defaultHeadphonesName: string;
  manualConnectedText: string;
  manualDisconnectedText: string;
  
  // Sound Library Modal
  soundLibraryTitle: string;
  soundLibrarySubtitle: string;
  tabBuiltIn: string;
  tabCustomFiles: string;
  filterAll: string;
  filterNature: string;
  filterRelax: string;
  filterNoise: string;
  uploadAudioBtn: string;
  uploadingText: string;
  uploadAudioHint: string;
  noCustomFilesYet: string;
  noCustomFilesHint: string;
  selectedTrackBadge: string;
  selectThisTrackBtn: string;
  previewTrackBtn: string;
  stopPreviewBtn: string;
  deleteCustomTrackConfirm: string;
  deleteCustomTrackBtn: string;
  invalidFileError: string;
  
  // Built-in sounds translation map
  soundNames: { [id: string]: { name: string; description: string } };
  
  // Build Guide Modal
  buildGuideTitle: string;
  buildGuideSubtitle: string;
  tabCapacitor: string;
  tabExpo: string;
  capStep1Title: string;
  capStep1Desc: string;
  capCopyCommand: string;
  capCopied: string;
  expoTitle: string;
  expoDesc: string;
}
