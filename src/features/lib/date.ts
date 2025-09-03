import { format, addDays } from "date-fns";

export const todayISO = () => format(new Date(), "yyyy-MM-dd");
export const nextDayISO = () => format(addDays(new Date(), 1), "yyyy-MM-dd");
export const plusOneDayISO = (iso: string) =>
  format(addDays(new Date(iso), 1), "yyyy-MM-dd");
