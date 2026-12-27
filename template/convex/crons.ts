import { cronJobs } from "convex/server"
import { internal } from "./_generated/api"

const crons = cronJobs()
crons.daily("remove unused files", { hourUTC: 8, minuteUTC: 20 }, internal.files.sweep)

export default crons
