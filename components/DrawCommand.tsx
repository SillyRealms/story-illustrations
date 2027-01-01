import { useLayoutEffect, useRef, useState } from 'react';
import {
  useSRSession,
  useSRSessionEvents,
  useSRRunAPI,
  useSRPlugin,
  useSRAgentAPI,
  useSRModelConfigAPI,
  useSRCapabilityAPI,
  useSRCommand,
  useSRUI,
} from '@sillyrealms/sdk';
import useDesk from './useDesk.js';
import profiles from './profiles.js';
import drawing from './drawing.js';
// Only this one stage-level owner holds a command, a model request or an unsaved receipt.
export default function DrawCommand() {
  const ui = useSRUI();
  const session = useSRSession(),
    events = useSRSessionEvents(),
    runs = useSRRunAPI(),
    { pluginData: data } = useSRPlugin();
  const models = useSRModelConfigAPI(),
    agent = useSRAgentAPI(),
    capabilities = useSRCapabilityAPI();
  const live = useRef(session),
    active = useRef(null);
  const [catalog, setCatalog] = useState(null),
    [choice, select] = useState('');
  const [failed, fail] = useState(false),
    [refresh, reload] = useState(0);
  const [job, setJob] = useState(null);
  const { publish } = useDesk();
  const runId = session.thread.latestRunId;
  const current = catalog?.profiles.find((p) => p.id === (choice || catalog.defaultProfileId));
  const reason = job?.pending
    ? '请先保存已生成的插画'
    : !runId || session.thread.status !== 'idle'
      ? '请等待主线剧情完成'
      : failed
        ? '读取配置失败，请重新载入'
        : !catalog
          ? '正在读取配置'
          : !current
            ? '请先在剧情插画设置中保存并选择配置'
            : undefined;
  useLayoutEffect(() => {
    live.current = session;
    if (job?.draft && session.thread.latestRunId !== job.runId)
      setJob({ runId: job.runId, message: '主线已变化，本次编辑已结束。' });
  }, [session, job?.draft]);
  useLayoutEffect(() => {
    let mounted = true;
    fail(false);
    profiles
      .read(data)
      .then((row) => {
        if (mounted) setCatalog(row.value);
      })
      .catch(() => {
        if (mounted) fail(true);
      });
    return () => {
      mounted = false;
    };
  }, [data, refresh]);
  useLayoutEffect(() => {
    const off = events.subscribe(['run.deleted'], ({ data: event }) => {
      if (event.threadId !== 'main') return;
      if (active.current?.runId === event.deletedRunId) {
        active.current.controller.abort();
        active.current = null;
      }
      setJob((old) => (old?.runId === event.deletedRunId ? null : old));
    });
    return () => {
      off();
      active.current?.controller.abort();
      active.current = null;
      publish(null);
    };
  }, [events]);
  function start(request, retry = false) {
    const id = request.runId;
    if (
      active.current ||
      (!retry && (job?.pending || id !== live.current.thread.latestRunId || live.current.thread.status !== 'idle'))
    )
      return;
    // A new turn can re-register /draw with another disabledReason while this drawing is in flight.
    // The stage owns the job until explicit cancellation, deletion of the original turn or unmount.
    const task = { runId: id, controller: new AbortController() };
    active.current = task;
    const { signal } = task.controller;
    const progress = (phase) => {
      if (active.current === task) setJob({ runId: id, phase });
    };
    progress('正在准备');
    const work = retry
      ? drawing.save(runs, request, signal, progress)
      : drawing.draw(
          { session: live.current, currentSession: () => live.current, runs, data, models, agent, capabilities },
          request,
          signal,
          progress
        );
    work
      .catch((error) => ({ message: error.message || '绘制失败，请检查连接。' }))
      .then((result) => {
        if (active.current !== task) return;
        active.current = null;
        setJob(
          signal.aborted
            ? { runId: id, message: '任务已停止，已提交的请求可能计费。' }
            : { runId: id, ...result }
        );
      });
  }
  function generate(focus) {
    if (!reason) start({ runId, focus: focus.trim(), profileId: current.id });
  }
  useSRCommand({
    id: 'draw',
    title: '叙事插图',
    description: '读取主线设定和最新剧情，提取一个镜头并生成插画，可能计费',
    placeholder: '镜头要求（可选）',
    disabledReason: reason,
    execute({ rawArgs }) {
      const result = ui.reveal('illustrations');
      if (result === 'narrow') throw Error('阅读区太窄，请收起侧栏或加宽窗口后再绘制。');
      if (result !== 'accepted') throw Error('请先在会话组件中启用「剧情插画」。');
      if (active.current) return;
      generate(rawArgs);
    },
  });
  const desk = {
    job,
    current,
    select,
    reason,
    failed,
    list: catalog?.profiles || [],
    reload: () => reload((v) => v + 1),
    disabled: !!job?.phase || !!job?.pending || !runId || session.thread.status !== 'idle',
    start,
    generate,
    cancel: () => active.current?.controller.abort(),
    retry: () => start(job.pending, true),
    dismiss: () => setJob(null),
    patch: (fields) => setJob((old) => (old?.draft ? { ...old, fields: { ...old.fields, ...fields } } : old)),
    edit: (draft) => setJob({ runId, draft }),
  };
  useLayoutEffect(() => {
    publish(desk);
  }, [job, catalog, current, runId, reason, failed, session.thread.status]);
  return null;
}
