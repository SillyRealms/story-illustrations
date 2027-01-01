import Choice from './Choice.tsx';
import React, { useEffect, useRef, useState } from 'react';
import profiles from './profiles.js';
import prompts from './prompts.js';
import moss from './moss.js';
import styles from './styles.js';
import { useSRPlugin, useSRModelConfigAPI } from '@sillyrealms/sdk';

function Field({ label, error, children }) {
  return (
    <label className="field">
      {label}
      {children}
      {error && <small role="alert">{error}</small>}
    </label>
  );
}
const shapes = [
  ['横版', 1216, 832],
  ['方形', 1024, 1024],
  ['竖版', 832, 1216],
];
const advanced = profiles.advanced;

export default function Setting() {
  const { pluginData } = useSRPlugin(),
    models = useSRModelConfigAPI();
  const [row, setRow] = useState(null),
    [links, setLinks] = useState([]);
  const [draft, setDraft] = useState(null),
    [initial, setInitial] = useState(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState(null),
    [next, setNext] = useState(''),
    [reload, refresh] = useState(0);
  const anchor = useRef(0);
  const [makeDefault, mark] = useState(false);
  function edit(p, def) {
    setDraft(p);
    setInitial(p);
    mark(def);
    setError('');
    setNotice('');
    setConfirm(null);
  }
  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setError('');
    Promise.all([profiles.read(pluginData), moss.connections(models, controller.signal)])
      .then(([record, items]) => {
        if (controller.signal.aborted) return;
        setRow(record);
        setLinks(items);
        const v = record.value;
        edit(v.profiles.find((p) => p.id === v.defaultProfileId) || profiles.create(items[0]?.id), true);
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError('读取失败，请重试。' + cause.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [pluginData, models, reload]);

  if (!row)
    return (
      <div className="sri settings">
        <style>{styles}</style>
        {error ? (
          <div role="alert">
            {error}
            <button onClick={() => refresh(reload + 1)}>重试</button>
          </div>
        ) : (
          <div className="progress" role="status">正在读取模型连接…</div>
        )}
      </div>
    );
  const { profiles: list, defaultProfileId: def } = row.value;
  const p = draft,
    existing = list.some((v) => v.id === p.id);
  const dirty = JSON.stringify(initial) !== JSON.stringify(p) || (existing && makeDefault !== (p.id === def));
  const patch = (fields) => {
    setDraft({ ...p, ...fields });
    setNotice('');
  };
  const issues = profiles.errors(p, list);
  if (!links.some((c) => c.id === p.connectionId))
    issues.connectionId = '请在 SR 模型管理中添加或重新选择 MOSI 的 MOSS-Image-SFT-1.0 连接。';
  const invalid = !!Object.keys(issues).length;
  const others = list.filter((v) => v.id !== p.id);
  const isTemplate = Object.keys(prompts.manga).every((k) => prompts.manga[k] === p[k]);
  const warn = moss.warning(p.guidanceScale, p.negative);
  function ask(message, action, button = '继续') {
    setConfirm({ message, action, button });
  }
  function guard(action) {
    if (dirty) ask('放弃尚未保存的修改？', action, '放弃修改');
    else action();
  }
  function fresh(copy) {
    const item = copy ? { ...p, id: crypto.randomUUID(), revision: 0 } : profiles.create(links[0]?.id);
    const base = copy ? p.name.trim() + ' 副本' : item.name;
    let name = base;
    for (let i = 2; list.some((v) => v.name === name); i++) name = base + ' ' + i;
    edit({ ...item, name }, !list.length);
  }
  async function commit(value, id) {
    setBusy(true);
    setError('');
    try {
      const updated = await profiles.write(pluginData, row, value);
      setRow(updated);
      edit(
        value.profiles.find((v) => v.id === id) || profiles.create(links[0]?.id),
        !value.profiles.length || id === value.defaultProfileId
      );
      setNotice('已保存');
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  }
  function number(key, label, placeholder, attrs = {}) {
    return (
      <Field label={label} error={issues[key]}>
        <input
          type="number"
          value={p[key]}
          placeholder={placeholder}
          {...attrs}
          onChange={(e) => patch({ [key]: e.target.value === '' ? '' : Number(e.target.value) })}
        />
      </Field>
    );
  }
  function text(key, label, rows) {
    return (
      <Field label={label} error={issues[key]}>
        <textarea rows={rows} value={p[key]} onChange={(e) => patch({ [key]: e.target.value })} />
      </Field>
    );
  }
  return (
    <div className="sri settings">
      <style>{styles}</style>
      <div
        className="layout"
        onClickCapture={(event) => {
          const button = event.target.closest('button');
          if (button) anchor.current = button.getBoundingClientRect().top;
        }}
      >
        <aside>
          <div className="row between shelf">
            <h2>生图配置{!existing && list.length > 0 && <small>　新建配置</small>}</h2>
            <div className="row">
              <button disabled={busy} onClick={() => guard(() => refresh(reload + 1))}>
                重新载入
              </button>
              {existing && (
                <button disabled={busy} onClick={() => fresh(true)}>
                  复制为新配置
                </button>
              )}
              <button className="line" disabled={busy} onClick={() => guard(() => fresh(false))}>
                ＋ 新建
              </button>
            </div>
          </div>
          <div className="list">
            {list.map((item) => (
              <button
                key={item.id}
                disabled={busy}
                aria-current={item.id === p.id}
                onClick={() => guard(() => edit(item, item.id === def))}
              >
                <span className="row between">
                  <strong>{item.name}</strong>
                  {item.id === def && <span className="badge">默认</span>}
                </span>
                <small>
                  {links.find((c) => c.id === item.connectionId)?.name || '连接不可用'} · {item.width} ×{' '}
                  {item.height}
                </small>
              </button>
            ))}
          </div>
          {!list.length && <p className="note">保存第一份配置后，即可在舞台输入 /draw。</p>}
        </aside>
        <fieldset className="stack" disabled={busy}>
          <div className="pair">
            <Field label="配置名称" error={issues.name}>
              <input value={p.name} onChange={(e) => patch({ name: e.target.value })} />
            </Field>
            <div className="field">
              生图模型
              <Choice
                label="生图模型"
                popup
                value={p.connectionId}
                placeholder="请选择 SFT 连接"
                items={links.map((c) => ({
                  id: c.id,
                  name:
                    c.name +
                    ' · MOSS-Image-SFT-1.0' +
                    (links.filter((x) => x.name === c.name).length > 1 ? ' · ' + c.id.slice(-6) : ''),
                }))}
                onChange={(connectionId) => patch({ connectionId })}
              />
              {issues.connectionId && <small role="alert">{issues.connectionId}</small>}
            </div>
          </div>
          <div className="section workspace">
            <div className="stack">
              <div className="row between">
                <h2>画风</h2>
                <div className="row">
                  <small>{isTemplate ? '日系黑白漫画' : '自定义'}</small>
                  {isTemplate ? (
                    <button
                      className="line"
                      onClick={() =>
                        ask('清空三段提示词，从空白开始？', () =>
                          patch({ style: '', positive: '', negative: '' })
                        )
                      }
                    >
                      自定义
                    </button>
                  ) : (
                    <button
                      className="line"
                      onClick={() =>
                        ask('用日系黑白漫画替换三段提示词？', () => patch(prompts.manga), '应用')
                      }
                    >
                      应用日系黑白漫画
                    </button>
                  )}
                </div>
              </div>
              {text('style', '风格提示词', 5)}
              <div className="pair">
                {text('positive', '正向补充', 5)}
                {text('negative', '负向提示词', 5)}
              </div>
              {warn && (
                <div className="notice row between">
                  {warn}
                  <button className="line" onClick={() => patch({ guidanceScale: 3 })}>
                    改为 3
                  </button>
                </div>
              )}
            </div>
            <div className="stack dimensions">
              <div className="row between">
                <h2>图片尺寸</h2>
                {!issues.size && (
                  <small className="meter">
                    {(p.width * p.height).toLocaleString()} 像素 ·{' '}
                    {p.width * p.height <= 1048576 ? '低' : '高'}
                    分辨率计费
                  </small>
                )}
              </div>
              <div className="sizes">
                {shapes.map(([label, width, height]) => (
                  <button
                    key={label}
                    aria-pressed={p.width === width && p.height === height}
                    onClick={() => patch({ width, height })}
                  >
                    <i
                      style={{
                        width: (16 * width) / Math.max(width, height),
                        height: (16 * height) / Math.max(width, height),
                      }}
                    />
                    {label} {width}×{height}
                  </button>
                ))}
              </div>
              <div className="pair compact">
                {number('width', '宽度', '像素', { min: 256, max: 2048, step: 16 })}
                {number('height', '高度', '像素', { min: 256, max: 2048, step: 16 })}
              </div>
              {issues.size && <small role="alert">{issues.size}</small>}
              <div className="row between">
                <button className="swap" onClick={() => patch({ width: p.height, height: p.width })}>
                  交换宽高
                </button>
                {!issues.size && (
                  <small>
                    {p.width} × {p.height} px
                  </small>
                )}
              </div>
              {number('seed', '随机种子', '留空随机，填写整数固定种子', { min: 0 })}
              <details className="section">
                <summary>高级参数</summary>
                <div className="stack">
                  <div className="pair">
                    {number('steps', '推理步数', '模型默认', { min: 1, max: 100 })}
                    {number('guidanceScale', '引导系数', '模型默认（3）', { min: 0, max: 10, step: 0.1 })}
                  </div>
                  <div className="pair">
                    <div className="field">
                      可见水印
                      <div className="segments" role="group" aria-label="可见水印">
                        {[
                          ['', '跟随服务'],
                          [true, '显示'],
                          [false, '关闭'],
                        ].map(([value, name]) => (
                          <button
                            key={name}
                            aria-pressed={p.watermark === value}
                            onClick={() => patch({ watermark: value })}
                          >
                            {name}
                          </button>
                        ))}
                      </div>
                    </div>
                    <label>
                      <span className="row">
                        <input
                          type="checkbox"
                          checked={p.promptEnhance}
                          onChange={(e) => patch({ promptEnhance: e.target.checked })}
                        />
                        MOSS 提示词增强
                      </span>
                      <small>额外计费，可能改变画风。</small>
                    </label>
                  </div>
                  <div>
                    <button className="line" onClick={() => patch(advanced)}>
                      恢复高级参数默认值
                    </button>
                  </div>
                  {!invalid && (
                    <details>
                      <summary>请求预览</summary>
                      <pre>
                        {JSON.stringify(
                          { ...moss.input(p, '〔本轮画面〕'), prompt: prompts.compose(p, '〔本轮画面〕') },
                          null,
                          2
                        )}
                      </pre>
                    </details>
                  )}
                </div>
              </details>
            </div>
          </div>
          <div className="section stack">
            <p className="note">
              /draw 使用主线上下文和镜头要求提取画面，MOSS
              仅接收整理后的提示词和绘制参数。两次调用可能分别计费。
            </p>
            <label className="row">
              <input
                type="checkbox"
                checked={makeDefault}
                disabled={!list.length || p.id === def}
                onChange={(e) => mark(e.target.checked)}
              />
              设为默认配置
            </label>
            {error && <p role="alert">{error}</p>}
            {invalid && <small role="alert">{Object.values(issues)[0]}</small>}
            <div className="row between">
              {existing ? (
                <button
                  className="danger"
                  onClick={() => {
                    setNext(others[0]?.id);
                    setConfirm({
                      remove: true,
                      message: '删除「' + initial.name + '」？已生成的插画会保留。',
                      button: '确认删除',
                    });
                  }}
                >
                  删除配置
                </button>
              ) : (
                <span />
              )}
              <div className="row end">
                <small role="status">{dirty ? '尚未保存' : notice}</small>
                {dirty && (
                  <button onClick={() => edit(initial, !list.length || initial.id === def)}>放弃修改</button>
                )}
                <button
                  className="primary"
                  disabled={invalid}
                  onClick={() => commit(profiles.upsert(row.value, p, makeDefault), p.id)}
                >
                  保存配置
                </button>
              </div>
            </div>
          </div>
        </fieldset>
      </div>
      {confirm && (
        <dialog
          className="lightbox confirm"
          aria-labelledby="sri-confirm-message"
          ref={(el) => {
            if (el && !el.open) {
              // The settings frame spans its entire content, even when the host scrolls.
              el.style.marginBlock = '0';
              el.style.bottom = 'auto';
              el.style.top = anchor.current + 'px';
              el.showModal();
              const height = el.getBoundingClientRect().height;
              const bottom = el.parentElement.getBoundingClientRect().bottom;
              el.style.top = Math.max(8, Math.min(anchor.current - height / 2, bottom - height - 8)) + 'px';
            }
          }}
          onCancel={() => setConfirm(null)}
        >
          <div className="stack">
            <strong id="sri-confirm-message">{confirm.message}</strong>
            {confirm.remove && def === p.id && others.length > 0 && (
              <fieldset className="defaults">
                <legend>新的默认配置</legend>
                {others.map((option) => (
                  <label className="row" key={option.id}>
                    <input type="radio" name="next-profile" checked={next === option.id}
                      onChange={() => setNext(option.id)} />
                    {option.name}
                  </label>
                ))}
              </fieldset>
            )}
            <div className="row end">
              <button onClick={() => setConfirm(null)}>取消</button>
              <button
                className="primary"
                onClick={() => {
                  setConfirm(null);
                  if (confirm.remove) {
                    const value = profiles.remove(row.value, p.id, next);
                    commit(value, value.defaultProfileId);
                  } else confirm.action();
                }}
              >
                {confirm.button}
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
