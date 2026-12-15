import { Session } from '../types/skillswap';

export const GOOGLE_CALENDAR_HOME_URL = 'https://calendar.google.com/calendar/u/0/r';

function toGoogleCalendarUtcStamp(ms: number): string {
  return new Date(ms)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}

export function buildGoogleCalendarEventUrl(session: Session): string {
  const start = toGoogleCalendarUtcStamp(session.startTimeMs);
  const end = toGoogleCalendarUtcStamp(session.endTimeMs);
  const details = [
    `SkillSwap Session (${session.bookingId})`,
    `Category: ${session.category}`,
    `Mentor: ${session.mentorName}`,
    `Learner: ${session.learnerName}`,
    `Credits: ${session.creditsCost} Cr`,
  ].join('\n');

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `SkillSwap: ${session.offerTitle}`,
    dates: `${start}/${end}`,
    details,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function formatDateTimeRange(startTimeMs: number, endTimeMs: number): string {
  const start = new Date(startTimeMs);
  const end = new Date(endTimeMs);

  const datePart = start.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const startTimePart = start.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const endTimePart = end.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return `${datePart} · ${startTimePart} – ${endTimePart}`;
}

export function formatTimestamp(timestampMs: number): string {
  return new Date(timestampMs).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function toLocalDateTimeInputValue(timestampMs: number): string {
  const date = new Date(timestampMs);
  const pad = (n: number) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
