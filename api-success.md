# MiniMax 大模型接入成功配置记录

本文记录本次 Amazon Ads Copilot 原型接入 MiniMax 的成功配置流程，供后续复用。

## 最终成功状态

成功服务地址：

```text
http://127.0.0.1:4192/
```

状态检查地址：

```text
http://127.0.0.1:4192/api/status
```

成功时返回类似：

```json
{
  "modelProvider": "MiniMax",
  "model": "MiniMax-M2.7",
  "minimaxEnabled": true,
  "mode": "model",
  "runtime": "python",
  "timeoutSeconds": 90
}
```

其中：

- `minimaxEnabled: true` 表示服务端已经读到 API Key。
- `mode: model` 表示当前不是本地 fallback。
- `runtime: python` 表示当前使用 Python 代理服务。

## 关键结论

本机普通终端无法直接运行 Node：

```text
'node' 不是内部或外部命令
```

Codex 自带 Node 的路径虽然存在，但普通终端运行会报：

```text
拒绝访问
```

所以最终采用 Python 服务：

```text
server.py
```

## CMD 启动方式

```cmd
cd /d C:\Users\Administrator\Documents\amazon-agent-new
set "MINIMAX_API_KEY=你的真实 API Key"
set "PORT=4192"
set "MINIMAX_TIMEOUT=120"
python server.py
```

如果 `python` 找不到，使用完整路径：

```cmd
D:\pythod\python.exe server.py
```

成功启动时会看到：

```text
Ads Copilot running at http://127.0.0.1:4192
```

## PowerShell 启动方式

```powershell
cd C:\Users\Administrator\Documents\amazon-agent-new
$env:MINIMAX_API_KEY="你的真实 API Key"
$env:PORT="4192"
$env:MINIMAX_TIMEOUT="120"
python .\server.py
```

如果 `python` 找不到：

```powershell
D:\pythod\python.exe .\server.py
```

## API 调用验证

状态检查：

```text
GET http://127.0.0.1:4192/api/status
```

聊天接口：

```text
POST http://127.0.0.1:4192/api/chat
```

请求示例：

```json
{
  "prompt": "帮我看看哪一个关键词好，请用中文回答",
  "context": {
    "selectedContext": "US Brand Alpha"
  }
}
```

成功时返回里会包含：

```json
{
  "source": "minimax",
  "rawUsage": {
    "input_tokens": 412,
    "output_tokens": 891
  }
}
```

看到 `source: minimax` 和 `rawUsage`，说明是真实 MiniMax 返回，不是本地 fallback。

## MiniMax 服务端配置

Python 代理读取这些环境变量：

```text
MINIMAX_API_KEY
MINIMAX_MODEL
MINIMAX_TIMEOUT
PORT
HOST
```

默认值：

```text
MINIMAX_MODEL=MiniMax-M2.7
MINIMAX_TIMEOUT=90
PORT=4188
HOST=127.0.0.1
```

MiniMax 请求地址：

```text
https://api.minimaxi.com/anthropic/v1/messages
```

请求头：

```text
Content-Type: application/json
X-Api-Key: <MINIMAX_API_KEY>
```

## 常见问题

### `node` 不是内部或外部命令

原因：系统 PATH 没有 Node。

解决：本项目改用 Python：

```cmd
python server.py
```

### Codex 自带 Node 报“拒绝访问”

原因：`WindowsApps` 下的 Codex Node 在普通终端可能被系统权限限制。

解决：不用 Node，使用 Python 服务。

### `WinError 10013`

原因：端口被占用或被系统策略拒绝。

解决：换端口：

```cmd
set "PORT=4192"
python server.py
```

### 页面一直显示 fallback

先打开：

```text
http://127.0.0.1:4192/api/status
```

如果是：

```json
"minimaxEnabled": false
```

说明启动服务的同一个 CMD 窗口里没有设置 API Key。

必须在同一个窗口里执行：

```cmd
set "MINIMAX_API_KEY=你的真实 API Key"
python server.py
```

### `The read operation timed out`

原因：MiniMax 返回较慢，服务端读取超时。

解决：

```cmd
set "MINIMAX_TIMEOUT=120"
python server.py
```

当前 `server.py` 默认超时已改为 90 秒。

### `无法连接到远程服务器` 或 `fetch failed`

原因：当前运行环境无法访问 MiniMax 外网 API。

解决：

- 换到有外网访问权限的终端或网络环境。
- 确认代理、防火墙、公司网络策略没有阻断 `https://api.minimaxi.com`。

## 安全注意事项

不要把真实 API Key 写入：

- 前端代码
- Git 仓库
- README
- 截图
- 日志

推荐只通过环境变量传入：

```cmd
set "MINIMAX_API_KEY=你的真实 API Key"
```

如果 API Key 曾经暴露在聊天、日志或截图中，建议去 MiniMax 平台轮换新 Key。
