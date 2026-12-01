import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const { projects } = JSON.parse(readFileSync(resolve(root, 'projects.json'), 'utf8'));
const args = process.argv.slice(2);
const cached = args.includes('--cached');
const ids = args.filter((arg) => arg !== '--cached');
const selected = ids.length ? [...new Set(ids)] : Object.keys(projects)
  .filter((id) => projects[id].documentation);

for (const id of selected) {
  if (!Object.hasOwn(projects, id)) {
    console.error(`Unknown project ${id}. Usage: node scripts/docs-sync.mjs [--cached] [project ...]`);
    process.exit(2);
  }
}

function inspectProject(id, project) {
  const { checkout, documentation } = project;
  if (!documentation) return { project: id, status: 'tracking-disabled' };

  const { remote, branch, documentedCommit } = documentation;
  if (!checkout || !remote || !branch) {
    throw new Error('Set checkout, documentation.remote and documentation.branch in projects.json');
  }
  const result = { project: id, checkout, remote, branch, documentedCommit };

  const cwd = resolve(root, checkout);
  const git = (...command) => execFileSync('git', command, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trimEnd();
  const ref = `refs/remotes/${remote}/${branch}`;
  if (!cached) {
    git('fetch', '--no-tags', '--', remote, `+refs/heads/${branch}:${ref}`);
  }
  const sourceCommit = git('rev-parse', '--verify', `${ref}^{commit}`);
  const target = { ...result, sourceCommit };
  if (!documentedCommit) return { ...target, status: 'baseline-required' };
  if (documentedCommit === sourceCommit) return { ...target, status: 'current' };

  if (!/^[a-f0-9]{40}$|^[a-f0-9]{64}$/.test(documentedCommit)) {
    throw new Error('documentedCommit must be a full Git object ID');
  }
  const ancestry = spawnSync('git', ['merge-base', '--is-ancestor', documentedCommit, sourceCommit], {
    cwd,
    encoding: 'utf8',
  });
  if (ancestry.error) throw ancestry.error;
  if (ancestry.status === 1 || /not a valid|bad object/i.test(ancestry.stderr)) {
    return { ...target, status: 'baseline-review-required' };
  }
  if (ancestry.status !== 0) throw new Error(ancestry.stderr.trim() || 'Git ancestry check failed');

  return {
    ...target,
    status: 'changes',
    commits: git('log', '--topo-order', '--reverse', '--format=%H %s', `${documentedCommit}..${sourceCommit}`).split('\n'),
    changedFiles: git('diff', '--name-status', '--find-renames', documentedCommit, sourceCommit, '--').split('\n').filter(Boolean),
  };
}

const report = selected.map((id) => {
  try {
    return inspectProject(id, projects[id]);
  } catch (error) {
    process.exitCode = 1;
    return { project: id, status: 'error', error: error.stderr?.trim() || error.message };
  }
});

console.log(JSON.stringify(report, null, 2));
