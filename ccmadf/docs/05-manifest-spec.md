# 05｜Manifest 规范

## 1. 为什么必须有 manifest

V1 的一个高风险点是：通过文件系统取"最新 Agent ID"来 resume。这个方式在并发场景下容易串线。

CCMADF 改成任务级 manifest：

- 每个 Agent run 有唯一 run_id。
- run_id 绑定角色、任务、轮次、输入、输出、agent_id。
- 主 Agent 后续所有 resume 都从 manifest 取 agent_id。

## 2. Manifest 文件命名

```text
manifests/{batch_id}-{role}-r{round}.json
```

例：

```text
manifests/batch-001-backend-developer-r1.json
manifests/batch-001-correctness-r1.json
manifests/batch-001-backend-developer-r2.json
```

## 3. Manifest Schema

```json
{
  "run_id": "batch-001-backend-developer-r1",
  "batch_id": "batch-001",
  "task_id": "task-001",
  "role": "backend-developer",
  "agent_id": "",
  "round": 1,
  "task_type": "api-development",
  "complexity": 4,
  "status": "created",
  "input_files": [
    "docs/dev-plan.md",
    "docs/task-design-guide.md",
    "docs/lessons-learned.md"
  ],
  "output_files": [],
  "report_files": [],
  "screenshot_files": [],
  "started_at": "",
  "finished_at": "",
  "result": "UNKNOWN",
  "fail_reasons": [],
  "notes": ""
}
```

### 3.1 字段说明

| 字段 | 类型 | 必填 | 说明 |
|---|---|:---:|---|
| `run_id` | string | 是 | 唯一运行标识 |
| `batch_id` | string | 否 | 批次分组 |
| `task_id` | string | 是 | 任务标识 |
| `role` | string | 是 | Agent 角色 ID |
| `agent_id` | string | 是 | Claude Code 分配的 Agent ID |
| `round` | int | 是 | 修正轮次（1-3） |
| `task_type` | string | 否 | 任务类型 |
| `complexity` | int | 否 | 复杂度（1-5） |
| `status` | string | 是 | 当前状态 |
| `input_files` | string[] | 否 | 输入文件列表 |
| `output_files` | string[] | 否 | 输出文件列表 |
| `report_files` | string[] | 否 | 报告文件列表 |
| `screenshot_files` | string[] | 否 | 截图文件列表 |
| `started_at` | string | 否 | 开始时间（yymmdd hhmm） |
| `finished_at` | string | 否 | 完成时间 |
| `result` | string | 是 | 运行结果 |
| `fail_reasons` | string[] | 否 | 失败原因 |
| `notes` | string | 否 | 备注 |

## 4. 状态枚举

| 状态 | 含义 |
|---|---|
| created | 主 Agent 已创建 manifest，Agent 尚未写回 |
| running | Agent 已启动 |
| done | Agent 已完成 |
| failed | Agent 执行失败 |
| timeout | 超时 |
| abandoned | 主 Agent 放弃该 run |

## 5. result 枚举

| result | 含义 |
|---|---|
| UNKNOWN | 未知 |
| PASS | 通过 |
| FAIL | 失败 |
| LOW_QUALITY_PASS | 低质量通过 |
| ERROR | 运行错误 |

## 6. Agent 写入规则

每个 Agent 启动后第一件事：读取主 Agent 指定的 manifest 路径，并写回：

```json
{
  "agent_id": "当前 Agent ID",
  "status": "running",
  "started_at": "yymmdd hhmm"
}
```

完成后写回：

```json
{
  "status": "done",
  "finished_at": "yymmdd hhmm",
  "result": "PASS",
  "output_files": ["..."],
  "report_files": ["..."]
}
```

## 7. 主 Agent 读取规则

主 Agent 只读取：

- agent_id
- status
- result
- output_files
- report_files

主 Agent 不读完整测试报告内容，只读报告判定行或 manifest result。

## 8. Resume 规则

resume 必须满足：

1. manifest 存在。
2. manifest.agent_id 不为空。
3. manifest.role 与 subagent_type 一致。
4. manifest.task_id 匹配待修任务。
5. manifest.status 为 done 或 failed，不允许 running 时重复 resume。
6. manifest.round < 3。

## 9. 错误处理

### 9.1 manifest 不存在

停止当前批次，不启动新 Agent 替代。

### 9.2 agent_id 为空

检查 Agent 是否未启动或未写回。禁止猜测最新 ID。

### 9.3 role 不一致

禁止 resume，写入 main-log。

### 9.4 任务范围不一致

禁止 resume，避免跨任务误修。

## 10. 主日志记录模板

```markdown
- 260429 1430 创建 manifest：batch-001-backend-developer-r1.json
- 260429 1431 producer 启动：task-001 agent_id=abc123
- 260429 1438 producer 完成：task-001 output=src/auth.py
- 260429 1440 correctness FAIL：task-001 report=test-reports/correctness/task-001-correctness.md
- 260429 1441 resume producer：agent_id=abc123 round=2
```
