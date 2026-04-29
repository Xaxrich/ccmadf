# 00｜CCMADF 框架总览

## 1. 框架定位

CCMADF (Claude Code Multi-Agent Development Framework) 是一套面向复杂软件项目的多智能体开发框架。

它的核心不是"多开几个 Agent"，而是设计一套工作制度：

```text
任务拆解
→ 认知设计
→ 规划反审查
→ 文件化状态
→ 受限开发
→ 多维测试
→ 全局审查
→ 失败反馈
→ resume 原执行者修复
→ 经验沉淀
→ 状态更新
```

## 2. 底层矛盾

复杂软件项目的失败，通常不是模型不会写代码，而是这些问题叠加：

| 问题 | 表现 | 框架解法 |
|---|---|---|
| 上下文污染 | 主对话越跑越乱 | 主 Agent 只调度，文件承载状态 |
| 早期理解错误 | planner 错了，后面越修越偏 | planning-reviewer 反审查 |
| 局部质量幻觉 | 每页 PASS，但整体平庸 | project-director 定期总审 |
| 代码审查替代架构审查 | 代码能跑，但架构腐烂 | structural 门禁 |
| Agent 身份串线 | resume 到错误 Agent | manifest 任务级绑定 |
| 经验库膨胀 | lessons 变垃圾桶 | 结构化经验库 + 定期压缩 |

## 3. 核心原则

### 3.1 文件即记忆

所有重要状态必须落盘：

- 开发计划
- 任务设计指南
- 测试报告
- Agent manifest
- 经验库
- 总日志
- 全局审查结论

对话只用于调度，不作为唯一记忆。

### 3.2 隔离即常态

每个 Agent 只看到自己需要看的上下文：

- planner 不需要看测试报告。
- producer 不需要读全部历史对话。
- tester 不能修改代码。
- project-director 不参与逐行修复。
- orchestrator 不直接写代码。

### 3.3 记录即保险

每个关键动作都要可追溯：

- 谁启动的？
- 处理了哪些任务？
- 读了哪些文件？
- 产出了什么？
- 测试是否通过？
- 修了几轮？
- 哪些问题被强制通过？

### 3.4 质量门禁分层

不是"一个 tester 审全部"，而是多维度独立审查：

```text
correctness → structural → security → integration → quality → acceptance
```

冲突时按优先级仲裁：security > integration > correctness > structural > acceptance > quality

### 3.5 全局审查优先于局部工种

单个任务过测试，不代表整个项目好。必须有 project-director 审：

- 架构一致性
- 技术债务
- 任务间一致性
- 交付就绪度

## 4. 四层角色架构

```text
Orchestrator 主控层
  └── cc-main-orchestrator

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

## 5. 角色职责表

| 角色 | 核心职责 | 是否修改代码 | 是否必须每任务运行 |
|---|---|---:|---:|
| main-orchestrator | 调度、状态、日志、manifest、修正循环 | 否 | 是 |
| planner | 读需求，产出计划和 task-design-guide | 可写基础文件 | 项目初始化 |
| planning-reviewer | 审规划是否误解需求 | 否 | 初始化后 |
| producer | 开发任务，按测试报告修复 | 是 | 是 |
| correctness-tester | 审逻辑、类型、错误处理 | 否 | 是 |
| structural-tester | 审架构、耦合、模式 | 否 | 是 |
| security-tester | 审安全漏洞 | 否 | 是 |
| integration-tester | 审 API 契约、E2E | 否 | 是 |
| quality-tester | 审风格、测试、可维护性 | 否 | 条件触发 |
| acceptance-tester | 审需求忠实度、UX | 否 | 条件触发 |
| project-director | 审全局一致性和交付就绪度 | 否 | 每 5 任务 + 收尾 |
| refactor-agent | 抽象公共组件 | 是 | 条件触发 |

## 6. 执行流

```text
Phase 0 初始化
  主 Agent 创建目录、日志、manifest 根目录

Phase 1 规划
  planner 读取需求，生成 dev-plan / task-design-guide / 初始结构
  planning-reviewer 审 task-design-guide
  planner 根据 review 修正

Phase 2 开发循环
  主 Agent 根据任务类型动态分批
  producer 开发本批任务
  correctness / structural / security / integration 并行测试
  quality / acceptance 按条件触发
  FAIL → resume producer 修复
  重测直到通过或标记低质量通过

Phase 3 全局审查
  project-director 每 5 任务审一次
  发现全局问题 → 回写 project-review.md
  必要时触发跨任务修复

Phase 4 收尾
  全量集成测试
  全量 project-director 终审
  生成 project-scorecard
  打包 dist
```

## 7. 成功标准

一个项目完成后，至少满足：

- 所有任务有明确验收标准。
- 所有任务通过 correctness / structural / security / integration 基础测试。
- 关键任务通过 quality 和 acceptance。
- 每 5 任务有一次 project-director 审查记录。
- 所有 Agent ID、输出文件、测试报告均有 manifest。
- dev-plan 状态完整，无隐性未处理项。
- lessons-learned 已沉淀本项目可复用经验。
- dist 可直接部署/运行。
