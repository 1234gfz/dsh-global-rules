/**
 * global-rules — Client 半边:设置面板里的「全局规则」页。
 *
 * 注册到 settings.section(设置页)与 settings.section.icon(导航图标)。
 * 读写走 Host 的 /api/global-rules,路径用文档相对形式,子路径部署也成立。
 *
 * 页面只编辑一个文件:`$DSH_HOME/AGENTS.md`。
 * 这个文件由官方的 agent-instructions 插件读取,改动下一轮立即生效。
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-global-rules',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const React = require('react')

    /** 本插件样式归属 id:必须等于模块注册 id(loader entry 名)。 */
    const STYLE_OWNER_ID = '@local/dsh-global-rules'
    const SECTION_ID = 'global-rules'
    const NS = 'global-rules'

    const AGENTS_TEMPLATE = [
      '# 用户全局指令',
      '',
      '<!-- 这个文件由 Harness 的 agent-instructions 插件读取，对所有会话生效。 -->',
      '',
    ].join('\n')

    /** 「压缩与记忆」的起稿模板：只给方向，把具体判断留给模型。 */
    const MEMORY_TEMPLATE = [
      '## 压缩与记忆',
      '',
      '压缩不是归档，而是一次睡眠式的记忆整理：让内容更清晰、更有重点，而不是原样搬短。',
      '',
      '篇幅跟重要性走，不跟原文长度走。你自己说过的话和用户说的一样重要——你的判断、方案、走过的弯路同样值得留下，不要只保留用户的发言。',
      '',
      '把碎片整理成认知：合并重复，提炼可复用的经验，分清临时状态和长期结论。',
      '',
      '但有些东西无论怎么压缩都不能省：还没做完的事、悬而未决的问题、用户明确要求过的目标，必须显式列出来。',
      '',
      '事实原样，理解可以演化。',
      '',
    ].join('\n')

    const SNIPPETS = {
      style: {
        zh: ['## 回答风格', '', '- 中文回答，简洁直接', '- 先给结论，再给理由', '- 不确定时明说，不要编造', ''].join('\n'),
        en: ['## Answering style', '', '- Be concise and direct', '- Conclusion first, then reasoning', '- Say so when unsure; never invent', ''].join('\n'),
      },
      code: {
        zh: ['## 代码习惯', '', '- 注释用中文', '- 改之前先读现有实现，保持风格一致', '- 不要为了小改动引入新依赖', ''].join('\n'),
        en: ['## Coding habits', '', '- Write comments in Chinese', '- Read the existing implementation first and match its style', '- Do not add dependencies for small changes', ''].join('\n'),
      },
      safety: {
        zh: ['## 安全边界', '', '- 删除或覆盖文件前先确认', '- 涉及外发、推送、发布的动作先说明再执行', ''].join('\n'),
        en: ['## Safety boundaries', '', '- Confirm before deleting or overwriting files', '- Explain before sending, pushing or publishing anything', ''].join('\n'),
      },
    }

    const zh = {
      title: '全局规则',
      description: '写在这里的内容会进入每一轮对话，对所有项目和会话生效。改完保存，下一轮立刻生效，不用重启。',

      active: '已生效',
      unsaved: '有未保存的修改',
      loadError: '读取失败',
      saveError: '保存失败',
      refresh: '重新读取',

      fileTitle: 'AGENTS.md',
      fileTag: '官方指令文件',
      fileDesc: '这是 Harness 的官方指令文件，由 agent-instructions 插件读取并注入。你也可以直接在文件系统里编辑它，效果一样。',
      missing: '文件还不存在，点「创建模板」开始写。',
      create: '创建模板',
      size: '大小',
      limit: '上限',
      overLimit: '已超过上限，超出的部分会被截断',
      modified: '最后修改',
      chars: '字符',

      chipsLabel: '快速插入',
      snippetStyle: '回答风格',
      snippetCode: '代码习惯',
      snippetSafety: '安全边界',

      placeholder: '在这里写你对 AI 的全局要求，例如：\n- 回答用中文，简洁直接，不要客套话\n- 先给结论，再给理由\n- 不确定时明说，不要编造\n- 删除或覆盖文件前先确认\n- 代码注释用中文',
      save: '保存',
      revert: '还原',
      clear: '清空',
      saving: '保存中…',
      saved: '已保存，下一轮对话生效',
      path: '存储位置',
      retry: '重试',
      shortcut: 'Ctrl+S 可直接保存',
      loading: '读取中…',

      /* 页签 */
      tabAgents: '全局指令',
      tabMemory: '压缩与记忆',

      /* 压缩与记忆页 */
      memDesc: '这一段以 system prompt 段落的形式注入，用来指导 AI 在压缩上下文时如何取舍、如何整理记忆。与 AGENTS.md 独立，可单独开关。',
      memTitle: '压缩与记忆',
      memTag: '系统提示词',
      memSection: '注入位置',
      memOn: '已启用',
      memOff: '已停用',
      memToggle: '启用这段提示词',
      memToggleHint: '关掉后这一段不会注入，下一轮立即生效，不用重载插件。',
      memEmpty: '还没有写内容。点「载入模板」开始，或者自己写。',
      memTemplate: '载入模板',
      memPlaceholder: '写你希望 AI 在压缩上下文时遵守的规则，例如：\n- 篇幅跟重要性走，不跟原文长度走\n- 事实原样保留，理解可以演化',
    }

    const en = {
      title: 'Global rules',
      description: 'Anything written here goes into every turn, for all projects and sessions. Save and it takes effect on the next turn — no restart needed.',

      active: 'In effect',
      unsaved: 'Unsaved changes',
      loadError: 'Failed to load',
      saveError: 'Failed to save',
      refresh: 'Reload',

      fileTitle: 'AGENTS.md',
      fileTag: 'official instructions',
      fileDesc: 'The official instruction file, read and injected by the agent-instructions plugin. You can edit it directly on disk with the same effect.',
      missing: 'The file does not exist yet. Create a template to start.',
      create: 'Create template',
      size: 'size',
      limit: 'limit',
      overLimit: 'Over the limit — the excess will be truncated',
      modified: 'Last modified',
      chars: 'chars',

      chipsLabel: 'Insert',
      snippetStyle: 'Answering style',
      snippetCode: 'Coding habits',
      snippetSafety: 'Safety',

      placeholder: 'Write your standing instructions, for example:\n- Answer in Chinese, short and direct, no pleasantries\n- Conclusion first, then reasoning\n- Say so when unsure; never invent\n- Confirm before deleting or overwriting files\n- Write code comments in Chinese',
      save: 'Save',
      revert: 'Revert',
      clear: 'Clear',
      saving: 'Saving…',
      saved: 'Saved — takes effect on the next turn',
      path: 'Stored at',
      retry: 'Retry',
      shortcut: 'Ctrl+S saves',
      loading: 'Loading…',

      tabAgents: 'Instructions',
      tabMemory: 'Compression',

      memDesc: 'Injected as a system prompt section. It tells the AI how to weigh and reorganise information when it compresses context. Independent from AGENTS.md, with its own switch.',
      memTitle: 'Compression & memory',
      memTag: 'system prompt',
      memSection: 'Injected at',
      memOn: 'Enabled',
      memOff: 'Disabled',
      memToggle: 'Enable this section',
      memToggleHint: 'When off, this section is not injected. Takes effect on the next turn — no reload.',
      memEmpty: 'Nothing written yet. Load the template to start, or write your own.',
      memTemplate: 'Load template',
      memPlaceholder: 'Write what the AI should follow when compressing context, for example:\n- Spend space by importance, not by source length\n- Facts stay verbatim; understanding may evolve',
    }

    const P = '.global-rules-panel'
    const CSS = [
      P + '{display:flex;flex-direction:column;gap:14px;font-size:13px;color:var(--dsw-alias-label-primary)}',

      /* 页头 */
      P + ' .gr-head{display:flex;flex-direction:column;gap:6px}',
      P + ' .gr-title-row{display:flex;align-items:center;gap:9px;flex-wrap:wrap}',
      P + ' .gr-head-icon{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-brand-primary)}',
      P + ' .gr-title{font-size:15px;font-weight:600;line-height:1.3;margin:0}',
      P + ' .gr-pill{display:inline-flex;align-items:center;gap:5px;padding:1px 8px;border-radius:999px;font-size:11px;line-height:1.7;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1)}',
      P + ' .gr-pill .gr-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary)}',
      P + ' .gr-pill.dirty{color:var(--dsw-alias-state-warn-primary);border-color:var(--dsw-alias-state-warn-primary)}',
      P + ' .gr-pill.dirty .gr-dot{background:var(--dsw-alias-state-warn-primary)}',
      P + ' .gr-sub{font-size:12px;line-height:1.7;color:var(--dsw-alias-label-secondary);max-width:66em;margin:0}',

      /* 提示条 */
      P + ' .gr-banner{padding:8px 12px;border-radius:9px;font-size:12px;line-height:1.6;border:1px solid var(--dsw-alias-border-l1);border-left-width:3px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary)}',
      P + ' .gr-banner.ok{border-left-color:var(--dsw-alias-state-success-primary);color:var(--dsw-alias-state-success-primary)}',
      P + ' .gr-banner.bad{border-left-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}',
      P + ' .gr-banner.warn{border-left-color:var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-primary)}',

      /* 卡片 */
      P + ' .gr-card{display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}',
      P + ' .gr-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2)}',
      P + ' .gr-file{display:flex;align-items:baseline;gap:8px;min-width:0}',
      P + ' .gr-file-name{font-size:13px;font-weight:600;white-space:nowrap}',
      P + ' .gr-file-tag{font-size:10px;color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);border-radius:999px;padding:1px 8px;white-space:nowrap}',
      P + ' .gr-limit{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
      P + ' .gr-head-right{display:flex;align-items:center;gap:8px;flex:none}',
      P + ' .gr-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border-radius:6px;border:1px solid transparent;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:background .12s ease,color .12s ease,border-color .12s ease}',
      P + ' .gr-icon-btn:hover:not(:disabled){background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary)}',
      P + ' .gr-icon-btn:disabled{opacity:.4;cursor:default}',

      /* 片段 chips */
      P + ' .gr-chips{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 14px;border-bottom:1px solid var(--dsw-alias-border-l1)}',
      P + ' .gr-chips-label{font-size:11px;color:var(--dsw-alias-label-secondary)}',
      P + ' .gr-chip{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 10px;border-radius:999px;font-size:11px;font-family:inherit;cursor:pointer;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);transition:border-color .12s ease,color .12s ease}',
      P + ' .gr-chip:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
      P + ' .gr-chip:disabled{opacity:.5;cursor:default}',

      /* 编辑器 */
      P + ' textarea{display:block;width:100%;box-sizing:border-box;min-height:300px;resize:vertical;margin:0;padding:12px 14px;border:0;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Courier New",monospace;font-size:12.5px;line-height:1.75;outline:none;tab-size:2}',
      P + ' textarea:focus{box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary)}',
      P + ' textarea::placeholder{color:var(--dsw-alias-label-secondary);opacity:.7}',

      /* 底部工具条 */
      P + ' .gr-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:9px 14px;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2)}',
      P + ' .gr-stats{display:flex;align-items:center;gap:10px;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
      P + ' .gr-meter{width:66px;height:5px;border-radius:999px;overflow:hidden;background:var(--dsw-alias-border-l1)}',
      P + ' .gr-meter>i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary);transition:width .15s ease}',
      P + ' .gr-meter.warn>i{background:var(--dsw-alias-state-warn-primary)}',
      P + ' .gr-actions{display:flex;align-items:center;gap:8px}',
      P + ' .gr-bytes{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
      P + ' .gr-bytes.warn{color:var(--dsw-alias-state-warn-primary)}',

      /* 按钮 */
      P + ' .gr-btn{height:28px;padding:0 14px;border-radius:7px;font-size:12.5px;font-family:inherit;cursor:pointer;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);transition:border-color .12s ease,background .12s ease}',
      P + ' .gr-btn:hover:not(:disabled){border-color:var(--dsw-alias-brand-primary)}',
      P + ' .gr-btn:disabled{opacity:.45;cursor:default}',
      P + ' .gr-btn.primary{background:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary));border-color:var(--dsw-alias-button-primary-fill,var(--dsw-alias-brand-primary));color:var(--dsw-alias-label-primary-foreground,var(--dsw-alias-bg-base));font-weight:500}',
      P + ' .gr-btn.primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover,var(--dsw-alias-brand-primary));border-color:var(--dsw-alias-button-primary-hover,var(--dsw-alias-brand-primary))}',

      /* 页脚 */
      P + ' .gr-foot{display:flex;align-items:center;gap:16px;flex-wrap:wrap;font-size:11px;color:var(--dsw-alias-label-secondary)}',
      P + ' .gr-foot code{font-size:11px;color:var(--dsw-alias-label-secondary);word-break:break-all}',

      /* 页签 */
      P + ' .gr-tabs{display:flex;align-items:center;gap:2px;border-bottom:1px solid var(--dsw-alias-border-l1);margin:2px 0 -2px}',
      P + ' .gr-tab{position:relative;height:32px;padding:0 12px;border:0;background:transparent;font-family:inherit;font-size:12.5px;color:var(--dsw-alias-label-secondary);cursor:pointer;transition:color .12s ease}',
      P + ' .gr-tab:hover:not(:disabled){color:var(--dsw-alias-label-primary)}',
      P + ' .gr-tab:disabled{cursor:default;opacity:.6}',
      P + ' .gr-tab.on{color:var(--dsw-alias-label-primary);font-weight:500}',
      P + ' .gr-tab.on::after{content:"";position:absolute;left:8px;right:8px;bottom:-1px;height:2px;border-radius:2px;background:var(--dsw-alias-brand-primary)}',

      /* 开关 */
      P + ' .gr-switch{position:relative;display:inline-flex;align-items:center;gap:8px;font-size:12px;color:var(--dsw-alias-label-secondary);cursor:pointer;user-select:none}',
      P + ' .gr-switch input{position:absolute;opacity:0;width:0;height:0}',
      P + ' .gr-switch .gr-track{position:relative;width:34px;height:19px;border-radius:999px;background:var(--dsw-alias-border-l1);transition:background .15s ease;flex:none}',
      P + ' .gr-switch .gr-track::after{content:"";position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;background:var(--dsw-alias-bg-base);box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .15s ease}',
      P + ' .gr-switch input:checked + .gr-track{background:var(--dsw-alias-brand-primary)}',
      P + ' .gr-switch input:checked + .gr-track::after{transform:translateX(15px)}',
      P + ' .gr-switch input:focus-visible + .gr-track{box-shadow:0 0 0 2px var(--dsw-alias-brand-primary)}',
      P + ' .gr-switch input:disabled + .gr-track{opacity:.5}',
    ]

    /** 站内 API 地址:用文档 base 解析,子路径部署时也落在同一前缀下。 */
    function apiUrl(target) {
      try {
        const doc = typeof document === 'undefined' ? null : document
        const base = doc && typeof doc.baseURI === 'string' && doc.baseURI.length > 0
          ? doc.baseURI
          : (typeof location === 'undefined' ? '' : location.href)
        const suffix = target ? '/' + target : ''
        return new URL('api/global-rules' + suffix, base || 'http://localhost/').toString()
      } catch {
        return 'api/global-rules' + (target ? '/' + target : '')
      }
    }

    async function request(options, target) {
      const res = await fetch(apiUrl(target), Object.assign({ headers: { Accept: 'application/json' } }, options))
      const text = await res.text()
      let data
      try {
        data = JSON.parse(text)
      } catch {
        throw new Error('HTTP ' + res.status + '（返回的不是 JSON，可能是路由没挂上）')
      }
      if (!res.ok || (data && data.ok === false)) {
        throw new Error((data && data.error) || 'HTTP ' + res.status)
      }
      return data
    }

    /** 与 Host 的 Buffer.byteLength 对齐的 UTF-8 字节数。 */
    function byteLength(text) {
      let bytes = 0
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if (code < 0x80) bytes += 1
        else if (code < 0x800) bytes += 2
        else if (code >= 0xd800 && code <= 0xdbff) { bytes += 4; i += 1 }
        else bytes += 3
      }
      return bytes
    }

    function bytesLabel(n) {
      if (typeof n !== 'number' || !Number.isFinite(n)) return '0 B'
      if (n < 1024) return n + ' B'
      return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' KB'
    }

    function emptyFile() {
      return { content: '', path: '', exists: false, bytes: 0, updatedAt: '', maxBytes: 0 }
    }

    function emptyMemory() {
      return { text: '', enabled: true, path: '', exists: false, bytes: 0, updatedAt: '', section: { name: '', order: 0 } }
    }

    function GlobalRulesPanel(props) {
      const t = props.t

      const [tab, setTab] = React.useState('agents')

      const [file, setFile] = React.useState(emptyFile())
      const [draft, setDraft] = React.useState('')
      const [busy, setBusy] = React.useState('')
      const [error, setError] = React.useState('')
      const [notice, setNotice] = React.useState('')

      const [memory, setMemory] = React.useState(emptyMemory())
      const [memoryDraft, setMemoryDraft] = React.useState('')
      const [memoryEnabled, setMemoryEnabled] = React.useState(true)

      const applySnapshot = React.useCallback((data) => {
        const agents = data && data.agents && typeof data.agents === 'object' ? data.agents : emptyFile()
        const next = {
          content: typeof agents.content === 'string' ? agents.content : '',
          path: typeof agents.path === 'string' ? agents.path : '',
          exists: agents.exists === true,
          bytes: typeof agents.bytes === 'number' ? agents.bytes : 0,
          updatedAt: typeof agents.updatedAt === 'string' ? agents.updatedAt : '',
          maxBytes: typeof agents.maxBytes === 'number' ? agents.maxBytes : 0,
        }
        setFile(next)
        setDraft(next.content)

        const mem = data && data.memory && typeof data.memory === 'object' ? data.memory : emptyMemory()
        const nextMemory = {
          text: typeof mem.text === 'string' ? mem.text : '',
          enabled: mem.enabled !== false,
          path: typeof mem.path === 'string' ? mem.path : '',
          exists: mem.exists === true,
          bytes: typeof mem.bytes === 'number' ? mem.bytes : 0,
          updatedAt: typeof mem.updatedAt === 'string' ? mem.updatedAt : '',
          section: mem.section && typeof mem.section === 'object'
            ? { name: String(mem.section.name || ''), order: Number(mem.section.order) || 0 }
            : { name: '', order: 0 },
        }
        setMemory(nextMemory)
        setMemoryDraft(nextMemory.text)
        setMemoryEnabled(nextMemory.enabled)
      }, [])

      const load = React.useCallback(async () => {
        setBusy('load')
        setError('')
        try {
          applySnapshot(await request({ method: 'GET' }))
        } catch (e) {
          setError(t('loadError') + ': ' + String((e && e.message) || e))
        } finally {
          setBusy('')
        }
      }, [applySnapshot, t])

      React.useEffect(() => { load() }, [load])

      const dirty = draft !== file.content
      const memoryDirty = memoryDraft !== memory.text || memoryEnabled !== memory.enabled
      const anyDirty = dirty || memoryDirty

      const save = React.useCallback(async () => {
        setBusy('save')
        setError('')
        setNotice('')
        try {
          applySnapshot(await request({
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8', Accept: 'application/json' },
            body: JSON.stringify({ content: draft }),
          }))
          setNotice(t('saved'))
        } catch (e) {
          setError(t('saveError') + ': ' + String((e && e.message) || e))
        } finally {
          setBusy('')
        }
      }, [draft, applySnapshot, t])

      const saveMemory = React.useCallback(async () => {
        setBusy('memory')
        setError('')
        setNotice('')
        try {
          applySnapshot(await request({
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8', Accept: 'application/json' },
            body: JSON.stringify({ text: memoryDraft, enabled: memoryEnabled }),
          }, 'memory'))
          setNotice(t('saved'))
        } catch (e) {
          setError(t('saveError') + ': ' + String((e && e.message) || e))
        } finally {
          setBusy('')
        }
      }, [memoryDraft, memoryEnabled, applySnapshot, t])

      const onKeyDown = (e) => {
        if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
          e.preventDefault()
          if (busy !== '') return
          if (tab === 'memory' ? memoryDirty : dirty) (tab === 'memory' ? saveMemory : save)()
        }
      }

      const insertSnippet = (key) => {
        const pack = SNIPPETS[key]
        if (!pack) return
        const snippet = pack.zh
        const base = draft.replace(/[ \t]*\n*$/, '')
        setDraft(base === '' ? snippet : base + '\n\n' + snippet)
        setNotice('')
      }

      const draftBytes = byteLength(draft)
      const overLimit = file.maxBytes > 0 && draftBytes > file.maxBytes
      const ratio = file.maxBytes > 0 ? Math.min(1, draftBytes / file.maxBytes) : 0

      const memoryBytes = byteLength(memoryDraft)
      const memoryEmpty = memoryDraft.trim() === ''

      const pill = busy === 'load'
        ? { cls: '', label: t('loading') }
        : anyDirty
          ? { cls: ' dirty', label: t('unsaved') }
          : { cls: '', label: t('active') }

      const tabs = React.createElement('div', { className: 'gr-tabs', role: 'tablist' },
        React.createElement('button', {
          type: 'button', role: 'tab', 'aria-selected': tab === 'agents',
          className: 'gr-tab' + (tab === 'agents' ? ' on' : ''),
          disabled: busy === 'load',
          onClick: () => { setTab('agents'); setError(''); setNotice('') },
        }, t('tabAgents')),
        React.createElement('button', {
          type: 'button', role: 'tab', 'aria-selected': tab === 'memory',
          className: 'gr-tab' + (tab === 'memory' ? ' on' : ''),
          disabled: busy === 'load',
          onClick: () => { setTab('memory'); setError(''); setNotice('') },
        }, t('tabMemory')),
      )

      const agentsBlock = React.createElement('div', { className: 'gr-card' },
        React.createElement('div', { className: 'gr-card-head' },
          React.createElement('div', { className: 'gr-file' },
            React.createElement('span', { className: 'gr-file-name' }, t('fileTitle')),
            React.createElement('span', { className: 'gr-file-tag' }, t('fileTag')),
          ),
          React.createElement('div', { className: 'gr-head-right' },
            React.createElement('span', { className: 'gr-limit' },
              t('limit') + ' ' + bytesLabel(file.maxBytes)),
            React.createElement('button', {
              type: 'button', className: 'gr-icon-btn', title: t('refresh'),
              'aria-label': t('refresh'), disabled: busy !== '',
              onClick: load,
            },
              React.createElement('svg', {
                width: 13, height: 13, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
                strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
              },
                React.createElement('path', { d: 'M21 12a9 9 0 1 1-2.6-6.4' }),
                React.createElement('path', { d: 'M21 3v6h-6' }),
              ),
            ),
          ),
        ),

        React.createElement('div', { className: 'gr-chips' },
          React.createElement('span', { className: 'gr-chips-label' }, t('chipsLabel')),
          React.createElement('button', {
            type: 'button', className: 'gr-chip', disabled: busy !== '',
            onClick: () => insertSnippet('style'),
          }, t('snippetStyle')),
          React.createElement('button', {
            type: 'button', className: 'gr-chip', disabled: busy !== '',
            onClick: () => insertSnippet('code'),
          }, t('snippetCode')),
          React.createElement('button', {
            type: 'button', className: 'gr-chip', disabled: busy !== '',
            onClick: () => insertSnippet('safety'),
          }, t('snippetSafety')),
        ),

        React.createElement('textarea', {
          className: 'gr-textarea',
          value: draft,
          placeholder: t('placeholder'),
          spellCheck: false,
          'aria-label': t('fileTitle'),
          onChange: (e) => { setDraft(e.target.value); setNotice('') },
          onKeyDown,
        }),

        React.createElement('div', { className: 'gr-bar' },
          React.createElement('div', { className: 'gr-stats' },
            React.createElement('span', null, draft.length + ' ' + t('chars')),
            React.createElement('span', { className: 'gr-meter' + (overLimit ? ' warn' : '') },
              React.createElement('i', { style: { width: Math.round(ratio * 100) + '%' } })),
            React.createElement('span', { className: 'gr-bytes' + (overLimit ? ' warn' : '') },
              bytesLabel(draftBytes) + ' / ' + bytesLabel(file.maxBytes)),
          ),
          React.createElement('div', { className: 'gr-actions' },
            React.createElement('button', {
              type: 'button', className: 'gr-btn', disabled: busy !== '' || draft === '',
              onClick: () => { setDraft(''); setNotice('') },
            }, t('clear')),
            React.createElement('button', {
              type: 'button', className: 'gr-btn', disabled: busy !== '' || !dirty,
              onClick: () => { setDraft(file.content); setError(''); setNotice('') },
            }, t('revert')),
            React.createElement('button', {
              type: 'button', className: 'gr-btn primary', disabled: busy !== '' || !dirty,
              onClick: save,
            }, busy === 'save' ? t('saving') : t('save')),
          ),
        ),
      )

      const memoryBlock = React.createElement('div', { className: 'gr-card' },
        React.createElement('div', { className: 'gr-card-head' },
          React.createElement('div', { className: 'gr-file' },
            React.createElement('span', { className: 'gr-file-name' }, t('memTitle')),
            React.createElement('span', { className: 'gr-file-tag' }, t('memTag')),
          ),
          React.createElement('div', { className: 'gr-head-right' },
            React.createElement('label', { className: 'gr-switch' },
              React.createElement('input', {
                type: 'checkbox',
                checked: memoryEnabled,
                disabled: busy !== '',
                'aria-label': t('memToggle'),
                onChange: (e) => { setMemoryEnabled(e.target.checked); setNotice('') },
              }),
              React.createElement('span', { className: 'gr-track' }),
              React.createElement('span', null, memoryEnabled ? t('memOn') : t('memOff')),
            ),
            React.createElement('button', {
              type: 'button', className: 'gr-icon-btn', title: t('refresh'),
              'aria-label': t('refresh'), disabled: busy !== '',
              onClick: load,
            },
              React.createElement('svg', {
                width: 13, height: 13, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
                strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
              },
                React.createElement('path', { d: 'M21 12a9 9 0 1 1-2.6-6.4' }),
                React.createElement('path', { d: 'M21 3v6h-6' }),
              ),
            ),
          ),
        ),

        React.createElement('div', { className: 'gr-chips' },
          React.createElement('span', { className: 'gr-chips-label' }, t('memSection')),
          memory.section.name !== ''
            ? React.createElement('span', { className: 'gr-chip', style: { cursor: 'default' } },
                memory.section.name + ' · order ' + memory.section.order)
            : null,
          React.createElement('button', {
            type: 'button', className: 'gr-chip', disabled: busy !== '',
            onClick: () => { setMemoryDraft(MEMORY_TEMPLATE); setNotice('') },
          }, t('memTemplate')),
        ),

        React.createElement('textarea', {
          className: 'gr-textarea',
          value: memoryDraft,
          placeholder: t('memPlaceholder'),
          spellCheck: false,
          'aria-label': t('memTitle'),
          onChange: (e) => { setMemoryDraft(e.target.value); setNotice('') },
          onKeyDown,
        }),

        React.createElement('div', { className: 'gr-bar' },
          React.createElement('div', { className: 'gr-stats' },
            React.createElement('span', null, memoryDraft.length + ' ' + t('chars')),
            React.createElement('span', { className: 'gr-bytes' }, bytesLabel(memoryBytes)),
          ),
          React.createElement('div', { className: 'gr-actions' },
            React.createElement('button', {
              type: 'button', className: 'gr-btn', disabled: busy !== '' || memoryDraft === '',
              onClick: () => { setMemoryDraft(''); setNotice('') },
            }, t('clear')),
            React.createElement('button', {
              type: 'button', className: 'gr-btn', disabled: busy !== '' || !memoryDirty,
              onClick: () => { setMemoryDraft(memory.text); setMemoryEnabled(memory.enabled); setError(''); setNotice('') },
            }, t('revert')),
            React.createElement('button', {
              type: 'button', className: 'gr-btn primary', disabled: busy !== '' || !memoryDirty,
              onClick: saveMemory,
            }, busy === 'memory' ? t('saving') : t('save')),
          ),
        ),
      )

      return React.createElement('div', { className: 'global-rules-panel' },

        React.createElement('div', { className: 'gr-head' },
          React.createElement('div', { className: 'gr-title-row' },
            React.createElement('span', { className: 'gr-head-icon' },
              React.createElement('svg', {
                width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
                strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
              },
                React.createElement('path', { d: 'M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-8l-4.5 3.5V6a1.5 1.5 0 0 1 1.5-1.5Z' }),
                React.createElement('path', { d: 'M8.5 8.5h7M8.5 12h4.5' }),
              ),
            ),
            React.createElement('h2', { className: 'gr-title' }, t('title')),
            React.createElement('span', { className: 'gr-pill' + pill.cls },
              React.createElement('i', { className: 'gr-dot' }),
              pill.label,
            ),
          ),
          React.createElement('p', { className: 'gr-sub' }, t('description')),
        ),

        tabs,

        error !== '' ? React.createElement('div', { className: 'gr-banner bad' }, error) : null,
        notice !== '' ? React.createElement('div', { className: 'gr-banner ok' }, notice) : null,

        tab === 'memory' ? memoryBlock : agentsBlock,

        tab === 'memory'
          ? (memoryEmpty ? React.createElement('div', { className: 'gr-banner warn' }, t('memEmpty')) : null)
          : (!file.exists
              ? React.createElement('div', { className: 'gr-banner warn' },
                  t('missing') + ' ',
                  React.createElement('button', {
                    type: 'button', className: 'gr-chip', disabled: busy !== '',
                    onClick: () => { setDraft(AGENTS_TEMPLATE); setNotice('') },
                  }, t('create')),
                )
              : null),

        tab === 'memory'
          ? React.createElement('div', { className: 'gr-banner warn' }, t('memToggleHint'))
          : (overLimit ? React.createElement('div', { className: 'gr-banner warn' }, t('overLimit')) : null),

        React.createElement('div', { className: 'gr-foot' },
          React.createElement('span', null,
            t('modified') + ': ' + ((tab === 'memory' ? memory.updatedAt : file.updatedAt) === ''
              ? '—'
              : (tab === 'memory' ? memory.updatedAt : file.updatedAt))),
          (tab === 'memory' ? memory.path : file.path) !== ''
            ? React.createElement('span', null, t('path') + ': ',
                React.createElement('code', null, tab === 'memory' ? memory.path : file.path))
            : null,
          React.createElement('span', null, t('shortcut')),
        ),
      )
    }

    function SectionIcon(props) {
      const size = props && typeof props.size === 'number' && props.size > 0 ? props.size : 16
      return React.createElement('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        style: { opacity: props && props.active ? 1 : 0.75 },
      },
        React.createElement('path', { d: 'M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-8l-4.5 3.5V6a1.5 1.5 0 0 1 1.5-1.5Z' }),
        React.createElement('path', { d: 'M8.5 8.5h7M8.5 12h4.5' }),
      )
    }

    function createOwnedStyle(css) {
      const el = document.createElement('style')
      el.setAttribute('data-plugin', STYLE_OWNER_ID)
      el.textContent = Array.isArray(css) ? css.join('\n') : String(css)
      document.head.appendChild(el)
      return el
    }

    const inject = ['slots', 'locale']

    function apply(ctx) {
      const locale = ctx.get('locale')
      if (locale !== undefined) {
        ctx.effect(() => locale.register(NS, { zh, en }), 'global-rules: dictionaries')
      }
      const t = locale === undefined
        ? (key) => (zh[key] !== undefined ? zh[key] : key)
        : locale.bind(NS)

      const styleEl = createOwnedStyle(CSS)
      ctx.effect(() => () => { styleEl.remove() }, 'global-rules: styles')

      const slots = ctx.get('slots')
      if (slots === undefined) return

      slots.inject('settings.section', () => slots.register(
        { name: 'settings.section', id: SECTION_ID, order: 30, label: () => t('title') },
        () => React.createElement(GlobalRulesPanel, { t }),
      ))

      slots.inject('settings.section.icon', () => slots.register(
        { name: 'settings.section.icon', id: SECTION_ID, order: 30 },
        SectionIcon,
      ))
    }

    exports.apply = apply
    exports.inject = inject
    exports.__test = { apiUrl, NS, SECTION_ID, byteLength, SNIPPETS, MEMORY_TEMPLATE }
    return module.exports
  },
})
