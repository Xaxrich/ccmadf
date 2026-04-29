# 03｜Orchestrator 规范

## 1. 职责边界

cc-main-orchestrator 的职责：

| 属于 orchestrator | 不属于 orchestrator |
|---|---|
| 创建和管理 manifest | 编写生产代码 |
| 解析 registry 选择角色 | 执行测试 |
| 动态组批和调度 | 修改测试报告 |
| 质量门禁协调 | 直接修复代码 |
| 修正循环管理 | 替代 planner 做规划 |
| 日志和状态更新 | 生成设计细节 |
| project-director 触发 | 替代 project-director 做全局审查 |

## 2. 状态机

```
[INIT]
  ↓ 创建目录结构、main-log.md
[PLANNING]
  ↓ 启动 cc-planner
[PLAN_REVIEW]
  ↓ 启动 cc-planning-reviewer
  ├── FAIL → [PLAN_REVISION] → [PLANNING]
  └── PASS → [BATCHING]
[BATCHING]
  ↓ 读取 dev-plan，动态组批
[DISPATCH]
  ↓ 创建 manifest，启动 producer
[RUNNING]
  ↓ producer 完成
[TESTING]
  ↓ 并行启动 testers
  ├── 全部 PASS → [COMPLETE_CHECK]
  └── 存在 FAIL → [CORRECTION]
[CORRECTION]
  ↓ resume 原 producer（round+1）
  ├── round <= 3 → [TESTING]（重测失败维度）
  └── round > 3 → [LOW_QUALITY_PASS] → [COMPLETE_CHECK]
[COMPLETE_CHECK]
  ↓ 检查是否需要 project-director
  ├── 需要 → [PROJECT_DIRECTOR]
  └── 不需要 → [MORE_TASKS?]
[PROJECT_DIRECTOR]
  ↓ 启动 cc-project-director
  ├── FAIL → [CORRECTION]（全局修正）
  └── PASS → [MORE_TASKS?]
[MORE_TASKS?]
  ├── 还有任务 → [BATCHING]
  └── 全部完成 → [FINAL]
[FINAL]
  ↓ build、全量测试、终审、scorecard、打包
[DELIVERED]
```

## 3. 动态组批算法

### 3.1 输入

- `dev-plan.md` 中所有 `⏳` 状态的任务
- registry 中的角色解析规则
- 批次大小限制

### 3.2 算法

```pseudo
function dynamic_batch(tasks):
  batches = []
  current_batch = []
  current_complexity = 0

  for task in sorted(tasks, by=dependency_depth):
    if task.complexity >= 4:
      flush(current_batch)
      create_single_task_batch(task)
      continue

    if task.has_uncompleted_dependencies:
      continue  # 跳过，等依赖完成

    batch_size_limit = get_batch_limit(task.complexity)

    if len(current_batch) >= batch_size_limit:
      flush(current_batch)
      current_batch = [task]
    elif not compatible(task, current_batch):
      flush(current_batch)
      current_batch = [task]
    else:
      current_batch.append(task)

  flush(current_batch)
  return batches

function compatible(new_task, batch):
  // 同栈任务可以同批
  if new_task.stack != batch[0].stack:
    return false

  // 关键任务单独处理
  if new_task.critical or any(t.critical for t in batch):
    return false

  // 复杂度 4+ 任务不与其他任务同批
  if new_task.complexity >= 4 or any(t.complexity >= 4 for t in batch):
    return false

  return true

function get_batch_limit(complexity):
  mapping = {1: 3, 2: 2, 3: 2, 4: 1, 5: 1}
  return mapping[complexity]
```

### 3.3 角色解析

```pseudo
function resolve_role(task):
  // 1. 检查 dev-plan 是否已指定角色
  if task.assigned_role:
    return task.assigned_role

  // 2. 查询 registry role_resolution_rules
  for rule in registry.role_resolution_rules:
    if matches(task, rule.condition):
      return rule.primary

  // 3. 查询 capability_index
  candidates = registry.capability_index.get(task.type, [])
  if candidates:
    return candidates[0]

  // 4.  fallback 到通用角色
  return "fullstack-developer"
```

## 4. Manifest 管理

### 4.1 创建规则

每个 Agent run 对应一个 manifest：

```text
manifests/{batch_id}-{role}-r{round}.json
```

例：

```text
manifests/batch-001-backend-developer-r1.json
manifests/batch-001-correctness-r1.json
manifests/batch-001-backend-developer-r2.json  // 修正轮次
```

### 4.2 Resume 规则

```pseudo
function resume_producer(manifest):
  assert manifest.exists
  assert manifest.agent_id is not null
  assert manifest.role matches subagent_type
  assert manifest.status in [done, failed]
  assert manifest.round < 3

  new_manifest = create_manifest(
    task_id=manifest.task_id,
    role=manifest.role,
    round=manifest.round + 1,
    input_files=manifest.input_files + fail_reports
  )

  return new_manifest
```

## 5. 日志格式

`docs/main-log.md`：

```markdown
# Main Log — {project_name}

- yymmdd hhmm 项目初始化：创建目录结构
- yymmdd hhmm 创建 manifest：planning-cc-planner-r1.json
- yymmdd hhmm planner 启动：agent_id={id}
- yymmdd hhmm planner 完成：dev-plan.md, task-design-guide.md
- yymmdd hhmm 创建 manifest：planning-cc-planning-reviewer-r1.json
- yymmdd hhmm planning-reviewer 完成：PASS
- yymmdd hhmm 创建 batch-001：task-001, task-002
- yymmdd hhmm 创建 manifest：batch-001-backend-developer-r1.json
- yymmdd hhmm producer 启动：task-001 agent_id={id}
- yymmdd hhmm producer 完成：task-001 output=src/auth.py
- yymmdd hhmm correctness FAIL：task-001 report=test-reports/correctness/task-001-correctness.md
- yymmdd hhmm resume producer：agent_id={id} round=2
- yymmdd hhmm correctness PASS：task-001
```

## 6. 冲突处理

### 6.1 Tester 冲突

当不同 tester 给出矛盾建议时，按优先级仲裁：

```text
security > integration > correctness > structural > acceptance > quality
```

### 6.2 全局修正 vs 局部修正

- project-director 发现的问题：创建新的修正任务，走完整生产循环。
- tester 发现的问题：resume 原 producer，走修正循环。

## 7. 错误处理

| 错误场景 | 处理方式 |
|---|---|
| manifest 不存在 | 停止当前批次，记录日志，不启动替代 Agent |
| agent_id 为空 | 检查 Agent 是否未启动，禁止猜测最新 ID |
| role 不一致 | 禁止 resume，写入 main-log |
| producer 超时 | 标记 abandoned，创建新 manifest 重新分配 |
| 连续 3 轮 FAIL | 标记 LOW_QUALITY_PASS，记录风险，继续 |
| registry 角色未找到 | fallback 到 fullstack-developer，记录日志 |
