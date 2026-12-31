"use strict";

const fs = require("node:fs");
const path = require("node:path");

const PLATFORM_PACKAGES = {
  "linux:x64": {
    pkg: "@yuyi919/ttsc-typia-linux-x64",
    bin: "bin/ttsc-typia",
  },
  "darwin:arm64": {
    pkg: "@yuyi919/ttsc-typia-darwin-arm64",
    bin: "bin/ttsc-typia",
  },
  "win32:x64": {
    pkg: "@yuyi919/ttsc-typia-win32-x64",
    bin: "bin/ttsc-typia.exe",
  },
};

function readMetadata() {
  const metaPath = path.join(__dirname, "manifest.json");
  if (fs.existsSync(metaPath)) {
    return JSON.parse(fs.readFileSync(metaPath, "utf8"));
  }
  return null;
}

function resolveBinaryPath() {
  const override = process.env.TTSC_TYPIA_BINARY;
  if (override) {
    return override;
  }

  const key = `${process.platform}:${process.arch}`;
  const entry = PLATFORM_PACKAGES[key];
  if (!entry) {
    const supported = Object.keys(PLATFORM_PACKAGES).join(", ");
    throw new Error(
      `[@yuyi919/ttsc-typia] Unsupported platform "${key}". Supported targets: ${supported}.`
    );
  }

  try {
    return require.resolve(`${entry.pkg}/${entry.bin}`);
  } catch (err) {
    throw new Error(
      `[@yuyi919/ttsc-typia] Could not locate prebuilt binary package "${entry.pkg}". ` +
        `Make sure optionalDependencies were not skipped (e.g. --no-optional), ` +
        `or set TTSC_TYPIA_BINARY to a local binary path.\nOriginal error: ${err.message}`
    );
  }
}

module.exports = {
  resolveBinaryPath,
  metadata: readMetadata(),
  PLATFORM_PACKAGES,
};
