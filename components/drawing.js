import moss from './moss.js';
import profiles from './profiles.js';
import prompts from './prompts.js';
import versions from './versions.js';

async function checkConnection(models, profile, signal) {
  const list = await moss.connections(models, signal);
  if (!list.some((item) => item.id === profile.connectionId))
    throw Error('原来的 SFT 连接已不可用，请在插件设置中重新选择。');
}
function sameModel(item) {
  const { model, profile } = item;
  return (
    model.modelConfigId === profile.connectionId &&
    model.providerId === profile.providerId &&
    model.modelId === profile.modelId
  );
}
function describeFailure(cause) {
  const reason = String(cause?.message);
  if (/TIMEOUT|TIME_OUT/i.test(reason)) return '绘制超时';
  if (/CREDENTIAL|UNAUTHORIZED|AUTHENTICATION/.test(reason)) return '请检查模型连接的密钥和权限';
  if (/LIMIT|QUOTA/.test(reason)) return '请检查模型额度和调用频率';
  return '绘制失败，请检查模型连接或稍后再试';
}

async function draw(api, request, signal, progress) {
  const { session, models, agent, capabilities, data } = api;
  const { runId, focus = '', sourceId } = request;
  const original = () => session.runs.get(runId, { threadId: 'main', signal });
  const [run, baseline] = await Promise.all([original(), versions.read(session.runData, runId, signal)]);
  signal.throwIfAborted();
  prompts.checkRun(run);
  const saved = request.profile ? null : (await profiles.read(data)).value;
  const profile =
    request.profile || saved.profiles.find((p) => p.id === (request.profileId || saved.defaultProfileId));
  if (!profile) throw Error('请先在「剧情插画」的插件设置中保存并选择生图配置。');
  if (request.profile && !profiles.valid(profile)) throw Error('配置无效，请检查原图参数。');
  await checkConnection(models, profile, signal);
  signal.throwIfAborted();

  let prompt = request.prompt;
  const base = { runId, profile, focus, ...(sourceId ? { sourceId } : {}) };
  const edit = (scene) => ({
    ...base,
    prompt: prompts.compose(profile, scene),
    mode: 'manual',
    needsScene: !scene,
  });
  if (prompt === undefined) {
    // The platform adds this temporary user turn after the same main-thread prefix as the narrative.
    const live = api.currentSession?.() || session;
    if (live.latestRunId !== runId || live.status !== 'idle')
      throw Error('主线已变化，请在新一轮结束后重新绘制。');
    if (!live.effectiveAgentId || !live.runtimeConfig?.apiModelConfigId)
      return { draft: edit(''), message: '请先选择叙事预设和文本模型，或手动补充画面描述。' };
    progress('正在提取画面');
    let result;
    try {
      result = await agent.execute(
        {
          agentId: live.effectiveAgentId,
          threadId: 'main',
          tools: [],
          input: prompts.instruction(focus, profile),
          options: { maxOutputTokens: 1024 },
        },
        { signal }
      );
    } catch {
      signal.throwIfAborted();
      return { draft: edit(''), message: '画面提取失败，请手动补充画面描述。' };
    }
    signal.throwIfAborted();
    const scene = result.text?.trim();
    if (result.finishReason !== 'stop' || !scene)
      return { draft: edit(scene || ''), message: '画面描述不完整，请补充后再绘制。' };
    prompt = prompts.compose(profile, scene);
    if (prompt.length > 4000) return { draft: edit(scene), message: '提示词过长，请缩短后绘制。' };
    await Promise.all([checkConnection(models, profile, signal), original()]);
  }

  const input = moss.input(profile, prompt);
  signal.throwIfAborted();
  progress('正在绘制');
  const draft = { ...base, prompt: input.prompt, mode: request.mode || 'extract' };
  let receipt;
  try {
    receipt = await capabilities.generateImages(input, { timeoutMs: 180000, signal });
  } catch (cause) {
    signal.throwIfAborted();
    return { draft, message: describeFailure(cause) + '。请求可能已计费。' };
  }
  signal.throwIfAborted();
  if (receipt.result.images.length !== 1 || !receipt.result.images[0].startsWith('sr-asset://assets/'))
    throw Error('模型未返回有效的单张图片，请检查连接。');
  const item = {
    ...draft,
    uri: receipt.result.images[0],
    invocationId: receipt.invocationId,
    model: receipt.model,
    options: input.options,
    providerOptions: input.providerOptions,
    createdAt: Date.now(),
    templateVersion: 2,
  };
  return save(session.runData, item, signal, progress, baseline);
}

async function save(data, item, signal, progress, baseline) {
  progress('正在保存插画');
  try {
    const row = await versions.append(data, item.runId, item, signal, baseline);
    return { row, item };
  } catch {
    signal.throwIfAborted();
    return { pending: item, message: '图片已生成，关联尚未保存。离开舞台前请重试保存。' };
  }
}

export default { draw, save, sameModel };
