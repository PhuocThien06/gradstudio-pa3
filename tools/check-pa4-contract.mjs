#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = process.argv[2] || 'http://localhost:3001';
const files = fs.readdirSync(path.join(root, 'docs', 'api')).filter((file) => /^\d\d-.*\.md$/.test(file)).sort();
let failures = 0;
for (const file of files) {
  const seeded = spawnSync(process.execPath, ['src/seed.mjs'], { cwd: path.join(root, 'server'), encoding: 'utf8', timeout: 30_000 });
  if (seeded.status !== 0) {
    console.error(`FAIL ${file}: fresh seed failed`, seeded.stderr);
    failures++;
    continue;
  }
  const checked = spawnSync(process.execPath, ['tools/contract-check.mjs', '--base', base, '--only', file], { cwd: root, encoding: 'utf8', timeout: 30_000 });
  const lines = (checked.stdout || '').split(/\r?\n/).filter((line) => line.startsWith('FAIL'));
  if (checked.status !== 0 || lines.length) {
    console.error(`FAIL ${file}`, lines.join('\n') || checked.stderr);
    failures++;
  } else console.log(`PASS ${file}`);
}
console.log(`${files.length - failures}/${files.length} contract files pass from a fresh seed`);
process.exitCode = failures ? 1 : 0;
