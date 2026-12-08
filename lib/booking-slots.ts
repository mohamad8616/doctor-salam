/**
 * The appointment grid the booking wizard offers and the availability action
 * checks against. Visits are fixed-length slots inside three daily windows;
 * nothing here touches the database, so the client can build the same grid.
 */
export const SLOT_MINUTES = 20;

export type SlotWindowKey = "morning" | "afternoon" | "evening";

export type SlotWindow = {
  key: SlotWindowKey;
  /** Persian label the wizard prints above the group. */
  label: string;
  /** First slot of the window, "HH:mm". */
  start: string;
  /** Exclusive end, "HH:mm". */
  end: string;
};

export const SLOT_WINDOWS: readonly SlotWindow[] = [
  { key: "morning", label: "صبح", start: "09:00", end: "12:20" },
  { key: "afternoon", label: "بعدازظهر", start: "14:00", end: "18:40" },
  { key: "evening", label: "شب", start: "19:00", end: "21:20" },
];

/** How many days ahead the wizard lets a patient book (eight weeks). */
export const BOOKING_HORIZON_DAYS = 56;

export type Slot = {
  /** UTC instant of the slot, what the server stores. */
  iso: string;
  hour: number;
  minute: number;
};

export const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

/** Persian weeks start on Saturday, which is `getDay() === 6`. */
export const startOfWeek = (date: Date) => {
  const day = startOfDay(date);
  return addDays(day, -((day.getDay() + 1) % 7));
};

const pad = (value: number) => String(value).padStart(2, "0");

/** Local "YYYY-MM-DD", the key the day strip and its slots share. */
export const dayKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Inverse of `dayKey`, read as local midnight. */
export const dateFromDayKey = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
};

const parseClock = (clock: string) => {
  const [hour, minute] = clock.split(":").map(Number);
  return { hour, minute };
};

/** Every slot of one day, grouped by window, in local time. */
export const slotsOfDay = (day: Date) => {
  const base = startOfDay(day);
  return SLOT_WINDOWS.map((window) => {
    const from = parseClock(window.start);
    const to = parseClock(window.end);
    const slots: Slot[] = [];
    for (
      let minutes = from.hour * 60 + from.minute;
      minutes < to.hour * 60 + to.minute;
      minutes += SLOT_MINUTES
    ) {
      const hour = Math.floor(minutes / 60);
      const minute = minutes % 60;
      const at = new Date(
        base.getFullYear(),
        base.getMonth(),
        base.getDate(),
        hour,
        minute
      );
      slots.push({ iso: at.toISOString(), hour, minute });
    }
    return { window, slots };
  });
};

export const isSlotPast = (iso: string, now: number) =>
  new Date(iso).getTime() <= now;
