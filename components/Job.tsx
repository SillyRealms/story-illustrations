import React from 'react';
import prompts from './prompts.js';
import moss from './moss.js';
import ImageViewer from './ImageViewer.tsx';

function Editor({ draft, current, onSubmit, close, disabled, fields, patch }) {
  const {
    text = draft.needsScene ? '' : draft.prompt,
    negative = draft.profile.negative,
    chosen = false,
    random = false,
  } = fields;
  const target = chosen && current ? current : draft.profile;
  const profile = { ...target, negative, seed: random ? '' : target.seed };
  const warn = moss.warning(profile.guidanceScale, negative);
  const prompt = draft.needsScene ? prompts.compose(profile, text) : text.trim();
  const invalid = !text.trim() || prompt.length > 4000 || negative.length > 4000;
  return (
    <div className="notice stack">
      <div className="row between">
        <h2>编辑本次绘制</h2>
        <button onClick={close}>取消编辑</button>
      </div>
      <label className="field">
        {draft.needsScene ? '画面描述（自动加入已选画风）' : '画面提示词'} · {prompt.length} / 4000
        <textarea rows={6} value={text} onChange={(e) => patch({ text: e.target.value })} />
      </label>
      <label className="field">
        负向提示词 · {negative.length} / 4000
        <textarea rows={2} value={negative} onChange={(e) => patch({ negative: e.target.value })} />
      </label>
      {warn && <small>{warn}</small>}
      {current && (
        <label className="row">
          <input type="checkbox" checked={chosen} onChange={(e) => patch({ chosen: e.target.checked })} />
          使用「{current.name}」当前的连接和参数，保留上方提示词
        </label>
      )}
      {target.seed !== '' && (
        <label className="row">
          <input type="checkbox" checked={random} onChange={(e) => patch({ random: e.target.checked })} />
          改用随机种子
        </label>
      )}
      <small>
        {target.name} · MOSS-Image-SFT-1.0 · {target.width} × {target.height}
        {target.promptEnhance ? ' · 已启用付费增强' : ''}
      </small>
      <div className="row end">
        <button
          className="primary"
          disabled={disabled || invalid}
          onClick={() => onSubmit({ ...draft, profile, prompt, mode: 'manual' })}
        >
          按此绘制
        </button>
      </div>
    </div>
  );
}

export default function Job({ desk }) {
  const { job, current, cancel, start, dismiss, retry, disabled } = desk;
  const { phase, message, pending, draft } = job;
  return (
    <>
      {phase && (
        <div className="row notice between" role="status">
          <span className="row">
            <i className="loading" />
            {phase}
          </span>
          {phase !== '正在保存插画' && <button onClick={cancel}>取消绘制</button>}
        </div>
      )}
      {message && (
        <div className="notice row between" role="status">
          {message}
          {!pending && !draft && <button onClick={dismiss}>知道了</button>}
        </div>
      )}
      {pending && (
        <>
          <ImageViewer item={pending} />
          <button className="line" onClick={retry}>
            仅重试保存
          </button>
        </>
      )}
      {draft && (
        <Editor
          fields={job.fields || {}}
          patch={desk.patch}
          draft={draft}
          current={current}
          disabled={disabled}
          close={dismiss}
          onSubmit={(request) => start(request)}
        />
      )}
    </>
  );
}
