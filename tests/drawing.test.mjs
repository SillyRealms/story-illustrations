import test from 'node:test';
import assert from 'node:assert/strict';
import drawing from '../components/drawing.js';
import profiles from '../components/profiles.js';
import prompts from '../components/prompts.js';
import versions from '../components/versions.js';

function fixture() {
  const p = profiles.create('img'),
    rows = new Map(),
    controller = new AbortController();
  const run = {
    id: 'A',
    threadId: 'main',
    status: 'completed',
    messages: [
      { role: 'user', content: 'private', status: 'complete' },
      { role: 'assistant', status: 'complete', content: '雨落石桥。', reasoning_content: 'private' },
      { role: 'assistant', status: 'partial', content: 'private' },
      {
        role: 'assistant',
        status: 'complete',
        content: '<think>private</think>她回头。![private](https://test)',
      },
    ],
  };
  const calls = { text: [], controls: [], image: [], read: [], writes: 0 };
  const api = {
    data: { get: async () => ({ value: { schemaVersion: 1, profiles: [p], defaultProfileId: p.id } }) },
    models: {
      list: async () => ({
        items: [{ id: 'img', providerId: p.providerId, modelId: p.modelId, taskTags: ['text-to-image'] }],
        nextCursor: null,
      }),
    },
    session: {
      thread: { latestRunId: 'A', status: 'idle' },
      runtimeConfig: { agentId: 'story-agent', apiModelConfigId: 'text' },
    },
    runs: {
      get: async ({ runId, threadId }, { signal }) => {
        assert.equal(threadId, 'main');
        assert.equal(signal, controller.signal);
        calls.read.push(runId);
        return run;
      },
      getData: async (k) => rows.get(k.runId),
      setData: async (k) => {
        calls.writes++;
        assert.equal(k.threadId, 'main');
        assert.equal(k.key, 'illustrations');
        if (k.version !== (rows.get(k.runId)?.version || 0)) throw Error('VERSION_CONFLICT');
        const row = { version: k.version + 1, value: k.value };
        rows.set(k.runId, row);
        return row;
      },
    },
    agent: {
      execute: async (req, controls) => {
        calls.text.push(req);
        calls.controls.push(controls);
        return { text: '雨中回眸', finishReason: 'stop' };
      },
    },
    capabilities: {
      generateImages: async (req, opts) => {
        assert.equal(opts.timeoutMs, 180000);
        calls.image.push(req);
        return {
          invocationId: 'inv-' + calls.image.length,
          model: { modelId: p.modelId, providerId: 'mosi', modelConfigId: 'img' },
          result: { images: ['sr-asset://assets/illustrations/a/1.png'] },
        };
      },
    },
  };
  const execute = (patch = {}) =>
    drawing.draw(api, { runId: 'A', focus: '眼神', ...patch }, controller.signal, () => {});
  return { api, execute, rows, p, controller, calls, run };
}
test('scope is fixed at acceptance, not the latest run after inference', async () => {
  const { api, execute, calls, rows, controller } = fixture();
  const extract = api.agent.execute;
  api.agent.execute = (req, controls) => {
    api.session.thread.latestRunId = 'B';
    return extract(req, controls);
  };
  const { item } = await execute();
  assert.deepEqual(calls.read, ['A', 'A']);
  assert.equal(calls.text.length, 1);
  assert.deepEqual(calls.text[0], {
    agentId: 'story-agent',
    threadId: 'main',
    tag: 'illustration-scene',
    input: prompts.instruction('眼神', item.profile),
  });
  assert.equal(calls.controls[0].signal, controller.signal);
  assert.match(calls.text[0].input, /眼神/);
  assert.doesNotMatch(calls.text[0].input, /雨落石桥|private/);
  assert.equal(calls.image.length, 1);
  assert.match(calls.image[0].prompt, /雨中回眸/);
  assert.deepEqual(rows.get('A').value.versions, [item]);
  assert.ok(!rows.has('B'));
  assert.ok(drawing.sameModel(item));
  assert.ok(!drawing.sameModel({ ...item, model: { ...item.model, modelConfigId: 'other' } }));
});
test('repeat and edit reuse snapshot without another text request or a second style prefix', async () => {
  const { api, execute, calls } = fixture();
  const { item } = await execute();
  api.data.get = async () => null;
  await execute({ profile: item.profile, prompt: item.prompt, sourceId: item.invocationId, mode: 'repeat' });
  const { row } = await execute({ profile: item.profile, prompt: '新画面', mode: 'manual' });
  assert.deepEqual(calls.image[0], calls.image[1]);
  assert.equal(calls.image[2].prompt, '新画面');
  assert.equal(row.items.length, 3);
  assert.equal(calls.text.length, 1);
});
test('unfinished, non-main and empty turns never cause model calls', async () => {
  for (const patch of [
    { status: 'running' },
    { status: 'stopped' },
    { threadId: 'other' },
    { messages: [] },
  ]) {
    const { run, execute, calls } = fixture();
    Object.assign(run, patch);
    await assert.rejects(execute());
    assert.equal(calls.text.length + calls.image.length, 0);
  }
});
test('the host builds main context and receives only the extra user instruction', async () => {
  const { run, calls, execute } = fixture();
  run.messages.at(-1).content = '🌧'.repeat(8000);
  await execute({ focus: '逆光，侧面' });
  const { input } = calls.text[0];
  assert.match(input, /世界设定、人物资料/);
  assert.match(input, /只定格一个瞬间/);
  assert.match(input, /横向构图/);
  assert.match(input, /逆光，侧面/);
  assert.doesNotMatch(input, /🌧/);
  assert.doesNotMatch(calls.image[0].prompt, /世界设定|逆光|private/);
});
test('a different main turn before dispatch must not be used as context', async () => {
  const { api, calls, execute } = fixture();
  api.currentSession = () => ({ ...api.session, thread: { ...api.session.thread, latestRunId: 'B' } });
  await assert.rejects(execute(), /主线已变化/);
  assert.equal(calls.image.length + calls.text.length, 0);
});
test('a fresh extraction uses the current preset and never replays the previous reply', async () => {
  const { api, calls, execute } = fixture();
  await execute();
  api.currentSession = () => ({
    ...api.session,
    runtimeConfig: { ...api.session.runtimeConfig, agentId: 'another-preset' },
  });
  await execute({ focus: '桥头远景' });
  assert.equal(calls.text.length, 2);
  assert.equal(calls.text[1].agentId, 'another-preset');
  assert.equal(calls.text[1].tag, 'illustration-scene');
  assert.match(calls.text[1].input, /桥头远景/);
  assert.doesNotMatch(calls.text[1].input, /雨中回眸/);
  assert.equal(calls.image.length, 2);
});
test('aborting a pending execute cancels the request without generating or saving an image', async () => {
  const { api, execute, calls, controller } = fixture();
  const started = Promise.withResolvers();
  api.agent.execute = (request, { signal }) => {
    calls.text.push(request);
    started.resolve(signal);
    return new Promise((_, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    });
  };
  const work = execute();
  assert.equal(await started.promise, controller.signal);
  controller.abort();
  await assert.rejects(work, { name: 'AbortError' });
  assert.equal(calls.text.length, 1);
  assert.equal(calls.image.length + calls.writes, 0);
});
test('no effective preset yields an editable scene without a paid image', async () => {
  const { api, calls, execute } = fixture();
  api.session.runtimeConfig.agentId = null;
  assert.ok((await execute()).draft.needsScene);
  assert.equal(calls.image.length + calls.text.length, 0);
});
test('incomplete scene, missing text connection and extraction failures require manual input', async () => {
  for (const value of [null, 'error', '', 'long', 'partial']) {
    const { api, calls, execute } = fixture();
    if (value === null) api.session.runtimeConfig = null;
    api.agent.execute = async () => {
      if (value === 'error') throw Error('fail');
      return {
        text: value === 'long' ? '雨'.repeat(4000) : value,
        finishReason: value === 'partial' ? 'length' : 'stop',
      };
    };
    const { draft } = await execute();
    assert.ok(draft);
    assert.equal(calls.image.length, 0);
  }
});
test('deleted run, changed connection or aborted extraction prevents image submission', async () => {
  for (const change of ['deleted', 'changed', 'cancel']) {
    const { api, execute, controller, calls } = fixture();
    api.agent.execute = async () => {
      if (change === 'cancel') controller.abort();
      if (change === 'deleted')
        api.runs.get = async () => {
          throw Error('gone');
        };
      if (change === 'changed') api.models.list = async () => ({ items: [] });
      return { text: 'scene', finishReason: 'stop' };
    };
    await assert.rejects(execute());
    assert.equal(calls.image.length, 0);
  }
});
test('provider errors yield editable text and do not auto-retry', async () => {
  const { api, execute, calls } = fixture();
  let n = 0;
  api.capabilities.generateImages = async () => {
    n++;
    throw Error('TIMEOUT');
  };
  const result = await execute();
  assert.equal(n, 1);
  assert.match(result.message, /超时/);
  assert.match(result.draft.prompt, /雨中回眸/);
  assert.equal(calls.writes, 0);
});
test('conditional append merges concurrent results and ignores duplicate receipts', async () => {
  const { api, execute, controller } = fixture();
  const { item } = await execute();
  const data = api.runs;
  const other = { ...item, invocationId: 'parallel' };
  const row = await versions.append(data, 'A', other, controller.signal, { items: [], version: 0 });
  assert.deepEqual(row.items, [item, other]);
  const dedup = await versions.append(data, 'A', item, controller.signal);
  assert.equal(dedup.version, 2);
});
test('lost acknowledgment is reconciled, real persistence failure retries storage only', async () => {
  const { api, execute, calls, controller } = fixture();
  const data = api.runs,
    set = data.setData;
  data.setData = async (k) => {
    await set(k);
    throw Error('lost');
  };
  const first = await execute();
  assert.equal(first.row.items.length, 1);
  data.setData = async () => {
    throw Error('offline');
  };
  const { pending } = await execute();
  assert.ok(pending);
  data.setData = set;
  const { row } = await drawing.save(data, pending, controller.signal, () => {});
  assert.equal(row.items.length, 2);
  assert.equal(calls.image.length, 2);
});
test('unknown RunData format stays untouched', async () => {
  const { api, execute, calls } = fixture();
  api.runs.getData = async () => ({ version: 1, value: { schemaVersion: 2 } });
  await assert.rejects(execute(), /无法识别/);
  assert.equal(calls.writes + calls.image.length + calls.text.length, 0);
});
