#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const [artifactsDir, outDir, version, tsVer, typiaVer, ttscVer, repoUrl] = process.argv.slice(2);

if (!artifactsDir || !outDir || !version || !tsVer || !typiaVer || !ttscVer) {
  console.error(
    "Usage: node scripts/prepare-npm-packages.mjs <artifactsDir> <outDir> <version> <tsVer> <typiaVer> <ttscVer> [repoUrl]"
  );
  process.exit(1);
}

const repository = repoUrl
  ? { type: "git", url: `git+${repoUrl}.git` }
  : { type: "git", url: "git+https://github.com/yuyi919/ttsc-typia.git" };

const TARGETS = [
  { id: "linux-x64", os: ["linux"], cpu: ["x64"], ext: "" },
  { id: "darwin-arm64", os: ["darwin"], cpu: ["arm64"], ext: "" },
  { id: "win32-x64", os: ["win32"], cpu: ["x64"], ext: ".exe" },
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const optionalDependencies = {};

for (const target of TARGETS) {
  const pkgName = `@yuyi919/ttsc-typia-${target.id}`;
  optionalDependencies[pkgName] = version;

  const srcBin = path.join(artifactsDir, `ttsc-typia-${target.id}${target.ext}`);
  if (!fs.existsSync(srcBin)) {
    throw new Error(`Missing built binary: ${srcBin}`);
  }

  const pkgDir = path.join(outDir, `ttsc-typia-${target.id}`);
  const binDir = path.join(pkgDir, "bin");
  fs.mkdirSync(binDir, { recursive: true });

  const destBin = path.join(binDir, `ttsc-typia${target.ext}`);
  fs.copyFileSync(srcBin, destBin);
  if (!target.ext) {
    fs.chmodSync(destBin, 0o755);
  }

  const pkgJson = {
    name: pkgName,
    version,
    description: `Prebuilt ttsc-typia native binary (${target.id}) for typescript@${tsVer} + typia@${typiaVer} + ttsc@${ttscVer}`,
    license: "MIT",
    repository,
    os: target.os,
    cpu: target.cpu,
    files: ["bin"],
    publishConfig: {
      access: "public",
    },
  };

  fs.writeFileSync(path.join(pkgDir, "package.json"), JSON.stringify(pkgJson, null, 2) + "\n");
}

// Assemble main meta-package: @yuyi919/ttsc-typia
const mainDir = path.join(outDir, "ttsc-typia");
fs.mkdirSync(path.join(mainDir, "bin"), { recursive: true });

for (const rel of ["index.cjs", "index.d.ts", "bin/ttsc-typia.cjs"]) {
  const src = path.join("packages/ttsc-typia", rel);
  const dst = path.join(mainDir, rel);
  fs.copyFileSync(src, dst);
}
fs.chmodSync(path.join(mainDir, "bin/ttsc-typia.cjs"), 0o755);

if (fs.existsSync("README.md")) {
  fs.copyFileSync("README.md", path.join(mainDir, "README.md"));
}

const manifest = {
  version,
  tag: `v${version}`,
  typescript: tsVer,
  typia: typiaVer,
  ttsc: ttscVer,
};
fs.writeFileSync(path.join(mainDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

const mainPkgJson = {
  name: "@yuyi919/ttsc-typia",
  version,
  description: `Prebuilt standalone ttsc-typia CLI (typescript@${tsVer} + typia@${typiaVer} + ttsc@${ttscVer})`,
  license: "MIT",
  repository,
  main: "index.cjs",
  types: "index.d.ts",
  bin: {
    "ttsc-typia": "bin/ttsc-typia.cjs",
  },
  files: ["bin", "index.cjs", "index.d.ts", "manifest.json", "README.md"],
  optionalDependencies,
  engines: {
    node: ">=18.0.0",
  },
  publishConfig: {
    access: "public",
  },
  keywords: ["typescript", "typia", "ttsc", "tsgo", "prebuilt", "compiler"],
};

fs.writeFileSync(path.join(mainDir, "package.json"), JSON.stringify(mainPkgJson, null, 2) + "\n");
console.log(`Prepared 4 npm packages in ${outDir} for version ${version}`);
