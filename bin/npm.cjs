#!/usr/bin/env node
// npm entry: installs KODEND in ~/kodend the first time, then hands every command to it.
const { spawnSync } = require("node:child_process")
const { existsSync } = require("node:fs")
const { homedir } = require("node:os")
const { join } = require("node:path")

const kodend = join(homedir(), "kodend", "bin", "kodend")
const args = process.argv.slice(2)
const run = existsSync(kodend) ? [kodend, ...args] : [join(__dirname, "..", "install.sh"), ...args]
const { status, error } = spawnSync("bash", run, { stdio: "inherit", env: { ...process.env, KODEND_CLONE: "1" } })
if (error) console.error("KODEND a besoin de bash :", error.message)
process.exit(status ?? 1)
