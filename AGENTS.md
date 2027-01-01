# 剧情插画插件

本目录独立维护。运行 `node --test tests/*.test.mjs` 与 `node tools/build.mjs`，使用 [宿主验收](tests/acceptance.md) 检查安装包。构建与单测无需相邻的 SR 源码。

- `DrawCommand.tsx` 在 `composer.button` 无界面地持有会话级命令、取消信号与未保存回执。命令先请求展开本包的插画组件，受理后才开始绘制。进度和结果只在伴随栏展示。`Illustrations.tsx` 按平台传入的 runId 读取和显示插画。逐轮实例可随滚动释放，挂载和可见性变更只允许读取数据。图片选择归每一轮独立管理，预览与组件共享所选版本。将参数说明与重画操作放在「更多」中。弹窗内的提示词、生成参数和配置选项直接列出，长内容滚动浏览。伴随栏的主题、标题、圆角与加载反馈遵循行动建议的视觉规范。
- 新绘和重新构图通过 `agent.execute({agentId, threadId: 'main', input, tag: 'illustration-scene'}, {signal})` 取景。宿主按预设重新准备上下文，插件只提交本次取景指令。仅接受 `finishReason === 'stop'` 且非空的完整结果。复画与改词重画直接使用快照。仅在用户操作后请求模型，不自动重试计费请求。
- 任务信号由舞台的命令组件持有，显式取消、删除目标轮次或卸载组件时终止。主线生成时 `disabledReason` 改变会重新注册命令，注册信号不能替代绘制任务信号。
- 兼容已有插件 ID、配置和各轮插画记录。修改持久化结构时补充旧数据读取、并发追加与失败恢复测试。

清单 0.4 使用 pages.settings。宿主使用前端 SDK 0.6.0 和 Frame 16。会话快照只提供 thread 和 runtimeConfig 等视图，事件、轮次数据、模型、推理、媒体和素材分别由对应 Hook 绑定。插件不注册服务端 Hook。
