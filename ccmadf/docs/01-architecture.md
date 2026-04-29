# 01｜CCMADF 架构设计

## 1. 设计哲学

CCMADF 的设计遵循三个核心原则：

1. **框架与角色分离**：框架提供工程机制（编排、门禁、状态），角色提供专业能力（编码、测试、设计）。
2. **约定优于配置**：通过模板和 schema 减少每个项目的新手成本。
3. **显式优于隐式**：所有状态变更必须落盘，所有 Agent 调用必须绑定 manifest。

## 2. 核心抽象

### 2.1 任务（Task）

任务是 CCMADF 的基本工作单元，类比 dg-harness-v2 中的"页面"。

```
Task = {
  id: string,           // 唯一标识
  title: string,        // 人可读标题
  type: string,         // 任务类型（component-development, api-development, ...）
  complexity: 1-5,      // 复杂度评分
  dependencies: Task[], // 前置依赖
  critical: boolean,    // 是否关键任务
  role: string,         // 推荐角色 ID
  status: Status,       // 当前状态
}
```

### 2.2 批次（Batch）

批次是一组可并行执行的任务集合。

```
Batch = {
  id: string,           // batch-001
  tasks: Task[],        // 本批任务
  max_parallel: number, // 最大并行数
}
```

### 2.3 Manifest

Manifest 是任务级状态绑定文件，是 resume 的唯一直接依据。

```
Manifest = {
  run_id: string,       // task-001-backend-developer-r1
  task_id: string,
  batch_id: string,
  role: string,
  agent_id: string,     // Claude Code 分配的 Agent ID
  round: 1-3,
  status: created|running|done|failed|timeout|abandoned,
  result: UNKNOWN|PASS|FAIL|LOW_QUALITY_PASS|ERROR,
  input_files: string[],
  output_files: string[],
  report_files: string[],
}
```

### 2.4 门禁（Gate）

门禁是独立的审查维度，每个门禁有独立的判定标准和报告格式。

```
Gate = {
  id: string,           // correctness|structural|security|integration|quality|acceptance
  name: string,         // 人可读名称
  mandatory: boolean,   // 是否必跑
  blocking: boolean,    // FAIL 是否阻断
  agent: string,        // 对应 tester agent 角色 ID
}
```

### 2.5 注册表（Registry）

注册表是可插拔角色的能力声明。

```
RoleBinding = {
  role_id: string,           // agent 唯一标识
  category: string,          // 所属分类
  layer: string,             // orchestrator|planning|production|quality|meta
  capabilities: Capabilities,
  task_types: string[],      // 能处理的任务类型
  quality_gates_triggered: string[], // 触发哪些门禁
  context_injection: ContextInjection,
  resume_rules: ResumeRules,
}
```

## 3. 数据流

```
[Input: requirements.md]
    ↓
[cc-planner] → dev-plan.md + task-design-guide.md + lessons-learned.md
    ↓
[cc-planning-reviewer] → planning-review.md (BLOCKING)
    ↓ (PASS)
[cc-main-orchestrator] → batch assignment + manifest creation
    ↓
[Producer Agent] → src/ + manifest update
    ↓
[Parallel Testers] → test-reports/*
    ↓
[Correction Loop] → resume producer (max 3 rounds)
    ↓
[cc-project-director] → project-review.md (milestone)
    ↓
[Final Delivery] → output/dist + scorecard + risk-list
```

## 4. 扩展点

### 4.1 项目类型插件

`docs/07-project-types/` 允许为不同项目类型定制门禁规则：

- **web-app**: 增加 performance 门禁、cross-browser 门禁
- **api-service**: 增加 contract-testing 门禁、load-testing 门禁
- **data-pipeline**: 增加 data-quality 门禁、schema-evolution 门禁
- **infrastructure**: 增加 drift-detection 门禁、compliance 门禁
- **ai-system**: 增加 prompt-quality 门禁、model-evaluation 门禁

### 4.2 自定义 Agent

用户可以在 `registry/roles/` 中添加新的 role binding JSON，无需修改框架核心。

### 4.3 自定义门禁

用户可以在 `agents/quality/` 中添加新的 tester agent，然后在 registry 中注册。

## 5. 与 dg-harness-v2 的映射

| dg-harness-v2 | CCMADF | 变化 |
|---|---|---|
| HTML 幻灯片 | 任意软件项目 | 通用化 |
| page | task | 术语 |
| page-design-guide | task-design-guide | 术语 |
| SCRIPT_FILE | requirements.md | 术语 |
| pages/ | src/ | 术语 |
| layout | correctness | 通用化 |
| beauty | structural | 通用化 |
| animation | security | 通用化 |
| render | integration | 通用化 |
| content-fidelity | quality | 通用化 |
| presentation-effectiveness | acceptance | 通用化 |
| deck-director | project-director | 通用化 |
| slide-dev | producer (any role) | 可插拔化 |
| 12 个专用 agents | 136+ 可插拔 agents | 扩展化 |
| 固定工作流 | 动态角色解析 + 动态组批 | 灵活化 |
