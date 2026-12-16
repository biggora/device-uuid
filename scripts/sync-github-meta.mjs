#!/usr/bin/env node
/**
 * Sync GitHub repository description and topics with package.json.
 * The GitHub homepage (demo site) is intentionally left alone.
 * package.json is the source of truth.
 *
 * Usage:
 *   node scripts/sync-github-meta.mjs           # dry run, prints the diff
 *   node scripts/sync-github-meta.mjs --apply   # updates the repository via `gh repo edit`
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const apply = process.argv.includes('--apply');

const repoMatch = /github\.com[/:]([^/]+\/[^/.]+)/.exec(pkg.repository?.url ?? '');
if (!repoMatch) throw new Error('Cannot derive owner/repo from package.json repository.url');
const repo = repoMatch[1];

const toTopic = (k) =>
  k
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
const wantTopics = [...new Set((pkg.keywords ?? []).map(toTopic).filter(Boolean))].slice(0, 20);
const wantDescription = pkg.description;

const gh = (args) => execFileSync('gh', args, { encoding: 'utf8' });
const current = JSON.parse(
  gh(['repo', 'view', repo, '--json', 'description,homepageUrl,repositoryTopics'])
);
const haveTopics = (current.repositoryTopics ?? []).map((t) => t.name);

const add = wantTopics.filter((t) => !haveTopics.includes(t));
const remove = haveTopics.filter((t) => !wantTopics.includes(t));
const descChanged = current.description !== wantDescription;

console.log(`Repository: ${repo}`);
console.log(
  `description: ${descChanged ? `"${current.description}" -> "${wantDescription}"` : 'in sync'}`
);
console.log(`topics +:    ${add.join(', ') || '-'}`);
console.log(`topics -:    ${remove.join(', ') || '-'}`);

if (!descChanged && !add.length && !remove.length) {
  console.log('Already in sync.');
} else if (!apply) {
  console.log('\nDry run. Re-run with --apply to update GitHub.');
} else {
  const args = ['repo', 'edit', repo];
  if (descChanged) args.push('--description', wantDescription);
  for (const t of add) args.push('--add-topic', t);
  for (const t of remove) args.push('--remove-topic', t);
  gh(args);
  console.log('\nGitHub repository updated.');
}
