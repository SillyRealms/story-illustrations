import React, { useRef, useState, useLayoutEffect } from 'react';
import { useSRAssetAPI } from '@sillyrealms/sdk';
import moss from './moss.js';
import drawing from './drawing.js';

const paths = {
  上一张: 'M15 5l-7 7 7 7',
  下一张: 'M9 5l7 7-7 7',
  放大插画: 'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',
  关闭: 'M6 6l12 12M6 18 18 6',
};
function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name] ? (
        <path d={paths[name]} />
      ) : (
        [5, 12, 19].map((x) => <circle key={x} cx={x} cy="12" r="1.8" stroke="none" fill="currentColor" />)
      )}
    </svg>
  );
}

function Info({ item, index, count, children }) {
  const warning = moss.warning(item.profile.guidanceScale, item.profile.negative);
  return (
    <>
      <div className="row between">
        <h2>{item.profile.name}</h2>
        <small>
          {index + 1} / {count}
        </small>
      </div>
      <small>
        {item.model.modelId} · {item.profile.width} × {item.profile.height} ·{' '}
        {item.options.seed === undefined ? '随机种子' : '固定种子 ' + item.options.seed}
      </small>
      {!drawing.sameModel(item) && <p role="alert">实际返回的型号和配置不同，请检查连接后重新构图。</p>}
      {children}
      {item.profile.seed !== '' && <small>固定种子可能生成相似画面，可在「改词重画」中切换为随机。</small>}
      {item.focus && (
        <div>
          <small>镜头要求</small>
          <p>{item.focus}</p>
        </div>
      )}
      <div>
        <small>提交的画面提示词</small>
        <p>{item.prompt}</p>
      </div>
      {item.options.negativePrompt && (
        <div>
          <small>负向提示词</small>
          <p>{item.options.negativePrompt}</p>
        </div>
      )}
      {warning && <p className="note">{warning}</p>}
      <details>
        <summary>完整生成参数</summary>
        <pre>
          {JSON.stringify(
            { model: item.model, options: item.options, providerOptions: item.providerOptions },
            null,
            2
          )}
        </pre>
      </details>
      <small>{new Date(item.createdAt).toLocaleString()}</small>
    </>
  );
}

export default function ImageViewer({ item, active = true, index = 0, count = 1, go, actions }) {
  const assets = useSRAssetAPI();
  const [resolved, setResolved] = useState(null);
  const [attempt, retry] = useState(0);
  const loading = resolved?.uri !== item.uri;
  const url = loading ? null : resolved.url;
  useLayoutEffect(() => {
    let current = true;
    const uri = item.uri;
    assets.get({ uri }).then(
      (asset) => { if (current) setResolved({ uri, url: asset?.url }); },
      () => { if (current) setResolved({ uri, url: null }); }
    );
    return () => { current = false; };
  }, [assets, item.uri, attempt]);
  const [failed, fail] = useState(null);
  const [view, setView] = useState(null);
  const modal = useRef(null);
  const unavailable = failed === url || !url;
  const close = () => modal.current?.close();
  useLayoutEffect(() => {
    if (!active) close();
    else if (view && !modal.current.open) modal.current.showModal();
  }, [active, view]);
  const move = (delta) => go((index + delta + count) % count);
  function keys(event) {
    if (
      count < 2 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !['ArrowLeft', 'ArrowRight'].includes(event.key)
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }
  const image = loading ? <div role="status">正在读取插画…</div> : unavailable ? (
    <div className="notice stack" role="alert">
      暂时无法读取这张图片。
      <button className="line" onClick={() => { fail(null); setResolved(null); retry((n) => n + 1); }}>
        重新加载图片
      </button>
    </div>
  ) : (
    <img key={url} src={url} alt={item.profile.name + ' · 剧情插画'} onError={() => fail(url)} />
  );
  const arrows = count > 1 && (
    <>
      <button aria-label="上一张" className="glass slide prev" onClick={() => move(-1)}>
        <Icon name="上一张" />
      </button>
      <button aria-label="下一张" className="glass slide next" onClick={() => move(1)}>
        <Icon name="下一张" />
      </button>
    </>
  );
  return (
    <>
      <div
        className="canvas"
        role="group"
        aria-label="本轮插画"
        onKeyDown={keys}
        style={{ '--sri-ratio': item.profile.width / item.profile.height }}
      >
        <span className="sr-only" aria-live="polite">
          {index + 1} / {count}
        </span>
        {unavailable ? (
          image
        ) : (
          <button className="picture" aria-label="放大插画" onClick={() => setView('zoom')}>
            {image}
            <span className="glass expand">
              <Icon name="放大插画" />
            </span>
          </button>
        )}
        {arrows}
        <button
          className="glass more"
          aria-label="更多"
          aria-haspopup="dialog"
          onClick={() => setView('info')}
        >
          <Icon name="更多" />
        </button>
      </div>
      {view && (
        <dialog
          ref={modal}
          className={'lightbox viewer ' + view}
          aria-label={view === 'zoom' ? '插画预览' : '插画详情'}
          onClose={() => setView(null)}
          onKeyDown={view === 'zoom' ? keys : undefined}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <button className="glass dismiss" aria-label="关闭" onClick={close}>
            <Icon name="关闭" />
          </button>
          {view === 'zoom' ? (
            <div className="enlarged">
              {image}
              {arrows}
            </div>
          ) : (
            <div className="info-body stack">
              <Info item={item} index={index} count={count}>
                {actions?.(close)}
              </Info>
            </div>
          )}
        </dialog>
      )}
    </>
  );
}
