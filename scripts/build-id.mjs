// Names the commit a build was made from. The plugin logs it at startup,
// so a log shows which build wrote it when two share a version.

import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

/** Runs Git in this repository and returns what it prints. */
function git(...args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

/**
 * The short commit hash, with '-modified' added when a file differs from
 * that commit or is new. Files Git ignores do not count.
 *
 * A copy of the source without Git still builds, as 'unknown'.
 */
export function buildId(run = git) {
  try {
    // A fixed length, since Git otherwise picks one from the size of the
    // clone, and the release workflow's is shallow
    const commit = run('rev-parse', '--short=7', 'HEAD');
    const changes = run('status', '--porcelain');

    return changes === '' ? commit : `${commit}-modified`;
  } catch {
    return 'unknown';
  }
}
