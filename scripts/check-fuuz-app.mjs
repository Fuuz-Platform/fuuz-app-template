#!/usr/bin/env node
// Checks fuuz-app.json on this branch: the fields the marketplace needs, in the right shape,
// and that "environment" matches the branch (build, qa or production). No dependencies.
//
//   node scripts/check-fuuz-app.mjs            # branch from git (or GITHUB_REF_NAME in CI)
//   node scripts/check-fuuz-app.mjs production # check as if on that branch
import { execSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';

const ENVIRONMENTS = ['build', 'qa', 'production'];
const STATUSES = ['in-development', 'in-review', 'published', 'deprecated'];
const problems = [];

// The workflow passes the branch (a pull request's target branch); locally, git tells.
const branch =
  process.argv[2] ||
  (() => {
    try {
      return execSync('git branch --show-current', { encoding: 'utf8' }).trim();
    } catch {
      return '';
    }
  })();

let app;
try {
  app = JSON.parse(readFileSync('fuuz-app.json', 'utf8'));
} catch (err) {
  console.error(`fuuz-app.json: ${err.code === 'ENOENT' ? 'missing' : `not valid JSON (${err.message})`}`);
  process.exit(1);
}

const str = (v) => typeof v === 'string' && v.trim() !== '';
const need = (cond, msg) => { if (!cond) problems.push(msg); };

need(app.schemaVersion === 1, '"schemaVersion" must be 1.');
need(str(app.id) && /^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/.test(app.id), '"id": lowercase letters, digits and hyphens, 3 to 64 characters.');
need(str(app.name) && app.name.length <= 80, '"name" is required (80 characters at most).');
need(str(app.summary) && app.summary.length <= 160, '"summary" is required (one sentence, 160 characters at most).');
need(str(app.version) && /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(app.version), '"version" must be a semantic version, e.g. 1.2.0.');
need(ENVIRONMENTS.includes(app.environment), `"environment" must be one of ${ENVIRONMENTS.join(', ')}.`);
need(STATUSES.includes(app.status), `"status" must be one of ${STATUSES.join(', ')}.`);
need(app.fuuz && str(app.fuuz.enterprise) && str(app.fuuz.tenant), '"fuuz.enterprise" and "fuuz.tenant" are required.');
need(app.publisher && str(app.publisher.name), '"publisher.name" is required.');
if (app.tags !== undefined) need(Array.isArray(app.tags) && app.tags.every(str), '"tags" must be a list of words.');
for (const p of [app.media?.icon, ...(app.media?.screenshots ?? [])].filter(Boolean)) {
  need(existsSync(p), `"${p}" (in "media") isn't in the repository.`);
}
if (ENVIRONMENTS.includes(branch)) {
  need(app.environment === branch, `This is the ${branch} branch, but fuuz-app.json says "environment": "${app.environment}".`);
  if (branch === 'production') need(!/TODO|example/i.test(`${app.name} ${app.summary} ${app.fuuz?.tenant}`), 'The production listing still has placeholder text (TODO / example).');
}

if (problems.length) {
  console.error(`fuuz-app.json (${branch || 'no branch'}):\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`fuuz-app.json is ready for the marketplace (${app.environment}, ${app.version}, ${app.status}).`);
