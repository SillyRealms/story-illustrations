import test from 'node:test';
import assert from 'node:assert/strict';
import profiles from '../components/profiles.js';

function store() {
  let row;
  return {
    async get() {
      return structuredClone(row);
    },
    async set({ value, ifMatch }) {
      if (row) assert.deepEqual(ifMatch, { id: row.id, version: row.version });
      row = { id: '7', version: (row?.version || 0) + 1, value: structuredClone(value) };
      return this.get();
    },
  };
}
test('one conditional write covers all profile mutations and default choice', async () => {
  const db = store();
  let row = await profiles.read(db);
  const p = profiles.create('first');
  row = await profiles.write(db, row, profiles.upsert(row.value, p, false));
  assert.equal(row.value.defaultProfileId, p.id);
  const copy = { ...profiles.create('second'), name: '竖版', height: 1216, width: 832 };
  row = await profiles.write(db, row, profiles.upsert(row.value, copy, true));
  assert.equal(row.value.defaultProfileId, copy.id);
  assert.equal(row.value.profiles[0].height, 832);
  const rename = { ...row.value.profiles[0], name: ' 墨线 ' };
  row = await profiles.write(db, row, profiles.upsert(row.value, rename, false));
  assert.equal(row.value.profiles[0].revision, 2);
  assert.equal(row.value.profiles[0].name, '墨线');
  assert.throws(() => profiles.remove(row.value, copy.id, 'missing'));
  row = await profiles.write(db, row, profiles.remove(row.value, copy.id, p.id));
  assert.equal(row.value.defaultProfileId, p.id);
  row = await profiles.write(db, row, profiles.remove(row.value, p.id));
  assert.equal(row.value.defaultProfileId, null);
  assert.equal(row.version, 5);
});
test('first-save collision, stale updates, duplicates and incompatible records are not overwritten', async () => {
  const db = store(),
    empty = await profiles.read(db);
  const item = profiles.create('id');
  const a = await profiles.write(db, empty, profiles.upsert(empty.value, item, true));
  await assert.rejects(profiles.write(db, empty, empty.value), /其他窗口/);
  await profiles.write(db, a, a.value);
  await assert.rejects(profiles.write(db, a, a.value), /保存失败/);
  assert.throws(() => profiles.upsert(a.value, profiles.create('other'), false), /名称/);
  assert.throws(() => profiles.upsert(a.value, { ...item, name: ' ' }, false), /名称/);
  await assert.rejects(profiles.read({ get: async () => ({ value: { schemaVersion: 2 } }) }), /不兼容/);
  await assert.rejects(
    profiles.write(db, a, { ...a.value, profiles: [{ ...item, modelId: 'other' }] }),
    /不兼容/
  );
});
