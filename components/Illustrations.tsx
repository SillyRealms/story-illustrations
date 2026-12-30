import React, { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { useSRSession, useSRRunAPI, type StoryRunAsideProps } from '@sillyrealms/sdk';
import useDesk from './useDesk.js';
import Choice from './Choice.tsx';
import Job from './Job.tsx';
import ImageViewer from './ImageViewer.tsx';
import drawing from './drawing.js';
import versions from './versions.js';
import styles from './styles.js';

function Landscape() {
  return (
    <svg className="landscape" viewBox="0 0 280 94" fill="none" aria-hidden="true">
      <circle cx="198" cy="34" r="22" fill="currentColor" opacity=".12" />
      <g stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round">
        <path
          opacity=".38"
          d="M0 53 32 39 53 47 85 18 101 32 108 30 132 52 157 48 174 57 217 36 240 48 280 31M58 43 85 18 80 34 94 29M139 26h26m-9 5h27m40-13h20"
        />
        <path
          opacity=".65"
          d="M0 42 26 50 38 46 76 62 111 67M0 56 29 59 53 66 85 68H0m277-24-37 8-19 7-34 6h93M96 69h65m-39 6h49m-33 6h19m47-10h53"
        />
        <path d="M103 58q7 7 14 0l-3 4h-8zM110 58V43l-6 12h6m2-10 3 10h-3M146 18q5-2 7 2 2-5 7-5m6 6q4-1 5 2 1-3 4-4" />
      </g>
    </svg>
  );
}

export default function Illustrations({ runId, active, status }: StoryRunAsideProps) {
  const session = useSRSession();
  const runs = useSRRunAPI();
  const channel = useDesk();
  const desk = useSyncExternalStore(channel.subscribe, channel.read);
  const [archive, store] = useState(null),
    [error, report] = useState(false),
    [refresh, reload] = useState(0);
  const [selected, pick] = useState(''),
    [focus, setFocus] = useState(null);
  const latest = session.thread.latestRunId === runId;
  const job = desk?.job?.runId === runId ? desk.job : null;
  useLayoutEffect(() => {
    if (!active || status !== 'completed') return;
    const controller = new AbortController();
    report(false);
    versions
      .read(runs, runId, controller.signal)
      .then((row) => {
        if (!controller.signal.aborted) store((old) => (old && old.version > row.version ? old : row));
      })
      .catch(() => {
        if (!controller.signal.aborted) report(true);
      });
    return () => controller.abort();
  }, [active, runs, runId, status, refresh]);
  useLayoutEffect(() => {
    if (!job?.row) return;
    store((old) => (old && old.version > job.row.version ? old : job.row));
    report(false);
    pick(job.item.invocationId);
  }, [job?.row]);
  useLayoutEffect(() => {
    if (!latest || job?.phase) setFocus(null);
  }, [latest, job?.phase]);
  const items = archive?.items || [],
    item = items.find((v) => v.invocationId === selected) || items.at(-1);
  const index = items.indexOf(item);
  const controls = latest && status === 'completed' && desk;
  const busy = !desk || desk.disabled;
  const common = item && {
    runId,
    sourceId: item.invocationId,
    focus: item.focus,
    profile: item.profile,
    prompt: item.prompt,
    mode: 'repeat',
  };
  if (!item && !job && !error && (!controls || !archive)) return null;
  return (
    <section className="sri stage stack" aria-label="剧情插画">
      <style>{styles}</style>
      {error && (
        <div role="alert" className="row">
          暂时无法读取本轮插画。<button onClick={() => reload((v) => v + 1)}>重试读取</button>
        </div>
      )}
      {active && job && <Job desk={desk} />}
      {item && !job?.draft && !job?.pending && focus === null && (
        <ImageViewer
          item={item}
          active={active}
          index={index}
          count={items.length}
          go={(i) => pick(items[i].invocationId)}
          actions={
            controls && !job?.phase && !error
              ? (close) => (
                  <div className="toolbar">
                    <button
                      disabled={busy || !desk.list.length}
                      onClick={() => {
                        close();
                        setFocus(item.focus || '');
                      }}
                    >
                      重新构图
                    </button>
                    <button
                      disabled={busy || !drawing.sameModel(item)}
                      onClick={() => {
                        close();
                        desk.edit(common);
                      }}
                    >
                      改词重画
                    </button>
                    <button
                      className="primary"
                      disabled={busy || !drawing.sameModel(item)}
                      onClick={() => {
                        close();
                        desk.start(common);
                      }}
                    >
                      再画一张
                    </button>
                  </div>
                )
              : undefined
          }
        />
      )}
      {controls && (!item || focus !== null) && !job?.draft && !job?.pending && !job?.phase && !error && (
        <>
          {!item ? (
            <div className="empty">
              <Landscape />
              <strong>为这一幕配图</strong>
            </div>
          ) : (
            <div className="row between">
              <h2>重新构图</h2>
              <button onClick={() => setFocus(null)}>取消</button>
            </div>
          )}
          {desk.list.length > 1 && (
            <Choice label="下次新绘" items={desk.list} value={desk.current?.id} onChange={desk.select} />
          )}
          {desk.failed && <button onClick={desk.reload}>重新载入配置</button>}
          {desk.reason && <small>{desk.reason}</small>}
          {desk.current && (
            <>
              <input
                aria-label="镜头要求"
                placeholder="镜头要求（可选）"
                value={focus || ''}
                onChange={(e) => setFocus(e.target.value)}
              />
              <div className="row between">
                <small>{desk.list.length === 1 ? desk.current.name : '/draw'}</small>
                <button
                  className="primary"
                  disabled={busy || !!desk.reason}
                  onClick={() => desk.generate(focus || '')}
                >
                  {item ? '重新提取并绘制' : '绘制插画'}
                </button>
              </div>
              <small>提取画面和生成图片可能分别计费。</small>
            </>
          )}
        </>
      )}
    </section>
  );
}
