import profiles from './profiles.js';

function address(runId) {
  return { threadId: 'main', runId, key: 'illustrations' };
}
function check(item) {
  if (
    typeof item?.invocationId !== 'string' ||
    !item.invocationId ||
    !item.model?.modelId ||
    !item.options?.size ||
    !profiles.valid(item.profile) ||
    typeof item.uri !== 'string' ||
    typeof item.prompt !== 'string' ||
    !item.uri?.startsWith('sr-asset://assets/')
  )
    throw Error('插画记录不完整，已停止写入。');
}
function decode(row) {
  if (!row) return { version: 0, items: [] };
  if (row.value?.schemaVersion !== 1 || !Array.isArray(row.value.versions))
    throw Error('无法识别此轮的插画记录，已停止写入。');
  row.value.versions.forEach(check);
  return { version: row.version, items: row.value.versions };
}
async function read(data, runId, signal) {
  return decode(await data.getData(address(runId), { signal }));
}

// A response can be lost after commit. Reconcile by invocation before retrying only the write.
async function append(data, runId, item, signal, baseline) {
  check(item);
  let row = baseline || (await read(data, runId, signal));
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted();
    if (row.items.some((v) => v.invocationId === item.invocationId)) return row;
    if (attempt === 2) throw Error('图片已生成，关联待保存。');
    const value = { schemaVersion: 1, versions: [...row.items, item] };
    try {
      return decode(await data.setData({ ...address(runId), version: row.version, value }, { signal }));
    } catch {
      signal.throwIfAborted();
      row = await read(data, runId, signal);
    }
  }
}

export default { read, append };
