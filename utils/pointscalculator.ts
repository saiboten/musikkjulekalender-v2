import { addHours } from "date-fns";

/** Hours after the day opens (07:00 Oslo) that hint 1, 2 and 3 open: 10:00, 12:00 and 15:00. */
export const HINT_OFFSET_HOURS = [3, 5, 8] as const;

export function getHintOpenTime(dayDate: Date, hintNumber: 1 | 2 | 3) {
  return addHours(dayDate, HINT_OFFSET_HOURS[hintNumber - 1]);
}

/** Number of hints that are open at `now`. */
export function getOpenHintCount(dayDate: Date, now: Date): 0 | 1 | 2 | 3 {
  return ([1, 2, 3] as const).filter(
    (n) => now.getTime() >= getHintOpenTime(dayDate, n).getTime()
  ).length as 0 | 1 | 2 | 3;
}

export function calculatePoints(openHints: number) {
  switch (openHints) {
    case 0:
      return 5;
    case 1:
      return 3;
    case 2:
      return 2;
    default:
      return 1;
  }
}

/** Points for a correct answer at `now`: depends only on the time of day. */
export function calculatePointsAt(dayDate: Date, now: Date) {
  return calculatePoints(getOpenHintCount(dayDate, now));
}
