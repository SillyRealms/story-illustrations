import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { basename, join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
test('command lives outside the per-run reader, no runtime hook or agent', () => {
  assert.equal(manifest.specVersion, '0.4');
  assert.equal(manifest.id, 'sillyrealms/story-illustrations');
  assert.deepEqual(manifest.pages, { settings: 'components/Setting.tsx' });
  assert.equal('settings' in manifest, false);
  assert.equal(manifest.pinned, undefined);
  assert.equal(manifest.runtime, undefined);
  assert.equal(manifest.agent, undefined);
  assert.deepEqual(
    manifest.ui.slots.map(({ id, slot, component }) => [id, slot, component]),
    [
      ['illustrations', 'story.run.aside', 'Illustrations'],
      ['draw', 'composer.button', 'DrawCommand'],
    ]
  );
  for (const entry of manifest.ui.components) {
    const src = readFileSync(join(root, entry.path), 'utf8');
    assert.equal(src.includes('useSRCommand('), entry.id === 'DrawCommand');
  }
});
test('the archive contains exactly the runtime sources at the ZIP root', () => {
  const archive = execFileSync(process.execPath, ['tools/build.mjs'], { cwd: root, encoding: 'utf8' }).trim();
  assert.equal(manifest.version, JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version);
  assert.equal(basename(archive), 'sillyrealms--story-illustrations-' + manifest.version + '.zip');
  const files = execFileSync('unzip', ['-Z1', archive], { encoding: 'utf8' }).trim().split('\n');
  assert.deepEqual(
    files,
    [
      'manifest.json',
      ...readdirSync(join(root, 'components'))
        .filter((file) => /\.(tsx|js)$/.test(file))
        .map((file) => 'components/' + file),
    ].sort()
  );
  for (const file of files) {
    const extracted = execFileSync('unzip', ['-p', archive, file]);
    assert.deepEqual(extracted, readFileSync(join(root, file)));
  }
});
