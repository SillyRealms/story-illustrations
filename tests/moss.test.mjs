import test from 'node:test';
import assert from 'node:assert/strict';
import moss from '../components/moss.js';
import profiles from '../components/profiles.js';
import prompts from '../components/prompts.js';
import parameters from '../components/parameters.js';

const p = profiles.create('connection');
const input = (patch, prompt = '雨夜') => moss.input({ ...p, ...patch }, prompt);
test('accept only the SFT text-to-image connection across pages and deduplicate IDs', async () => {
  const c = {
    providerId: 'mosi',
    modelId: 'moss-image-sft-1.0',
    taskTags: ['text-to-image'],
    id: 'a',
    name: '同名',
  };
  const api = {
    list: async ({ cursor }) =>
      cursor
        ? { items: [c, { ...c, id: 'b' }], nextCursor: null }
        : {
            items: [
              c,
              { ...c, id: 'c', modelId: 'moss-image-base-1.0' },
              { ...c, id: 'd', providerId: 'openrouter' },
              { ...c, id: 'e', taskTags: ['image-text-to-image'] },
            ],
            nextCursor: 'next',
          },
  };
  assert.deepEqual(
    (await moss.connections(api)).map((c) => c.id),
    ['a', 'b']
  );
});
test('default payload omits unset fields and never accepts a URL, token or model override', () => {
  assert.deepEqual(
    input({
      negative: ' ',
      model: 'other',
      apiKey: 'private',
      url: 'mock',
      providerOptions: { arbitrary: 42 },
    }),
    {
      modelConfigId: 'connection',
      directory: 'illustrations',
      prompt: '雨夜',
      options: { size: { width: 1216, height: 832 }, count: 1, outputMimeType: 'image/png' },
      providerOptions: { promptEnhance: false },
    }
  );
});
test('explicit zeros, false and true reach the SDK', () => {
  const a = input({ seed: 0, guidanceScale: 0, steps: 1, watermark: false, promptEnhance: true });
  assert.equal(a.options.seed, 0);
  assert.deepEqual(a.providerOptions, { steps: 1, guidanceScale: 0, watermark: false, promptEnhance: true });
  assert.equal(input({ watermark: true }).providerOptions.watermark, true);
  assert.match(moss.warning(1, '彩色'), /不会生效/);
  assert.match(moss.warning(0, '彩色'), /受限/);
  assert.equal(moss.warning('', '彩色'), '');
  assert.equal(moss.warning(3, '彩色'), '');
});
test('MOSS numeric boundaries and cross-field pixel budget', () => {
  for (const patch of [
    { width: 256, height: 256 },
    { width: 2048, height: 1024 },
    { seed: Number.MAX_SAFE_INTEGER },
    { steps: 100, guidanceScale: 10 },
  ])
    assert.doesNotThrow(() => input(patch));
  for (const patch of [
    { height: 240 },
    { height: 257 },
    { width: 2064 },
    { width: 2048, height: 1040 },
    { steps: -1 },
    { steps: 0 },
    { steps: 101 },
    { steps: 1.1 },
    { guidanceScale: -1 },
    { guidanceScale: 10.1 },
    { guidanceScale: NaN },
    { watermark: 'false' },
    { promptEnhance: 0 },
    { seed: -1 },
    { seed: 2.5 },
    { seed: 2 ** 53 },
    { connectionId: '' },
  ])
    assert.throws(() => input(patch), JSON.stringify(patch));
});
test('submitted positive and negative texts fit the adapter UTF-16 limit', () => {
  const full = '🌙'.repeat(2000);
  assert.equal(input({ negative: full }, full).prompt.length, 4000);
  assert.throws(() => input({}, full + 'a'));
  assert.throws(() => input({ negative: full + 'a' }));
  assert.throws(() => input({}, ' '));
});
test('single scene is composed once with orientation and separate negatives', () => {
  const desc = prompts.compose({ ...p, style: '墨线', positive: '留白' }, '雨夜');
  assert.equal(desc, '墨线\n横向构图。\n雨夜\n留白');
  assert.match(prompts.compose({ ...p, width: 832 }, '雨'), /方形/);
  assert.match(prompts.compose({ ...p, width: 608 }, '雨'), /纵向/);
  assert.equal(input({}, desc).options.negativePrompt, p.negative);
});

test('illustration details preserve the submitted values including zero and disabled options', () => {
  const request = input({ seed: 0, guidanceScale: 0, steps: 28, watermark: false, promptEnhance: true });
  const model = { providerId: 'mosi', modelId: p.modelId, modelConfigId: 'original' };
  const modified = { ...p, width: 832, seed: 45, connectionId: 'later' };
  assert.deepEqual(Object.fromEntries(parameters({ ...request, profile: modified, model })), {
    图片尺寸: '1216 × 832',
    种子: 0,
    推理步数: 28,
    引导系数: 0,
    提示词增强: '开启',
    可见水印: '关闭',
    输出格式: 'image/png',
    生成数量: 1,
    服务商: 'mosi',
    模型: p.modelId,
    '连接 ID': 'original',
  });
});

test('illustration details distinguish model defaults and a random seed from explicit values', () => {
  const model = { modelId: p.modelId };
  const rows = Object.fromEntries(parameters({ ...input({}), model }));
  assert.equal(rows.种子, '随机');
  assert.equal(rows.推理步数, '模型默认');
  assert.equal(rows.引导系数, '模型默认');
  assert.equal(rows.可见水印, '跟随服务');
  assert.equal(rows.提示词增强, '关闭');
  assert.equal('连接 ID' in rows, false);
});
