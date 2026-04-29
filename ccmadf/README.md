# CCMADF — Claude Code Multi-Agent Development Framework

一套面向复杂软件项目的多智能体开发框架。不是"让 AI 一次生成代码"的提示词，而是一套可恢复、可审查、可迭代的 Agent Harness。

## 一句话定位

把软件开发拆成"规划 → 反审查 → 开发 → 多维测试 → 全局审查 → 经验沉淀"的工程流程，让 AI 像一个受控的小型产品研发团队一样工作。

## 核心特性

- **136+ 可插拔角色**：从 awesome-codex-subagents 适配的通用开发角色，通过 registry 注册到框架中。
- **四层架构**：Orchestrator → Planning → Production → Quality。
- **文件即记忆**：所有状态落盘，对话只用于调度。
- **六层质量门禁**：correctness / structural / security / integration / quality / acceptance。
- **修正循环**：resume 原 Agent 修复，最多 3 轮。
- **动态组批**：按任务复杂度、依赖关系和栈亲和性智能分批。
- **全局导演**：project-director 定期审查跨任务一致性。
- **经验沉淀**：结构化 lessons-learned，按类型组织。

## 目录结构

```text
ccmadf/
├── agents/              # 框架核心 Agent 定义
│   ├── orchestrator/    # 主控智能体
│   ├── planning/        # 规划层
│   ├── quality/         # 质量层（6 个 tester + project-director）
│   └── producers/       # 专用生产智能体
├── registry/            # 角色注册表
│   ├── index.json       # 主索引
│   ├── categories/      # 分类索引（10 个）
│   └── roles/           # 角色绑定（136 个）
├── templates/           # 模板文件
│   ├── manifest.schema.json
│   ├── dev-plan.template.md
│   ├── task-design-guide.template.md
│   ├── test-report.template.md
│   ├── project-scorecard.template.md
│   └── lessons-learned.template.md
├── docs/                # 框架文档
│   ├── 00-framework-overview.md
│   ├── 01-architecture.md
│   ├── 02-agent-registration-protocol.md
│   ├── 03-orchestrator-spec.md
│   ├── 04-quality-gates.md
│   ├── 05-manifest-spec.md
│   ├── 06-lessons-learned.md
│   └── 07-project-types/  # 项目类型插件
└── examples/            # 示例项目
```

## 快速开始

### 1. 项目初始化

```text
主 Agent (cc-main-orchestrator) 执行：
1. 确认 REQUIREMENTS_FILE 和 PROJECT_TYPE
2. 创建目录结构
3. 创建 docs/main-log.md
4. 进入 Phase 1 规划
```

### 2. 规划

```text
cc-planner → dev-plan.md + task-design-guide.md + lessons-learned.md
cc-planning-reviewer → planning-review.md (BLOCKING)
```

### 3. 开发与测试循环

```text
动态组批 → 启动 producer → 并行测试（G1-G4 必跑，G5-G6 条件触发）
FAIL → resume 原 producer 修正（最多 3 轮）
PASS → 更新 dev-plan → 进入下一批
```

### 4. 全局审查与交付

```text
每 5 任务：project-director 审查
全部完成：全量测试 + 终审 + scorecard + 打包
```

## 四层角色架构

```text
Orchestrator 主控层
  └─ cc-main-orchestrator

Planning 规划层
  ├── cc-planner
  └── cc-planning-reviewer

Production 生产层（136+ 可插拔角色）
  ├── frontend-developer, backend-developer, fullstack-developer, ...
  ├── python-pro, golang-pro, rust-engineer, ...
  ├── devops-engineer, terraform-engineer, kubernetes-specialist, ...
  └── cc-refactor-agent, cc-migration-agent, cc-integration-agent

Quality 质量层
  ├── cc-tester-correctness
  ├── cc-tester-structural
  ├── cc-tester-security
  ├── cc-tester-integration
  ├── cc-tester-quality
  ├── cc-tester-acceptance
  └── cc-project-director
```

## 与上游项目的关系

| 来源项目 | CCMADF 中的映射 | 变化 |
|---|---|---|
| [awesome-codex-subagents](https://github.com/VoltAgent/awesome-codex-subagents) | `registry/roles/*.json` + `agents/` (已适配) | .toml → .md，增加 registry 绑定 |
| [dg-harness-v2](dg-harness-v2/) | `agents/orchestrator/`, `agents/planning/`, `agents/quality/`, `docs/` | 从 HTML 幻灯片专用 → 通用软件开发框架 |

## 文档索引

- [00-framework-overview.md](docs/00-framework-overview.md) — 框架总览
- [01-architecture.md](docs/01-architecture.md) — 架构设计
- [02-agent-registration-protocol.md](docs/02-agent-registration-protocol.md) — Agent 注册协议
- [03-orchestrator-spec.md](docs/03-orchestrator-spec.md) — Orchestrator 规范
- [04-quality-gates.md](docs/04-quality-gates.md) — 质量门禁设计
- [05-manifest-spec.md](docs/05-manifest-spec.md) — Manifest 规范
- [06-lessons-learned.md](docs/06-lessons-learned.md) — 经验库规范
- [07-project-types/](docs/07-project-types/) — 项目类型插件

## 使用原则

- 主 Agent 只做调度，不直接改代码。
- 所有中间状态写文件，不依赖对话记忆。
- 开发失败后 resume 原开发 Agent，不新开 Agent 修。
- 测试 Agent 只读，不直接修改代码。
- 全局一致性必须定期审查。
