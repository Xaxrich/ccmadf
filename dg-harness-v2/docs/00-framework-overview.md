# 00｜完整框架总览

## 1. 框架定位

DG Harness V2 是一套面向复杂 HTML 幻灯片产物的多智能体开发框架。

它的核心不是“多开几个 Agent”，而是设计一套工作制度：

```text
任务拆解
→ 认知设计
→ 规划反审查
→ 文件化状态
→ 受限开发
→ 多维测试
→ 真实渲染验证
→ 全局导演审查
→ 失败反馈
→ resume 原执行者修复
→ 经验沉淀
→ 状态更新
```

## 2. 底层矛盾

复杂幻灯片项目的失败，通常不是模型不会写 HTML/CSS，而是这些问题叠加：

| 问题 | 表现 | 框架解法 |
|---|---|---|
| 上下文污染 | 主对话越跑越乱 | 主 Agent 只调度，文件承载状态 |
| 早期理解错误 | planner 错了，后面越修越偏 | planning-reviewer 反审查 |
| 局部质量幻觉 | 每页 PASS，但整体平庸 | deck-director 定期总审 |
| 代码审查替代视觉审查 | CSS 合规，但画面不好看 | render-tester 截图审查 |
| Agent 身份串线 | resume 到错误 Agent | run-manifest 任务级绑定 |
| 经验库膨胀 | lessons 变垃圾桶 | 结构化经验库 + 定期压缩 |

## 3. 核心原则

### 3.1 文件即记忆

所有重要状态必须落盘，包括：

- 开发计划
- 页面设计指南
- 测试报告
- Agent manifest
- 截图
- 经验库
- 总日志
- 全局审查结论

对话只用于调度，不作为唯一记忆。

### 3.2 隔离即常态

每个 Agent 只看到自己需要看的上下文。

- planner 不需要看测试报告。
- dev 不需要读全部历史对话。
- tester 不能修改代码。
- deck-director 不参与逐行修复。
- orchestrator 不直接写 HTML/CSS。

### 3.3 记录即保险

每个关键动作都要可追溯：

- 谁启动的？
- 处理了哪些页面？
- 读了哪些文件？
- 产出了什么？
- 测试是否通过？
- 修了几轮？
- 哪些问题被强制通过？

### 3.4 真实画面优先

代码规则只能发现一部分问题。视觉产物最终以真实渲染为准。

因此 V2 必须引入截图审查，不能只用 layout / beauty / animation 三个静态 tester。

### 3.5 总导演优先于局部工种

PPT 是演讲材料，不是单页海报集合。

每页都过测试，不代表整套 Deck 好。必须有 deck-director 审：

- 叙事曲线
- 信息密度曲线
- 视觉主角分布
- 页面节奏变化
- 关键页记忆点
- 开场和收束质量

## 4. 四层角色架构

```text
Orchestrator 主控层
  └── dg-main-orchestrator-v2

Planning 规划层
  ├── dg-planner-v2
  └── dg-planning-reviewer

Production 生产层
  ├── dg-slide-dev-v2
  └── dg-component-refactor

Quality 质量层
  ├── dg-slide-tester-layout-v2
  ├── dg-slide-tester-beauty-v2
  ├── dg-slide-tester-animation-v2
  ├── dg-render-tester
  ├── dg-content-fidelity-tester
  ├── dg-presentation-effectiveness-tester
  └── dg-deck-director
```

## 5. 角色职责表

| 角色 | 核心职责 | 是否修改代码 | 是否必须每页运行 |
|---|---|---:|---:|
| main-orchestrator | 调度、状态、日志、manifest、修正循环 | 否 | 是 |
| planner | 读素材，产出计划和 page-design-guide | 可写基础文件 | 项目初始化 |
| planning-reviewer | 审规划是否误解素材 | 否 | 初始化后 |
| slide-dev | 开发页面，按测试报告修复 | 是 | 是 |
| layout-tester | 审布局反模式 | 否 | 是 |
| beauty-tester | 审视觉质感 | 否 | 是 |
| animation-tester | 审动画时序 | 否 | 是 |
| render-tester | 浏览器截图审查 | 否 | P0 必跑，复杂页强制 |
| content-fidelity | 审内容忠实度 | 否 | 复杂页/抽查 |
| presentation-effectiveness | 审可讲性 | 否 | 关键页/抽查 |
| deck-director | 审全局叙事和审美 | 否 | 每 5 页 + 收尾 |
| component-refactor | 抽象公共组件 | 是 | 条件触发 |

## 6. V2 推荐执行流

```text
Phase 0 初始化
  主 Agent 创建目录、日志、manifest 根目录

Phase 1 规划
  planner 读取素材，生成 dev-plan / page-design-guide / index.html
  planning-reviewer 审 page-design-guide
  planner 根据 review 修正

Phase 2 开发循环
  主 Agent 根据页面类型动态分批
  dev 开发本批页面
  layout / beauty / animation / render 并行测试
  content / presentation 按条件触发
  FAIL → resume dev 修复
  重测直到通过或标记低质量通过

Phase 3 全局审查
  deck-director 每 5 页审一次
  发现全局问题 → 回写 deck-review.md
  必要时触发跨页修复

Phase 4 收尾
  全量 render 截图
  全量 deck-director 终审
  生成 deck-scorecard
  打包 dist
```

## 7. 成功标准

一套 Deck 完成后，至少满足：

- 所有页面有明确认知目标。
- 所有页面通过 layout / beauty / animation / render 基础测试。
- 关键页通过 content-fidelity 和 presentation-effectiveness。
- 每 5 页有一次 deck-director 审查记录。
- 所有 Agent ID、输出文件、测试报告均有 manifest。
- dev-plan 状态完整，无隐性未处理项。
- lessons-learned 已沉淀本项目可复用经验。
- dist 可直接打开演示。
