# dsh-global-rules

DeepSeek Harness（DSH）的设置面板插件：在一个页面里维护两类全局提示词。

## 功能

- **全局指令**：读写 `$DSH_HOME/AGENTS.md`。该文件由 DSH 官方 `agent-instructions` 读取，对所有会话生效。
- **压缩与记忆**：读写 `$DSH_HOME/compression-memory.json`。内容通过 `ctx.systemPrompt.section()` 注入，注册名为 `user:compression-memory`，order `9500`；每次装配时动态读取，保存后下一轮生效。
- 两个页签互相独立，压缩与记忆可单独启用或停用；空内容或停用时不注入。
- 支持载入模板、还原、清空、`Ctrl+S` 保存。

## 安装

要求：DSH 桌面端或 Web 端，插件清单包含 `webServer` 与 `systemPrompt` 服务。

在 DSH 的插件管理界面「添加插件」中填入 release tarball 地址（无需本地文件）：

```
https://github.com/1234gfz/dsh-global-rules/archive/refs/tags/v1.0.1.tar.gz
```

或命令行：

```sh
dsh plugin --profile <你的profile> add https://github.com/1234gfz/dsh-global-rules/archive/refs/tags/v1.0.1.tar.gz
```

安装或重载后，在 **设置 → 全局规则** 中看到「全局指令」「压缩与记忆」两个页签。包名为 `dsh-global-rules`（1.0.1 起去掉了 `@local/` 前缀）。

> `<你的profile>` 通常是 `desktop` 或 `web`，以当前 DSH 的 profile 为准。

## 数据文件

| 文件 | 作用 |
| --- | --- |
| `$DSH_HOME/AGENTS.md` | 全局指令；插件只读写，不负责注入 |
| `$DSH_HOME/compression-memory.json` | 压缩与记忆配置，格式 `{ "text": "...", "enabled": true }` |

`$DSH_HOME` 默认是 `~/.dsh`。

## HTTP 接口

插件注册了 `/api/global-rules`：

- `GET /api/global-rules`：返回 `agents` 与 `memory` 当前状态
- `POST /api/global-rules`：写入全局指令，body `{ "content": "..." }`
- `POST /api/global-rules/memory`：写入压缩与记忆，body `{ "text": "...", "enabled": true }`（字段均可选）

## 目录结构

- `index.js`：Host 端，读写文件、注册 system prompt 段落与 HTTP 路由
- `client.js`：设置页 UI
- `cordis.patch.yml`：DSH bundle 补丁
- `locale/`：中英文文案

## 许可

暂未指定许可证。
