import type {
  TimeSlotItem,
  WeekDateInfo,
  WeekDay,
  WeeklyTimeSlots,
} from "../types/appointment.types";
import { WEEK_DAYS } from "./constants";

export function formatTimeSlotLabel(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/\./g, ":")
    .replace(/\s+/g, " ")
    .toUpperCase();
  if (!cleaned) return "";

  const match = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?$/);
  if (!match) {
    return cleaned;
  }

  let hour = Number(match[1]);
  const minute = Number(match[2] ?? "0");
  let meridiem = match[3] as "AM" | "PM" | undefined;

  if (Number.isNaN(hour) || Number.isNaN(minute) || minute > 59) {
    return cleaned;
  }

  if (meridiem) {
    if (hour < 1 || hour > 12) return cleaned;
  } else {
    if (hour > 23) return cleaned;
    if (hour === 0) {
      hour = 12;
      meridiem = "AM";
    } else if (hour === 12) {
      meridiem = "PM";
    } else if (hour > 12) {
      hour -= 12;
      meridiem = "PM";
    } else {
      meridiem = "AM";
    }
  }

  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return `${hh}:${mm} ${meridiem}`;
}

export function parseSlotMinutes(label: string): number {
  const formatted = formatTimeSlotLabel(label);
  const match = formatted.match(/^(\d{2}):(\d{2})\s+(AM|PM)$/);
  if (!match) return Number.MAX_SAFE_INTEGER;

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const meridiem = match[3];

  if (meridiem === "AM") {
    if (hour === 12) hour = 0;
  } else if (hour !== 12) {
    hour += 12;
  }

  return hour * 60 + minute;
}

export function normalizeAndSortSlots(slots: TimeSlotItem[]): TimeSlotItem[] {
  const seen = new Set<string>();
  const normalized: TimeSlotItem[] = [];

  for (const slot of slots) {
    const label = formatTimeSlotLabel(slot.label);
    if (!label || seen.has(label)) continue;
    seen.add(label);
    normalized.push({ ...slot, label });
  }

  return normalized.sort((a, b) => {
    const diff = parseSlotMinutes(a.label) - parseSlotMinutes(b.label);
    return diff !== 0 ? diff : a.label.localeCompare(b.label);
  });
}

export function createWeekFromSlots(baseSlots: TimeSlotItem[]): WeeklyTimeSlots {
  const sorted = normalizeAndSortSlots(baseSlots);
  return {
    Mon: sorted.map((s) => ({ ...s })),
    Tue: sorted.map((s) => ({ ...s })),
    Wed: sorted.map((s) => ({ ...s })),
    Thu: sorted.map((s) => ({ ...s })),
    Fri: sorted.map((s) => ({ ...s })),
    Sat: sorted.map((s) => ({ ...s })),
    Sun: sorted.map((s) => ({ ...s })),
  };
}

export function toLocalIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayIsoDate(): string {
  return toLocalIsoDate(new Date());
}

export function getWeekDateMapByOffset(
  weekOffset = 0
): Record<WeekDay, WeekDateInfo> {
  const today = new Date();
  const jsDay = today.getDay();
  const diffToMon = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + diffToMon + weekOffset * 7
  );

  const map = {} as Record<WeekDay, WeekDateInfo>;
  WEEK_DAYS.forEach((day, index) => {
    const d = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + index
    );
    map[day] = {
      iso: toLocalIsoDate(d),
      shortDate: d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
      }),
      fullDate: d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };
  });
  return map;
}

export function getWeekOffsetForDate(dateStr: string): number {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 0;

  const today = new Date();
  const todayJs = today.getDay();
  const todayDiffToMon = todayJs === 0 ? -6 : 1 - todayJs;
  const currentMonday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + todayDiffToMon
  );

  const targetJs = parsed.getDay();
  const targetDiffToMon = targetJs === 0 ? -6 : 1 - targetJs;
  const targetMonday = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate() + targetDiffToMon
  );

  const diffDays = Math.round(
    (targetMonday.getTime() - currentMonday.getTime()) / (1000 * 60 * 60 * 24)
  );
  return Math.round(diffDays / 7);
}

export function getWeekDayFromDate(dateStr: string): WeekDay {
  if (!dateStr) {
    const jsDay = new Date().getDay();
    return (["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as WeekDay[])[
      jsDay
    ];
  }
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return "Mon";
  }
  const jsDay = parsed.getDay();
  return (["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as WeekDay[])[
    jsDay
  ];
}

