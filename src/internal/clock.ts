/** How a locale tells the time: on a 12-hour clock or a 24-hour one, and what it calls the morning and the afternoon. */
export interface Clock {
  twelve: boolean;
  am: string;
  pm: string;
}

export function clockOf(locale: string | undefined): Clock {
  try {
    const twelve = !!new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12;
    const period = (hour: number) =>
      new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true }).formatToParts(new Date(2023, 0, 1, hour)).find((part) => part.type === "dayPeriod")?.value;
    return { twelve, am: period(9) ?? "AM", pm: period(15) ?? "PM" };
  } catch {
    return { twelve: true, am: "AM", pm: "PM" };
  }
}

/** The hour as a wheel shows it: 1 to 12 on a 12-hour clock, 0 to 23 on a 24-hour one. */
export const hourOnWheel = (hours: number, twelve: boolean): number => (twelve ? hours % 12 || 12 : hours);

/** The hour of the day, 0 to 23, for an hour on the wheel and whether it's the afternoon. */
export const hourOfDay = (hour: number, pm: boolean, twelve: boolean): number => (twelve ? (hour % 12) + (pm ? 12 : 0) : hour);
