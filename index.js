/**
 * global-rules — Host 半边。
 *
 * 两个数据面：
 *   1. `$DSH_HOME/AGENTS.md` —— 官方 agent-instructions 读取的用户全局指令。
 *      本插件只做读写，不参与注入。
 *   2. `$DSH_HOME/compression-memory.json` —— 本插件自己注册的 system prompt 段落，
 *      用来补充「压缩时如何取舍、如何整理记忆」的指导。
 *
 * 为什么第 2 项不覆盖 billion-context 的提示词：
 *   bili 的 `compress.prompts` / `promptPack` 都是「整段替换」，没有追加口子；
 *   而且它要求先开 `acknowledgePromptsRisk` 才认自定义文本。
 *   所以这里另起一段 system prompt —— bili 是透明代理，会把宿主装配好的
 *   system prompt 原样透传，模型在写摘要时两段都能看到，零冲突、零风险。
 */

import { homedir } from 'node:os'
import { join } from 'node:path'
import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'

export const inject = ['webServer', 'systemPrompt']

const ROUTE = '/api/global-rules'
const AGENTS_FILE = 'AGENTS.md'
const MEMORY_FILE = 'compression-memory.json'
const MAX_BODY = 512 * 1024
const DEFAULT_MAX_BYTES = 65536

/** 系统提示词段落的注册名与位置：排在交付物引用(9000)之后、结构化输出(9900)之前。 */
const MEMORY_SECTION_NAME = 'user:compression-memory'
const MEMORY_SECTION_ORDER = 9500

/** 「创建模板」按钮填进去的初始内容。 */
const AGENTS_TEMPLATE = [
  '# 用户全局指令',
  '',
  '<!-- 这个文件由 Harness 的 agent-instructions 插件读取，对所有会话生效。 -->',
  '',
].join('\n')

/** 压缩提示词的起稿模板：只给方向，把具体判断留给模型。 */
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

function dshHome() {
  return process.env.DSH_HOME || join(homedir(), '.dsh')
}

function agentsFile() {
  return join(dshHome(), AGENTS_FILE)
}

function memoryFile() {
  return join(dshHome(), MEMORY_FILE)
}

/** 原子写：先写临时文件再 rename，避免写一半留下残文件。 */
function atomicWrite(path, content) {
  mkdirSync(dshHome(), { recursive: true })
  const tmp = path + '.tmp-' + process.pid
  writeFileSync(tmp, content, 'utf8')
  renameSync(tmp, path)
}

/** 读当前 AGENTS.md。读失败一律回落成「空且不存在」，不能把面板拖垮。 */
function readAgents() {
  const path = agentsFile()
  try {
    const content = readFileSync(path, 'utf8')
    const stat = statSync(path)
    return {
      content,
      path,
      exists: true,
      bytes: Buffer.byteLength(content, 'utf8'),
      updatedAt: stat.mtime.toISOString(),
    }
  } catch {
    return { content: '', path, exists: false, bytes: 0, updatedAt: '' }
  }
}

function writeAgents(content) {
  atomicWrite(agentsFile(), content)
  return readAgents()
}

/**
 * 读压缩提示词状态。
 * 文件缺失或损坏时回落成「启用 + 空文本」——空文本段落会被 system prompt 丢弃，
 * 所以坏文件不会影响任何会话，只是这一段不生效。
 */
function readMemory() {
  const path = memoryFile()
  const empty = { text: '', enabled: true, path, exists: false, bytes: 0, updatedAt: '' }
  let raw
  let stat
  try {
    raw = readFileSync(path, 'utf8')
    stat = statSync(path)
  } catch {
    return empty
  }
  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ...empty, exists: true, updatedAt: stat.mtime.toISOString() }
  }
  if (parsed === null || typeof parsed !== 'object') {
    return { ...empty, exists: true, updatedAt: stat.mtime.toISOString() }
  }
  const text = typeof parsed.text === 'string' ? parsed.text : ''
  return {
    text,
    enabled: parsed.enabled !== false,
    path,
    exists: true,
    bytes: Buffer.byteLength(text, 'utf8'),
    updatedAt: stat.mtime.toISOString(),
  }
}

/** 合并写：只接受 text / enabled，其余字段丢弃。 */
function writeMemory(patch) {
  const current = readMemory()
  const next = {
    text: typeof patch.text === 'string' ? patch.text : current.text,
    enabled: typeof patch.enabled === 'boolean' ? patch.enabled : current.enabled,
    updatedAt: new Date().toISOString(),
  }
  atomicWrite(memoryFile(), JSON.stringify(next, null, 2) + '\n')
  return readMemory()
}

/** 注入给模型的文本：停用或空白时返回空串，system prompt 会自动丢弃空段落。 */
function buildMemoryText() {
  const state = readMemory()
  if (!state.enabled) return ''
  const body = state.text.trim()
  return body === '' ? '' : body
}

/**
 * 从 agent-instructions 的配置里读 maxBytes，让面板显示的预算和真实生效值一致。
 * 读不到就用内置默认值（与 dsh-base 的出厂配置相同）。
 */
function agentsBudget(ctx) {
  try {
    const editor = ctx.configEditor ?? ctx.get('configEditor')
    if (editor === undefined || typeof editor.configuration !== 'function') return DEFAULT_MAX_BYTES
    const rows = editor.configuration()
    for (const row of rows ?? []) {
      const id = row && row.entry ? row.entry.id : ''
      if (id !== 'agent-instructions' && !String(id).endsWith(':agent-instructions')) continue
      const merged = { ...(row.inherited ?? {}), ...(row.override ?? {}) }
      const value = merged.maxBytes
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) return value
    }
  } catch {
    /* 配置读不到不影响读写文件 */
  }
  return DEFAULT_MAX_BYTES
}

function snapshot(ctx) {
  const agents = readAgents()
  const memory = readMemory()
  return {
    ok: true,
    agents: { ...agents, maxBytes: agentsBudget(ctx) },
    memory: {
      text: memory.text,
      enabled: memory.enabled,
      path: memory.path,
      exists: memory.exists,
      bytes: memory.bytes,
      updatedAt: memory.updatedAt,
      section: { name: MEMORY_SECTION_NAME, order: MEMORY_SECTION_ORDER },
    },
  }
}

/* ---------- HTTP 助手 ---------- */

function hostName(raw) {
  const s = String(raw || '').trim().toLowerCase()
  if (s === '') return ''
  if (s.startsWith('[')) {
    const end = s.indexOf(']')
    return end > 0 ? s.slice(0, end + 1) : s
  }
  if (s.startsWith('::')) return s
  const colon = s.indexOf(':')
  return colon >= 0 ? s.slice(0, colon) : s
}

function isPrivateV4(host) {
  const parts = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host)
  if (!parts) return false
  if ([1, 2, 3, 4].some((i) => Number(parts[i]) > 255)) return false
  const a = Number(parts[1])
  const b = Number(parts[2])
  if (a === 127 || a === 10) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 169 && b === 254) return true
  return false
}

const LOOPBACK_NAMES = new Set(['localhost', '127.0.0.1', '::1', '[::1]', '0.0.0.0'])

/**
 * 只放行本机(回环)与私网/局域网。
 * 挡掉公网与域名：域名一律拒绝，防 DNS rebinding 把远程请求伪装成本机。
 */
function isLocalRequest(req) {
  const name = hostName(req && req.headers ? req.headers.host : '')
  if (name === '') return true
  if (LOOPBACK_NAMES.has(name)) return true
  if (/^fe[89ab]/.test(name) || /^f[cd]/.test(name)) return true
  if (isPrivateV4(name)) return true
  return false
}

/** 取路由后的子路径：`/api/global-rules/memory` → `memory`。 */
function subPath(req) {
  const raw = String((req && req.url) || '')
  const pathOnly = raw.split('?')[0]
  let decoded
  try {
    decoded = decodeURIComponent(pathOnly)
  } catch {
    decoded = pathOnly
  }
  if (!decoded.startsWith(ROUTE)) return ''
  return decoded.slice(ROUTE.length).replace(/^\/+/, '').replace(/\/+$/, '')
}

function readBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > maxBytes) {
        reject(new Error('请求体过大'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

function json(res, body, status = 200) {
  const text = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(text, 'utf8'),
  })
  res.end(text)
}

/* ---------- 插件入口 ---------- */

export function apply(ctx, _config) {
  const webServer = ctx.webServer ?? ctx.get('webServer')
  const systemPrompt = ctx.systemPrompt ?? ctx.get('systemPrompt')

  if (systemPrompt !== undefined) {
    // 动态读文件：面板保存后下一轮立即生效，不用重载插件。
    // interpolate: false —— 用户自由文本里的 {{...}} 不能被当成变量解析（未知变量会抛错）。
    ctx.effect(() => systemPrompt.section({
      name: MEMORY_SECTION_NAME,
      order: MEMORY_SECTION_ORDER,
      interpolate: false,
      text: () => buildMemoryText(),
    }), 'global-rules: compression memory section')
  }

  if (webServer === undefined) return

  ctx.effect(() => webServer.register({
    kind: 'prefix',
    path: ROUTE,
    async handler(req, res) {
      if (!isLocalRequest(req)) {
        json(res, { ok: false, error: '拒绝: 只接受本机(回环地址)或局域网请求。' }, 403)
        return
      }

      const method = String(req.method || 'GET').toUpperCase()
      const target = subPath(req)

      if (method === 'GET' || method === 'HEAD') {
        json(res, snapshot(ctx))
        return
      }

      if (method === 'POST' || method === 'PUT') {
        let payload
        try {
          const raw = await readBody(req, MAX_BODY)
          payload = raw === '' ? {} : JSON.parse(raw)
        } catch (error) {
          json(res, { ok: false, error: '请求体不是合法 JSON: ' + String(error && error.message || error) }, 400)
          return
        }
        if (payload === null || typeof payload !== 'object') {
          json(res, { ok: false, error: '请求体必须是 JSON 对象' }, 400)
          return
        }

        if (target === 'memory') {
          const hasText = typeof payload.text === 'string'
          const hasEnabled = typeof payload.enabled === 'boolean'
          if (!hasText && !hasEnabled) {
            json(res, { ok: false, error: '缺少 text(字符串) 或 enabled(布尔) 字段' }, 400)
            return
          }
          try {
            writeMemory({ text: hasText ? payload.text : undefined, enabled: hasEnabled ? payload.enabled : undefined })
          } catch (error) {
            json(res, { ok: false, error: '写入失败: ' + String(error && error.message || error) }, 500)
            return
          }
          json(res, snapshot(ctx))
          return
        }

        if (target !== '' && target !== 'agents') {
          json(res, { ok: false, error: '未知目标: ' + target }, 404)
          return
        }

        if (typeof payload.content !== 'string') {
          json(res, { ok: false, error: '缺少 content 字段(字符串)' }, 400)
          return
        }
        try {
          writeAgents(payload.content)
        } catch (error) {
          json(res, { ok: false, error: '写入失败: ' + String(error && error.message || error) }, 500)
          return
        }
        json(res, snapshot(ctx))
        return
      }

      json(res, { ok: false, error: '只支持 GET/POST/PUT' }, 405)
    },
  }), 'global-rules: http api')
}

export const AGENTS_TEMPLATE_FOR_TEST = AGENTS_TEMPLATE
export const MEMORY_TEMPLATE_FOR_TEST = MEMORY_TEMPLATE
export const AGENTS_FILE_FOR_TEST = AGENTS_FILE
export const MEMORY_FILE_FOR_TEST = MEMORY_FILE
