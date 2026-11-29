import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildId } from './build-id.mjs';

/** Stands in for Git, with a commit and the changes its status lists. */
function fakeGit(changes) {
  return (command) => (command === 'rev-parse' ? '5b9e058' : changes);
}

describe('the build ID', () => {
  it('is the commit when nothing has changed since it', () => {
    assert.equal(buildId(fakeGit('')), '5b9e058');
  });

  it('says when a file has changed or is new', () => {
    assert.equal(buildId(fakeGit('M src/plugin.ts')), '5b9e058-modified');
    assert.equal(buildId(fakeGit('?? src/new.ts')), '5b9e058-modified');
  });

  it('is unknown when Git cannot answer', () => {
    const missing = () => {
      throw new Error('spawn git ENOENT');
    };

    assert.equal(buildId(missing), 'unknown');
  });

  it('is unknown when Git cannot list the changes', () => {
    const noStatus = (command) => {
      if (command === 'status') {
        throw new Error('status failed');
      }

      return '5b9e058';
    };

    assert.equal(buildId(noStatus), 'unknown');
  });
});
