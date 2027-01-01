import React, { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { useSRSession, useSRRunAPI, type StoryRunAsideProps } from '@sillyrealms/sdk';
import useDesk from './useDesk.js';
import Choice from './Choice.tsx';
import Job from './Job.tsx';
import ImageViewer from './ImageViewer.tsx';
import drawing from './drawing.js';
import versions from './versions.js';
import styles from './styles.js';
import PanelTitle from './PanelTitle.tsx';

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
        <div className="stack draw-form">
          <div className="row between">
            <PanelTitle>{item ? '重新构图' : '为这一幕配图'}</PanelTitle>
            {item && <button onClick={() => setFocus(null)}>取消</button>}
          </div>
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
        </div>
      )}
    </section>
  );
}
