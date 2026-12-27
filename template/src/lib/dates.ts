const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]
const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]

const read = (day: string) => new Date(`${day}T12:00:00Z`)
const nth = (d: number) => (d === 1 ? "1er" : String(d))

/** "samedi 12 avril 2027" from "2027-04-12". Written by hand: the same on the server and on every phone. */
export function longDate(day: string) {
  const d = read(day)
  return `${DAYS[d.getUTCDay()]} ${nth(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

export function shortDate(day: string) {
  const d = read(day)
  return `${nth(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

/** The day and the month apart, for the plate on an event. */
export function plate(day: string) {
  const d = read(day)
  return { day: String(d.getUTCDate()), month: MONTHS[d.getUTCMonth()] }
}

/** A moment, as a day on Haiti's clock. */
export { haitiDay as dayOf } from "../../convex/lib/haiti"

/** "14:30" as "14 h 30". */
export const hour = (time: string) => time.replace(":", " h ").replace(/ 00$/, "")
