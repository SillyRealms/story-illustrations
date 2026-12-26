const modelId = 'moss-image-sft-1.0';
const providerId = 'mosi';

function supported(c) {
  return c?.providerId === providerId && c.modelId === modelId && c.taskTags.includes('text-to-image');
}

async function connections(models, signal) {
  const items = new Map();
  let cursor;
  do {
    const page = await models.list({ limit: 100, cursor, signal });
    for (const c of page.items) if (supported(c)) items.set(c.id, c);
    cursor = page.nextCursor;
  } while (cursor);
  return [...items.values()];
}

function warning(scale, negative) {
  if (!negative.trim() || scale === '' || Number(scale) > 1) return '';
  return Number(scale) === 1
    ? '引导系数为 1，负向提示词不会生效。'
    : '引导系数低于 1，负向提示词的效果可能受限。';
}

function validate(p) {
  const e = {};
  if (!p.connectionId) e.connectionId = '请选择 MOSS-Image-SFT-1.0 连接。';
  const side = (x) => Number.isInteger(x) && x >= 256 && x <= 2048 && x % 16 === 0;
  if (!side(p.width) || !side(p.height)) e.size = '宽高应在 256–2048 之间，且为 16 的倍数。';
  else if (p.width * p.height > 2097152) e.size = '图片不能超过 2,097,152 像素。';
  if (p.seed !== '' && !(Number.isSafeInteger(p.seed) && p.seed >= 0))
    e.seed = '种子应为 0 至 9007199254740991 的整数。';
  if (p.steps !== '' && !(Number.isInteger(p.steps) && p.steps >= 1 && p.steps <= 100))
    e.steps = '步数须为 1–100 的整数。';
  if (
    p.guidanceScale !== '' &&
    !(Number.isFinite(p.guidanceScale) && p.guidanceScale >= 0 && p.guidanceScale <= 10)
  )
    e.guidanceScale = '引导系数须在 0–10 之间。';
  if (!['', true, false].includes(p.watermark) || typeof p.promptEnhance !== 'boolean')
    e.options = '请检查增强和水印设置。';
  if (p.negative.length > 4000) e.negative = '负向提示词超出 ' + (p.negative.length - 4000) + ' 个字符。';
  return e;
}

function input(p, text) {
  const prompt = text.trim();
  const error = Object.values(validate(p))[0];
  if (error) throw Error(error);
  if (!prompt) throw Error('请填写画面描述。');
  if (prompt.length > 4000) throw Error('画面提示词超出 ' + (prompt.length - 4000) + ' 个字符。');
  const options = { size: { width: p.width, height: p.height }, count: 1, outputMimeType: 'image/png' };
  if (p.negative.trim()) options.negativePrompt = p.negative.trim();
  if (p.seed !== '') options.seed = p.seed;
  const providerOptions = { promptEnhance: p.promptEnhance };
  for (const key of ['steps', 'guidanceScale', 'watermark']) if (p[key] !== '') providerOptions[key] = p[key];
  return { modelConfigId: p.connectionId, directory: 'illustrations', prompt, options, providerOptions };
}

export default { providerId, modelId, connections, supported, validate, warning, input };
