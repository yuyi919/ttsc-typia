#!/usr/bin/env node
"use strict";

const { spawnSync } = require("node:child_process");
const { resolveBinaryPath } = require("../index.cjs");

let binPath;
try {
  binPath = resolveBinaryPath();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

const result = spawnSync(binPath, process.argv.slice(2), {
  stdio: "inherit",
});

if (result.error) {
  console.error(`[@yuyi919/ttsc-typia] Failed to execute ${binPath}: ${result.error.message}`);
  process.exit(1);
}

if (result.signal) {
  process.kill(process.pid, result.signal);
} else {
  process.exit(result.status ?? 1);
}
