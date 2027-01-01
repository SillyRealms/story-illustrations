import { execFileSync } from 'node:child_process';
import { readFileSync, lstatSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => {
  const file = join(root, path);
  if (!lstatSync(file).isFile()) throw Error('Invalid file ' + path);
  return readFileSync(file, 'utf8');
};
const manifest = JSON.parse(read('manifest.json'));
const files = new Set(['manifest.json']);
const visiting = new Set();
function visit(path) {
  if (!/^components\/(?:[\w-]+\/)*[\w-]+\.(js|tsx)$/.test(path) || visiting.has(path))
    throw Error('Invalid dependency ' + path);
  if (files.has(path)) return;
  visiting.add(path);
  const source = read(path);
  if (!source.includes('export default')) throw Error('Missing default export in ' + path);
  for (const [, spec] of source.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)) {
    if (['react', '@sillyrealms/sdk'].includes(spec)) continue;
    if (!spec.startsWith('./')) throw Error('Unsupported dependency ' + spec);
    visit(normalize(join(dirname(path), spec)));
  }
  visiting.delete(path);
  files.add(path);
}
if (manifest.specVersion !== '0.4' || 'settings' in manifest || !manifest.pages?.settings)
  throw Error('Expected a 0.4 plugin with a settings page');
Object.values(manifest.pages).forEach(visit);
manifest.ui.components.forEach((c) => visit(c.path));
if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) throw Error('Expected release version');
const target = join(root, 'dist', manifest.id.replace('/', '--') + '-' + manifest.version + '.zip');
const archive = execFileSync('zip', ['-Xq', '-', ...[...files].sort()], { cwd: root });
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, archive);
console.log(target);
