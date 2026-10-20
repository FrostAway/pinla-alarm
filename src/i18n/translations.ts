import { TranslationSchema } from './types';

export const viTranslations: TranslationSchema = {
  // Common & Branding
  appName: 'Pinla Alarm',
  appBadge: 'BÁO THỨC & NHẠC',
  appSubtitle: 'Hẹn giờ phát nhạc',
  languageName: 'Tiếng Việt',
  switchLanguage: 'Chuyển sang Tiếng Anh',

  // Theme & Header
  switchToLight: 'Chuyển sang chế độ sáng',
  switchToDark: 'Chuyển sang chế độ tối',
  headphonesConnected: 'Đã kết nối tai nghe (Bấm để cài đặt)',
  headphonesDisconnected: 'Chưa phát hiện tai nghe • Bấm để cài đặt',
  headphonesButtonLabel: 'Tai nghe',
  headphonesUnpluggedLabel: 'Chưa cắm',
  headphonesModalTitle: 'Chế độ tai nghe',

  // Realtime clock & banner
  currentTimeBanner: 'Thời gian thực tế',
  upcomingAlarm: 'Hẹn giờ sắp tới',
  headphonesOnlyBadge: 'Chỉ tai nghe',
  speakerAndHeadphonesBadge: 'Loa & Tai nghe',

  // Time until
  inDaysHours: (days: number, hours: number) => `còn ${days} ngày ${hours} giờ`,
  inHoursMins: (hours: number, mins: number) =>
    `còn ${hours} giờ ${mins > 0 ? `${mins} phút` : ''}`,
  inMins: (mins: number) => `còn ${mins} phút nữa`,

  // Repeat days
  repeatOnce: 'Một lần',
  repeatDaily: 'Hàng ngày',
  repeatWeekdays: 'Thứ 2 - Thứ 6',
  repeatWeekends: 'Cuối tuần',
  daysShort: {
    1: 'T2',
    2: 'T3',
    3: 'T4',
    4: 'T5',
    5: 'T6',
    6: 'T7',
    0: 'CN',
  },

  // Active Timer Player
  playingState: 'Đang phát nhạc',
  fadingState: 'Đang giảm âm dần',
  waitingHeadphonesState: 'Chờ cắm tai nghe',
  pausedState: 'Đang tạm dừng',
  autoStopIn: 'Tự động tắt sau',
  scheduledAt: (time: string) => `Hẹn ${time}`,
  changeTrack: 'Đổi bài',
  add5Mins: '+5 phút',
  add15Mins: '+15 phút',
  add30Mins: '+30 phút',
  pause: 'Tạm dừng',
  resume: 'Tiếp tục phát nhạc',
  stop: 'Dừng phát nhạc',
  mute: 'Tắt tiếng',
  unmute: 'Bật âm thanh',

  // Headphone waiting alert
  waitingAlertTitle: 'Đã đến giờ hẹn! Đang chờ kết nối tai nghe',
  waitingAlertDesc:
    'Hẹn giờ này được kích hoạt ở chế độ “Chỉ phát qua tai nghe” để tránh phát ra loa ngoài làm thức giấc người bên cạnh.',
  pluggedInPlayNow: 'Đã cắm tai nghe • Phát ngay',
  playThroughSpeakerAnyway: 'Vẫn phát loa ngoài',

  // Timers List Section
  timersSectionTitle: 'Danh Sách Hẹn Giờ Phát Nhạc',
  timersSectionDesc:
    'Hẹn đến mốc giờ cố định (2 AM, 3 AM, 5 PM...) • Hỗ trợ chế độ chỉ phát qua tai nghe',
  clearAll: 'Xóa tất cả',
  clearAllConfirm: 'Bạn có chắc chắn muốn xóa tất cả hẹn giờ hiện tại?',
  addTimer: 'Thêm giờ hẹn',
  noTimersTitle: 'Chưa có hẹn giờ nào',
  noTimersDesc:
    'Các hẹn giờ mặc định đã được xóa. Bạn hãy bấm nút bên dưới để tạo giờ hẹn phát nhạc đầu tiên (ví dụ: 2 AM, 3 AM, 5 PM...).',
  addNewTimerBtn: 'Thêm Giờ Hẹn Phát Nhạc Mới',

  // Timer Card
  playingBadge: 'Đang phát',
  disabledBadge: 'Đang tắt',
  playForMinsThenStop: (mins: number) => `Phát ${mins} phút rồi tắt`,
  fadeOutSeconds: (secs: number) => `Fade ${secs}s`,
  previewNow: 'Phát thử ngay',
  previewing: 'Đang phát thử',
  timerEnabledToggle: 'Đã bật hẹn giờ',
  timerDisabledToggle: 'Đã tắt',
  duplicateTooltip: 'Nhân bản hẹn giờ này',
  editTooltip: 'Chỉnh sửa thời gian',
  deleteTooltip: 'Xóa hẹn giờ',
  deleteConfirm: 'Bạn có chắc muốn xóa hẹn giờ này?',
  defaultSoundName: 'Âm thanh',

  // Tools & Options
  toolsSectionTitle: 'Công Cụ & Tùy Chọn',
  soundLibraryCardTitle: 'Kho Âm Thanh & Tệp',
  soundLibraryCardSub: (builtInCount: number, customCount: number) =>
    `${builtInCount} mẫu • ${customCount} tệp đã tải`,
  buildGuideCardTitle: 'Build iOS & Android',
  buildGuideCardSub: 'Capacitor & Expo (APK, IPA)',

  // Footer
  footerHeadphonesNote:
    'Chế độ Chỉ phát qua tai nghe tự động ngăn phát loa ngoài và tự ngắt khi rút tai nghe.',
  footerMediaSessionNote:
    'Hỗ trợ phát ngầm khi tắt màn hình với chuẩn MediaSession API trên điện thoại.',

  // Offline Indicator
  offlineTitle: 'Chế độ Ngoại tuyến (Offline)',
  offlineDesc: 'Các âm thanh tích hợp và tệp đã tải lên vẫn phát bình thường.',

  // Timer Edit Modal
  editModalCreateTitle: 'Tạo Hẹn Giờ Mới',
  editModalEditTitle: 'Chỉnh Sửa Hẹn Giờ',
  editModalSubtitle: 'Cài đặt mốc giờ phát nhạc tự động và thời lượng tắt',
  timeTargetSection: 'Mốc giờ phát nhạc',
  hourLabel: 'Giờ',
  minuteLabel: 'Phút',
  quickTimesTitle: 'Chọn nhanh mốc giờ phổ biến',
  timerTitleLabel: 'Tên / Nhãn hẹn giờ',
  timerTitlePlaceholder: 'VD: Nhạc ngủ đêm, Thức giấc êm dịu...',
  playDurationLabel: 'Thời lượng phát nhạc trước khi tắt',
  quickDurationsTitle: 'Mốc thời gian phổ biến (phút)',
  soundSelectLabel: 'Âm thanh phát khi đến giờ',
  changeSoundBtn: 'Đổi âm thanh khác',
  repeatSectionLabel: 'Lặp lại các ngày trong tuần',
  headphonesOnlyLabel: 'Chỉ phát qua tai nghe (Headphones Only)',
  headphonesOnlyDesc:
    'Bảo vệ giấc ngủ: Chỉ phát nhạc nếu đã kết nối tai nghe (Bluetooth / có dây). Không bao giờ phát ra loa ngoài làm thức giấc người bên cạnh.',
  fadeOutLabel: 'Giảm dần âm lượng trước khi tắt (Fade out)',
  secondsSuffix: 'giây',
  endActionLabel: 'Hành động khi hết giờ',
  endActionStop: 'Tắt hoàn toàn',
  endActionPinkNoise: 'Chuyển sang tiếng ồn hồng ru ngủ',
  endActionChime: 'Tiếng chuông kết thúc nhẹ',
  cancelBtn: 'Hủy',
  saveTimerBtn: 'Lưu hẹn giờ',
  durationValidationError: 'Thời gian phát nhạc phải lớn hơn 0 phút.',

  // Quick presets in edit modal
  quickPresetNight: 'Hẹn giờ đêm 2:00 AM',
  quickPresetLate: 'Hẹn giờ khuya 3:00 AM',
  quickPresetEarly: 'Thức giấc sớm 5:00 AM',
  quickPresetMorning: 'Báo thức sáng 6:30 AM',
  quickPresetAfternoon: 'Thư giãn chiều 5:00 PM',
  quickPresetSleep: 'Ru ngủ đêm 10:30 PM',

  // Headphone Modal
  headphoneModalHeader: 'Chế Độ Phát Qua Tai Nghe',
  headphoneModalSubtitle: 'Bảo vệ sự riêng tư, không phát tiếng ra loa ngoài khi ngủ',
  headphoneDetectedStatus: 'Đã nhận diện tai nghe',
  headphoneNotDetectedStatus: 'Chưa phát hiện tai nghe',
  rescanDevices: 'Quét lại thiết bị',
  manualStatusToggleTitle: 'Đánh dấu trạng thái tai nghe',
  manualStatusToggleDesc:
    '(Bật công tắc này nếu bạn đang đeo tai nghe có dây hoặc Bluetooth)',
  howItWorksTitle: 'Cơ chế hoạt động khi bật “Chỉ phát qua tai nghe”:',
  howItWorksRule1Title: 'Không phát ra loa ngoài:',
  howItWorksRule1Desc:
    'Đến giờ hẹn (ví dụ: 2 AM, 3 AM), nhạc sẽ chỉ phát nếu bạn đã kết nối tai nghe (AirPods, Galaxy Buds, tai nghe Bluetooth hoặc cắm jack 3.5mm/Type-C).',
  howItWorksRule2Title: 'Cảnh báo im lặng khi chưa cắm tai nghe:',
  howItWorksRule2Desc:
    'Nếu chưa kết nối tai nghe, màn hình sẽ rung nhẹ và hiển thị thông báo chờ cắm tai nghe, tuyệt đối không tự ý phát to làm phiền người xung quanh.',
  howItWorksRule3Title: 'Tự động ngắt khi rút tai nghe:',
  howItWorksRule3Desc:
    'Trong lúc đang phát nhạc, nếu bạn vô tình làm rơi hoặc rút tai nghe ra, nhạc sẽ lập tức tự động tạm dừng ngay lập tức.',
  audioOutputDevicesTitle: 'Đường dẫn ra âm thanh (Audio Output Devices)',
  requestPermissionBtn:
    'Cho phép nhận diện chi tiết tên tai nghe Bluetooth / AirPods',
  doneBtn: 'Xong',
  defaultHeadphonesName: 'Tai nghe mặc định',
  manualConnectedText: 'Tai nghe đã kết nối',
  manualDisconnectedText: 'Chưa kết nối tai nghe',

  // Sound Library Modal
  soundLibraryTitle: 'Kho Âm Thanh & Tệp Tùy Chỉnh',
  soundLibrarySubtitle:
    'Chọn âm thanh có sẵn chất lượng cao hoặc tải nhạc MP3/WAV của riêng bạn',
  tabBuiltIn: 'Âm thanh có sẵn',
  tabCustomFiles: 'Tệp của bạn',
  filterAll: 'Tất cả',
  filterNature: 'Thiên nhiên',
  filterRelax: 'Thư giãn',
  filterNoise: 'Tiếng ồn',
  uploadAudioBtn: 'Tải tệp âm thanh lên (.mp3, .wav...)',
  uploadingText: 'Đang xử lý tải lên...',
  uploadAudioHint: 'Hỗ trợ MP3, WAV, OGG, M4A, AAC, FLAC (lưu offline vào trình duyệt)',
  noCustomFilesYet: 'Chưa có tệp nhạc tùy chỉnh nào',
  noCustomFilesHint:
    'Bấm nút phía trên để tải lên các bài hát ru ngủ, bài podcast hoặc âm thanh ưa thích của riêng bạn.',
  selectedTrackBadge: 'Đang chọn',
  selectThisTrackBtn: 'Chọn bài này',
  previewTrackBtn: 'Nghe thử',
  stopPreviewBtn: 'Dừng',
  deleteCustomTrackConfirm: 'Bạn có chắc muốn xóa tệp âm thanh này khỏi thư viện?',
  deleteCustomTrackBtn: 'Xóa tệp',
  invalidFileError:
    'Vui lòng chọn tệp âm thanh hợp lệ (MP3, WAV, M4A, AAC, OGG, FLAC).',

  // Built-in sounds translation map
  soundNames: {
    rain: {
      name: 'Mưa Rơi Bên Cửa Sổ',
      description: 'Tiếng mưa rào êm dịu, vỗ về giấc ngủ sâu',
    },
    ocean: {
      name: 'Sóng Biển Ban Đêm',
      description: 'Từng đợt sóng biển dập dềnh thư thái',
    },
    forest: {
      name: 'Rừng Khuya & Tiếng Suối',
      description: 'Gió nhẹ qua tán lá cùng suối róc rách',
    },
    campfire: {
      name: 'Đống Lửa Trại Ấm Áp',
      description: 'Tiếng củi lách tách ấm nồng xua tan mỏi mệt',
    },
    ambient_chords: {
      name: 'Giai Điệu Thiền & Piano',
      description: 'Hợp âm Lofi mơ màng kết nối tâm trí',
    },
    delta_drone: {
      name: 'Sóng Não Delta (Ngủ Sâu)',
      description: 'Binaural beats 3Hz kích thích thư giãn sâu',
    },
    pink_noise: {
      name: 'Tiếng Ồn Hồng (Pink Noise)',
      description: 'Cân bằng dải âm giúp lọc tiếng ồn xung quanh',
    },
    white_noise: {
      name: 'Tiếng Ồn Trắng (White Noise)',
      description: 'Âm thanh liên tục bao bọc không gian tĩnh lặng',
    },
  },

  // Build Guide Modal
  buildGuideTitle: 'Hướng Dẫn Build App Cho iOS & Android',
  buildGuideSubtitle:
    'Đóng gói Pinla Alarm thành ứng dụng Native độc lập trên App Store & Google Play',
  tabCapacitor: 'Capacitor (Khuyên dùng)',
  tabExpo: 'React Native / Expo',
  capStep1Title: 'Quy trình đóng gói nhanh với Capacitor',
  capStep1Desc:
    'Capacitor giúp biến mã nguồn web hiện tại thành dự án Android Studio (APK/AAB) và Xcode (iOS) chỉ với vài lệnh đơn giản.',
  capCopyCommand: 'Sao chép lệnh',
  capCopied: 'Đã chép!',
  expoTitle: 'Tạo ứng dụng độc lập với React Native / Expo',
  expoDesc:
    'Dưới đây là mã nguồn ứng dụng mẫu viết bằng Expo AV hỗ trợ hẹn giờ phát nhạc và tự động dừng.',
};

export const enTranslations: TranslationSchema = {
  // Common & Branding
  appName: 'Pinla Alarm',
  appBadge: 'ALARM & MUSIC',
  appSubtitle: 'Music Playback Timer',
  languageName: 'English',
  switchLanguage: 'Chuyển sang Tiếng Việt',

  // Theme & Header
  switchToLight: 'Switch to light mode',
  switchToDark: 'Switch to dark mode',
  headphonesConnected: 'Headphones connected (Click for settings)',
  headphonesDisconnected: 'No headphones detected • Click for settings',
  headphonesButtonLabel: 'Headphones',
  headphonesUnpluggedLabel: 'Unplugged',
  headphonesModalTitle: 'Headphone Mode',

  // Realtime clock & banner
  currentTimeBanner: 'Current Local Time',
  upcomingAlarm: 'Upcoming Timer',
  headphonesOnlyBadge: 'Headphones Only',
  speakerAndHeadphonesBadge: 'Speaker & Headphones',

  // Time until
  inDaysHours: (days: number, hours: number) => `in ${days}d ${hours}h`,
  inHoursMins: (hours: number, mins: number) =>
    `in ${hours}h ${mins > 0 ? `${mins}m` : ''}`,
  inMins: (mins: number) => `in ${mins} mins`,

  // Repeat days
  repeatOnce: 'Once',
  repeatDaily: 'Every day',
  repeatWeekdays: 'Mon - Fri',
  repeatWeekends: 'Weekends',
  daysShort: {
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
    6: 'Sat',
    0: 'Sun',
  },

  // Active Timer Player
  playingState: 'Playing Music',
  fadingState: 'Fading Out',
  waitingHeadphonesState: 'Waiting for Headphones',
  pausedState: 'Paused',
  autoStopIn: 'Auto-stops in',
  scheduledAt: (time: string) => `Scheduled ${time}`,
  changeTrack: 'Change Sound',
  add5Mins: '+5 mins',
  add15Mins: '+15 mins',
  add30Mins: '+30 mins',
  pause: 'Pause',
  resume: 'Resume playback',
  stop: 'Stop playback',
  mute: 'Mute',
  unmute: 'Unmute',

  // Headphone waiting alert
  waitingAlertTitle: 'Timer Triggered! Waiting for Headphones',
  waitingAlertDesc:
    'This timer is set to “Headphones Only” to prevent loud speaker sound and avoid waking others.',
  pluggedInPlayNow: 'Plugged In • Play Now',
  playThroughSpeakerAnyway: 'Play Through Speaker Anyway',

  // Timers List Section
  timersSectionTitle: 'Scheduled Music Timers',
  timersSectionDesc:
    'Schedule at exact target times (2 AM, 3 AM, 5 PM...) • Supports headphones-only playback',
  clearAll: 'Clear All',
  clearAllConfirm: 'Are you sure you want to delete all scheduled timers?',
  addTimer: 'Add Timer',
  noTimersTitle: 'No Timers Scheduled',
  noTimersDesc:
    'No active timers found. Click the button below to schedule your first music alarm (e.g. 2:00 AM, 3:00 AM, 5:00 PM...).',
  addNewTimerBtn: 'Add New Music Timer',

  // Timer Card
  playingBadge: 'Playing',
  disabledBadge: 'Disabled',
  playForMinsThenStop: (mins: number) => `Plays ${mins}m then stops`,
  fadeOutSeconds: (secs: number) => `Fade ${secs}s`,
  previewNow: 'Preview Now',
  previewing: 'Playing Preview',
  timerEnabledToggle: 'Alarm enabled',
  timerDisabledToggle: 'Disabled',
  duplicateTooltip: 'Duplicate this timer',
  editTooltip: 'Edit timer settings',
  deleteTooltip: 'Delete timer',
  deleteConfirm: 'Are you sure you want to delete this timer?',
  defaultSoundName: 'Sound',

  // Tools & Options
  toolsSectionTitle: 'Tools & Options',
  soundLibraryCardTitle: 'Sound Library & Files',
  soundLibraryCardSub: (builtInCount: number, customCount: number) =>
    `${builtInCount} built-in • ${customCount} custom files`,
  buildGuideCardTitle: 'Build iOS & Android',
  buildGuideCardSub: 'Capacitor & Expo (APK, IPA)',

  // Footer
  footerHeadphonesNote:
    'Headphones Only mode automatically prevents speaker playback and pauses immediately when headphones unplug.',
  footerMediaSessionNote:
    'Supports background audio with screen off via modern mobile MediaSession standards.',

  // Offline Indicator
  offlineTitle: 'Offline Mode Active',
  offlineDesc:
    'Built-in relaxation sounds and previously uploaded files will continue to play offline.',

  // Timer Edit Modal
  editModalCreateTitle: 'New Music Timer',
  editModalEditTitle: 'Edit Music Timer',
  editModalSubtitle: 'Set target trigger time and auto-stop duration',
  timeTargetSection: 'Trigger Time',
  hourLabel: 'Hour',
  minuteLabel: 'Minute',
  quickTimesTitle: 'Quick preset target times',
  timerTitleLabel: 'Timer Label / Name',
  timerTitlePlaceholder: 'E.g., Deep Sleep Music, Gentle Wakeup...',
  playDurationLabel: 'Play duration before auto-stop',
  quickDurationsTitle: 'Preset durations (minutes)',
  soundSelectLabel: 'Sound to play at scheduled time',
  changeSoundBtn: 'Choose Different Sound',
  repeatSectionLabel: 'Repeat on days',
  headphonesOnlyLabel: 'Headphones Only Mode',
  headphonesOnlyDesc:
    'Sleep protection: Only plays if headphones (Bluetooth or wired) are connected. Will never play out loud through speaker to wake anyone up.',
  fadeOutLabel: 'Fade out sound gradually before stop',
  secondsSuffix: 'seconds',
  endActionLabel: 'Action when duration finishes',
  endActionStop: 'Stop audio completely',
  endActionPinkNoise: 'Switch to soothing pink noise',
  endActionChime: 'Play gentle chime note',
  cancelBtn: 'Cancel',
  saveTimerBtn: 'Save Timer',
  durationValidationError: 'Play duration must be greater than 0 minutes.',

  // Quick presets in edit modal
  quickPresetNight: 'Night Timer 2:00 AM',
  quickPresetLate: 'Midnight Timer 3:00 AM',
  quickPresetEarly: 'Early Wakeup 5:00 AM',
  quickPresetMorning: 'Morning Alarm 6:30 AM',
  quickPresetAfternoon: 'Afternoon Relax 5:00 PM',
  quickPresetSleep: 'Bedtime Music 10:30 PM',

  // Headphone Modal
  headphoneModalHeader: 'Headphone Playback Mode',
  headphoneModalSubtitle:
    'Protect your privacy and ensure silent speaker operation while sleeping',
  headphoneDetectedStatus: 'Headphones Detected',
  headphoneNotDetectedStatus: 'No Headphones Detected',
  rescanDevices: 'Rescan Devices',
  manualStatusToggleTitle: 'Manual Headphone Status Override',
  manualStatusToggleDesc:
    '(Turn this on if you are wearing wired or Bluetooth earbuds/headphones)',
  howItWorksTitle: 'How “Headphones Only” mode protects you:',
  howItWorksRule1Title: 'Zero Speaker Leakage:',
  howItWorksRule1Desc:
    'When the scheduled alarm triggers (e.g. 2:00 AM or 3:00 AM), music will only play if headphones (AirPods, Galaxy Buds, Bluetooth or 3.5mm/Type-C) are actively connected.',
  howItWorksRule2Title: 'Silent Alert When Unplugged:',
  howItWorksRule2Desc:
    'If headphones are not detected at the scheduled time, the app waits silently and vibrates gently without playing sound aloud through phone speakers.',
  howItWorksRule3Title: 'Auto-Pause On Disconnect:',
  howItWorksRule3Desc:
    'If headphones disconnect or fall out during playback, music immediately auto-pauses to keep the room completely silent.',
  audioOutputDevicesTitle: 'Audio Output Routing',
  requestPermissionBtn:
    'Grant device permission for detailed Bluetooth / AirPods names',
  doneBtn: 'Done',
  defaultHeadphonesName: 'Default Headphones',
  manualConnectedText: 'Headphones connected',
  manualDisconnectedText: 'Headphones disconnected',

  // Sound Library Modal
  soundLibraryTitle: 'Sound Library & Custom Audio',
  soundLibrarySubtitle:
    'Select built-in high fidelity soundscapes or upload your own MP3/WAV tracks',
  tabBuiltIn: 'Built-in Sounds',
  tabCustomFiles: 'Your Files',
  filterAll: 'All',
  filterNature: 'Nature',
  filterRelax: 'Relax',
  filterNoise: 'Noise',
  uploadAudioBtn: 'Upload Audio File (.mp3, .wav...)',
  uploadingText: 'Processing audio file...',
  uploadAudioHint:
    'Supports MP3, WAV, OGG, M4A, AAC, FLAC (saved offline in browser storage)',
  noCustomFilesYet: 'No custom audio files uploaded yet',
  noCustomFilesHint:
    'Click the upload button above to add your own bedtime tracks, guided meditations, or podcasts.',
  selectedTrackBadge: 'Selected',
  selectThisTrackBtn: 'Select This Track',
  previewTrackBtn: 'Preview',
  stopPreviewBtn: 'Stop',
  deleteCustomTrackConfirm: 'Are you sure you want to remove this audio file?',
  deleteCustomTrackBtn: 'Delete file',
  invalidFileError:
    'Please select a valid audio file format (MP3, WAV, M4A, AAC, OGG, FLAC).',

  // Built-in sounds translation map
  soundNames: {
    rain: {
      name: 'Rain by the Window',
      description: 'Gentle raindrops tapping softly for deep, peaceful sleep',
    },
    ocean: {
      name: 'Night Waves',
      description: 'Calming ocean waves rolling rhythmically on the shore',
    },
    forest: {
      name: 'Night Forest & Creek',
      description: 'Gentle breeze rustling leaves alongside a trickling stream',
    },
    campfire: {
      name: 'Warm Campfire',
      description: 'Soothing wood crackles radiating warmth and comfort',
    },
    ambient_chords: {
      name: 'Meditation & Piano',
      description: 'Dreamy Lofi chords that quiet the restless mind',
    },
    delta_drone: {
      name: 'Delta Waves (Deep Sleep)',
      description: '3Hz binaural drone scientifically tuned for restorative rest',
    },
    pink_noise: {
      name: 'Pink Noise',
      description: 'Balanced frequency spectrum that masks erratic environmental noise',
    },
    white_noise: {
      name: 'White Noise',
      description: 'Consistent broadband sound forming a soothing sleep barrier',
    },
  },

  // Build Guide Modal
  buildGuideTitle: 'iOS & Android Native Build Guide',
  buildGuideSubtitle:
    'Package Pinla Alarm into standalone native apps for App Store & Google Play',
  tabCapacitor: 'Capacitor (Recommended)',
  tabExpo: 'React Native / Expo',
  capStep1Title: 'Fast Packaging with Capacitor',
  capStep1Desc:
    'Capacitor turns this web application into an Android Studio project (APK/AAB) and Xcode project (iOS) with a few terminal commands.',
  capCopyCommand: 'Copy commands',
  capCopied: 'Copied!',
  expoTitle: 'Standalone Native App with React Native / Expo',
  expoDesc:
    'Sample standalone app source code using Expo AV with scheduled timers and auto-stop logic.',
};
