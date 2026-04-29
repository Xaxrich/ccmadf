# 02｜Agent 注册协议

## 1. 协议目标

让任意 Claude Code Agent（markdown 文件）可以被 CCMADF 框架识别、调度和管理。

## 2. 协议层次

```
Layer 1: Agent Definition (markdown file)
  └─ 角色定义（指令、工作模式、禁止事项）

Layer 2: Role Binding (JSON file)
  └─ 框架元数据（能力、任务类型、门禁、上下文）

Layer 3: Registry Index (JSON file)
  └─ 可搜索的能力索引和角色解析规则
```

## 3. Agent Definition 格式

Agent 定义是一个 markdown 文件，位于 `agents/` 目录下：

```markdown
---
name: {role-id}
description: |
  {When this agent should be invoked}
tools: Read, Write, Edit, Bash, Glob, Grep
model: inherit
permissionMode: acceptEdits
memory: project
---

# {Role Title}

{Instructions...}
```

**关键规则**：

- `name` 字段是全局唯一标识符。
- `description` 用于 orchestrator 的角色解析。
- `tools`/`model`/`permissionMode`/`memory` 是 Claude Code 特定的 frontmatter。
- 指令内容不需要修改即可被框架使用。

## 4. Role Binding 格式

Role Binding 是一个 JSON 文件，位于 `registry/roles/{role-id}.json`：

```json
{
  "role_id": "frontend-developer",
  "source_file": "agents/frontend-developer.md",
  "category": "01-core-development",
  "layer": "production",
  "capabilities": {
    "can_produce": true,
    "can_review": false,
    "can_modify_code": true,
    "languages": ["javascript", "typescript", "html", "css"],
    "frameworks": ["react", "vue", "angular"]
  },
  "complexity_range": [1, 5],
  "task_types": [
    "component-development",
    "ui-bugfix",
    "frontend-refactor"
  ],
  "quality_gates_triggered": [
    "correctness",
    "structural",
    "integration",
    "quality",
    "acceptance"
  ],
  "context_injection": {
    "required_files": [
      "docs/task-design-guide.md",
      "docs/lessons-learned.md"
    ],
    "optional_files": [
      "docs/dev-plan.md",
      "src/styles/",
      "src/components/"
    ]
  },
  "orchestrator_prompt_template": "You are the {role_id} agent. Task: {task_description}. Design guide: {task_design_guide_path}. Lessons: {lessons_path}. Output to: {src_path}. Manifest: {manifest_path}.",
  "manifest_updates": {
    "on_start": ["agent_id", "status", "started_at"],
    "on_complete": ["status", "output_files", "finished_at", "result"]
  },
  "resume_rules": {
    "can_be_resumed": true,
    "max_correction_rounds": 3,
    "resume_context": "test_reports"
  }
}
```

### 4.1 字段说明

| 字段 | 类型 | 说明 |
|---|---|---|
| `role_id` | string | 全局唯一标识，与 agent markdown 的 `name` 一致 |
| `source_file` | string | Agent markdown 文件的相对路径 |
| `category` | string | 所属分类（01-core-development, 02-language-specialists, ...） |
| `layer` | string | 框架层级（orchestrator, planning, production, quality, meta） |
| `capabilities` | object | 能力声明 |
| `complexity_range` | [int, int] | 可处理的任务复杂度范围 [min, max] |
| `task_types` | string[] | 能处理的任务类型列表 |
| `quality_gates_triggered` | string[] | 开发完成后需要触发哪些门禁 |
| `context_injection` | object | orchestrator 注入上下文时需要包含的文件 |
| `orchestrator_prompt_template` | string | orchestrator 构造 prompt 时使用的模板 |
| `manifest_updates` | object | Agent 启动和完成时需要更新的 manifest 字段 |
| `resume_rules` | object | 修正循环规则 |

### 4.2 能力声明

```json
{
  "can_produce": true,      // 是否能产出代码/产物
  "can_review": false,      // 是否能做审查（tester 类角色）
  "can_modify_code": true,  // 是否能修改代码（tester 必须为 false）
  "languages": [...],       // 支持的编程语言
  "frameworks": [...],      // 支持的框架
  "domains": [...]          // 专业领域
}
```

## 5. Registry Index 格式

Registry Index 位于 `registry/index.json`，是 orchestrator 查询能力的主入口：

```json
{
  "version": "1.0.0",
  "total_agents": 136,
  "categories": {
    "01-core-development": ["frontend-developer", "backend-developer", ...],
    "02-language-specialists": ["python-pro", "golang-pro", ...],
    ...
  },
  "capability_index": {
    "component-development": ["frontend-developer", "react-specialist"],
    "api-development": ["backend-developer", "api-designer"],
    "security-review": ["security-auditor", "penetration-tester"],
    ...
  },
  "role_resolution_rules": [
    {
      "condition": "task_type == 'component-development' && framework == 'react'",
      "primary": "react-specialist",
      "fallback": "frontend-developer"
    },
    ...
  ]
}
```

### 5.1 角色解析规则

`role_resolution_rules` 是 orchestrator 选择角色的决策表。规则按优先级排序，第一个匹配的规则生效。

```json
{
  "condition": "{predicate}",
  "primary": "{role_id}",
  "fallback": "{role_id}"
}
```

支持的谓词：

- `task_type == '{type}'`
- `framework == '{framework}'`
- `language == '{language}'`
- `complexity >= {n}`
- `complexity <= {n}`
- `domain == '{domain}'`
- 组合：`task_type == 'x' && framework == 'y'`

## 6. 注册新 Agent 的流程

```
1. 创建或获取 Agent markdown 文件
   → 放入 agents/ 或 agents/custom/

2. 创建 Role Binding JSON
   → 放入 registry/roles/{role-id}.json
   → 填写 capabilities, task_types, gates, context

3. 更新 Registry Index
   → 在 registry/index.json 中添加 capability_index 映射
   → 添加 role_resolution_rules（如需要）

4. 验证
   → 检查 JSON schema 是否有效
   → 检查 role_id 与 agent markdown 的 name 是否一致
   → 检查 source_file 路径是否存在
```

## 7. 与现有系统的兼容性

### 7.1 从 awesome-codex-subagents 迁移

已完成的迁移：

- 所有 136 个 `.toml` 文件已转换为 `.md` 格式（YAML frontmatter + instructions）。
- 所有 agent 已生成对应的 `registry/roles/{role-id}.json`。
- `registry/index.json` 已包含所有角色的能力索引。

### 7.2 从 dg-harness-v2 迁移

已完成的迁移：

- `dg-main-orchestrator-v2` → `cc-main-orchestrator`
- `dg-planner-v2` → `cc-planner`
- `dg-planning-reviewer` → `cc-planning-reviewer`
- `dg-deck-director` → `cc-project-director`
- `dg-component-refactor` → `cc-refactor-agent`
- 6 个 slide-specific testers → 6 个通用 testers

## 8. 版本管理

Registry 使用语义化版本：

```json
{
  "version": "1.0.0",
  "min_framework_version": "1.0.0",
  "breaking_changes": []
}
```

当修改 role binding 的 schema 时，需要升级版本号并记录 breaking changes。
