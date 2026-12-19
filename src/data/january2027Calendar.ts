import { DEC_2026_CALENDAR_DAYS, JAN_2027_CALENDAR_DAYS } from './calendarDecJan';
import { FEB_2027_CALENDAR_DAYS, MAR_2027_CALENDAR_DAYS } from './calendarFebMar';
import type { CalendarDayEntry } from '../types/calendar';

export * from '../types/calendar';
export * from './calendarStrategy';
export {
  DEC_2026_CALENDAR_DAYS,
  JAN_2027_CALENDAR_DAYS,
  FEB_2027_CALENDAR_DAYS,
  MAR_2027_CALENDAR_DAYS,
};

export const CAMPAIGN_CALENDAR_DAYS: readonly CalendarDayEntry[] = [
  ...DEC_2026_CALENDAR_DAYS,
  ...JAN_2027_CALENDAR_DAYS,
  ...FEB_2027_CALENDAR_DAYS,
  ...MAR_2027_CALENDAR_DAYS,
];
