import moss from './moss.js';
import prompts from './prompts.js';

const address = { scope: 'settings', scopeId: '', key: 'profiles' };
const empty = { schemaVersion: 1, defaultProfileId: null, profiles: [] };
const advanced = { steps: '', guidanceScale: '', watermark: '', promptEnhance: false };

function create(connectionId = '') {
  return {
    id: crypto.randomUUID(),
    revision: 0,
    name: '日系黑白漫画',
    connectionId,
    modelId: moss.modelId,
    providerId: moss.providerId,
    width: 1216,
    height: 832,
    seed: '',
    ...advanced,
    ...prompts.manga,
  };
}

function errors(p, list) {
  const issues = moss.validate(p);
  if (!p.name.trim()) issues.name = '请填写配置名称。';
  else if (list.some((other) => other.id !== p.id && other.name === p.name.trim()))
    issues.name = '名称已存在，请换一个名称。';
  if (prompts.compose(p, '').length >= 3999) issues.style = '请缩短画风和正向补充，为剧情留出空间。';
  return issues;
}

function valid(p) {
  return (
    p &&
    p.providerId === moss.providerId &&
    p.modelId === moss.modelId &&
    ['id', 'name', 'connectionId', 'style', 'positive', 'negative'].every((k) => typeof p[k] === 'string') &&
    !!p.id &&
    !!p.name.trim() &&
    Number.isInteger(p.revision) &&
    !Object.keys(moss.validate(p)).length
  );
}
function decode(row) {
  if (!row) return { value: empty };
  const v = row.value;
  if (
    v?.schemaVersion !== 1 ||
    !Array.isArray(v.profiles) ||
    !v.profiles.every(valid) ||
    new Set(v.profiles.map((p) => p.id)).size !== v.profiles.length ||
    (v.profiles.length ? !v.profiles.some((p) => p.id === v.defaultProfileId) : v.defaultProfileId !== null)
  )
    throw Error('配置版本不兼容或记录损坏，已停止写入。');
  return row;
}
async function read(data) {
  return decode(await data.get(address));
}
async function write(data, row, value) {
  decode({ value });
  if (!row.id && (await data.get(address))) throw Error('配置已由其他窗口创建，请重新载入。');
  const match = row.id ? { ifMatch: { id: row.id, version: row.version } } : {};
  try {
    return decode(await data.set({ ...address, value, ...match }));
  } catch {
    throw Error('保存失败或配置已被其他窗口修改。请保留草稿，重新载入后再试。');
  }
}
function upsert(value, draft, makeDefault) {
  const error = Object.values(errors(draft, value.profiles))[0];
  if (error) throw Error(error);
  const item = { ...draft, name: draft.name.trim(), revision: draft.revision + 1 };
  const list = [...value.profiles];
  const i = list.findIndex((p) => p.id === item.id);
  if (i < 0) list.push(item);
  else list[i] = item;
  return {
    ...value,
    profiles: list,
    defaultProfileId: makeDefault || !value.defaultProfileId ? item.id : value.defaultProfileId,
  };
}
function remove(value, id, nextId) {
  const profiles = value.profiles.filter((p) => p.id !== id);
  const defaultProfileId = !profiles.length
    ? null
    : value.defaultProfileId === id
      ? nextId
      : value.defaultProfileId;
  return decode({ value: { ...value, profiles, defaultProfileId } }).value;
}
export default { advanced, create, valid, errors, read, write, upsert, remove };
