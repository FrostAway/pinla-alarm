export function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (isNaN(h) || isNaN(m)) return time24;

  const period = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;

  const formattedH = h.toString().padStart(2, '0');
  const formattedM = m.toString().padStart(2, '0');
  return `${formattedH}:${formattedM} ${period}`;
}

export function from24h(time24: string): { hour12: number; minute: number; period: 'AM' | 'PM' } {
  if (!time24 || !time24.includes(':')) {
    return { hour12: 2, minute: 0, period: 'AM' };
  }
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10) || 0;
  const minute = parseInt(mStr, 10) || 0;
  const period: 'AM' | 'PM' = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return { hour12: h, minute, period };
}

export function to24h(hour12: number, minute: number, period: 'AM' | 'PM'): string {
  let h = hour12 % 12;
  if (period === 'PM') h += 12;
  return `${h.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

export function getTimeUntil(
  time24: string,
  repeatDays?: number[],
  formatter?: (mins: number) => string
): { totalMinutes: number; text: string } {
  const now = new Date();
  const [hStr, mStr] = time24.split(':');
  const targetH = parseInt(hStr, 10);
  const targetM = parseInt(mStr, 10);

  let targetDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    targetH,
    targetM,
    0,
    0
  );

  // If time already passed today, push to tomorrow
  if (targetDate.getTime() <= now.getTime()) {
    targetDate.setDate(targetDate.getDate() + 1);
  }

  // If repeat days are specified, find next matching day
  if (repeatDays && repeatDays.length > 0 && repeatDays.length < 7) {
    while (!repeatDays.includes(targetDate.getDay())) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
  }

  const diffMs = targetDate.getTime() - now.getTime();
  const diffMins = Math.max(1, Math.round(diffMs / (1000 * 60)));

  if (formatter) {
    return { totalMinutes: diffMins, text: formatter(diffMins) };
  }

  const diffHrs = Math.floor(diffMins / 60);
  const remainMins = diffMins % 60;

  let text = '';
  if (diffHrs > 24) {
    const days = Math.floor(diffHrs / 24);
    const remH = diffHrs % 24;
    text = `còn ${days} ngày ${remH} giờ`;
  } else if (diffHrs > 0) {
    text = `còn ${diffHrs} giờ ${remainMins > 0 ? `${remainMins} phút` : ''}`;
  } else {
    text = `còn ${remainMins} phút nữa`;
  }

  return { totalMinutes: diffMins, text };
}

export function getRepeatDaysLabel(repeatDays?: number[]): string {
  if (!repeatDays || repeatDays.length === 0) return 'Một lần';
  if (repeatDays.length === 7) return 'Hàng ngày';
  if (
    repeatDays.length === 5 &&
    [1, 2, 3, 4, 5].every((d) => repeatDays.includes(d))
  ) {
    return 'Thứ 2 - Thứ 6';
  }
  if (
    repeatDays.length === 2 &&
    repeatDays.includes(0) &&
    repeatDays.includes(6)
  ) {
    return 'Cuối tuần (T7, CN)';
  }
  const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return repeatDays.map((d) => dayNames[d]).join(', ');
}
