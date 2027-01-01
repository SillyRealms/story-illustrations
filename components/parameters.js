// Read the submitted values on this image, even when the saved profile was edited later.
export default function parameters({ model, options, providerOptions = {} }) {
  const toggle = (flag) => (flag == null ? '跟随服务' : flag ? '开启' : '关闭');
  return [
    ['图片尺寸', options.size.width + ' × ' + options.size.height],
    ['种子', options.seed ?? '随机'],
    ['推理步数', providerOptions.steps ?? '模型默认'],
    ['引导系数', providerOptions.guidanceScale ?? '模型默认'],
    ['提示词增强', toggle(providerOptions.promptEnhance)],
    ['可见水印', toggle(providerOptions.watermark)],
    ['输出格式', options.outputMimeType],
    ['生成数量', options.count],
    ['服务商', model.providerId],
    ['模型', model.modelId],
    ['连接 ID', model.modelConfigId],
  ].filter(([, value]) => value != null);
}
