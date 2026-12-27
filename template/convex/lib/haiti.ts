const HOUR = 3600_000

/** The nth Sunday of a month (0 = January), as a day of the month. */
const sunday = (year: number, month: number, nth: number) => 1 + ((7 - new Date(Date.UTC(year, month, 1)).getUTCDay()) % 7) + (nth - 1) * 7

/**
 * Haiti is five hours behind UTC, and four from the second Sunday of March to
 * the first Sunday of November, changing at 2 in the morning. Written out so
 * that the server and every phone give the same day.
 */
export function haitiDay(time: number) {
  const year = new Date(time - 5 * HOUR).getUTCFullYear()
  const from = Date.UTC(year, 2, sunday(year, 2, 2), 7)
  const to = Date.UTC(year, 10, sunday(year, 10, 1), 6)
  const behind = time >= from && time < to ? 4 : 5
  return new Date(time - behind * HOUR).toISOString().slice(0, 10)
}
