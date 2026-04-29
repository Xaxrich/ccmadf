# 01｜P0 / P1 / P2 改造方案

## P0：必须立刻改的底线能力

P0 的目标不是高级，而是防止系统在真实执行中失控。

### P0-1：任务级 Agent 身份绑定

#### 问题

原方案通过文件系统获取“最新 agent meta 文件”来推断 Agent ID。并发开发和后台测试时，这个方案容易串线。

#### 改造

每次启动 Agent 前，主 Agent 先创建 run-manifest 草稿：

```json
{
  "run_id": "batch-001-dev-r1",
  "role": "dg-slide-dev-v2",
  "pages": ["page01", "page02"],
  "status": "created",
  "agent_id": null,
  "input_files": [],
  "output_files": [],
  "started_at": null,
  "finished_at": null
}
```

Agent 启动后第一件事：把自己的 Agent ID、开始时间、任务范围写入同一个 manifest。

主 Agent 后续只读取当前 run_id 对应 manifest，不再猜“最新 Agent”。

#### 验收标准

- 每个 Agent run 都有唯一 run_id。
- 每个 run_id 都绑定 agent_id。
- 修正循环只能 resume manifest 中记录的 agent_id。
- 没有 manifest 的 run 不允许进入修正循环。

---

### P0-2：规划反审查 planning-reviewer

#### 问题

planner 一旦误解素材，后续 dev 和 tester 会在错误方向上精修。

#### 改造

planner 产出 page-design-guide 后，必须由 planning-reviewer 审查：

- 核心信息是否来自素材。
- 信息优先级是否合理。
- 是否遗漏关键数据和转折。
- 是否存在标题泛化、口号化。
- 是否有页面内容过载。
- 页与页之间是否有逻辑断裂。

planning-reviewer 只输出问题和修改建议，不直接改文件。planner resume 后修正。

#### 验收标准

- `docs/planning-review.md` 存在。
- 所有严重问题必须被 planner 修复或标注“接受风险”。
- 未通过 planning review，不进入开发阶段。

---

### P0-3：真实渲染测试 render-tester

#### 问题

layout / beauty / animation 主要从代码角度审查。视觉产物最终应该看浏览器截图。

#### 改造

新增 render-tester：

- 打开 index.html 或 page preview。
- 跳转到目标页面。
- 截图保存到 `screenshots/pageNN.png`。
- 检查文字溢出、遮挡、视觉重心、底部字幕空间、缩放后表现。
- 输出 `test-reports/render/pageNN-render.md`。

#### 验收标准

- 每页至少有一张最终截图。
- render FAIL 必须优先于 beauty PASS。
- 复杂页、数据页、架构页必须强制 render。

---

### P0-4：全局导演 deck-director

#### 问题

局部页面都合格，不代表整套 PPT 成立。

#### 改造

新增 deck-director：

- planner 完成后审一次页面结构。
- 每完成 5 页审一次局部 Deck。
- 全部页面完成后做终审。

重点检查：

- 叙事曲线是否成立。
- 页面主角类型是否重复。
- 信息密度是否有节奏。
- 关键页是否足够有记忆点。
- 开场、转场、结尾是否承担对应功能。

#### 验收标准

- `test-reports/deck-director/` 中有阶段性报告。
- deck-director 的严重问题必须被处理或接受风险。
- 最终交付前必须生成 `docs/deck-scorecard.md`。

---

## P1：应该尽快改的工程能力

P1 的目标是让框架从 Demo 变成可长期维护的工程系统。

### P1-1：从单文件走向可拆分工程结构

#### 现状

所有页面写在一个 index.html 里，短期交付快，但长期会膨胀。

#### 改造路径

分三阶段迁移：

```text
阶段 A：保留单文件，但建立 section 边界和 manifest
阶段 B：每页写入 pages/pageNN.html，再由 build 脚本合并
阶段 C：公共样式、组件、动画拆到 styles/ 和 scripts/
```

#### 验收标准

- dev Agent 每次只处理目标页面文件。
- build 脚本能生成最终 index.html。
- 公共 CSS 不在页面内重复定义。

---

### P1-2：动态批量策略

#### 问题

固定 BATCH_SIZE 不适合所有页面。

#### 改造

由 planner 给每页标记页面类型和复杂度：

| 页面类型 | 默认批量 |
|---|---:|
| 标题页 | 1 |
| 过渡页 | 1 |
| 普通观点页 | 2 |
| 结构相似信息页 | 3 |
| 架构图页 | 1 |
| 数据页 | 1 |
| 流程页 | 1 |
| 总结页 | 1 |

主 Agent 根据页面类型自动组批。

#### 验收标准

- dev-plan 中包含 `page_type` 和 `complexity` 字段。
- 批次不是简单按页码切分，而是按复杂度组合。

---

### P1-3：结构化 lessons-learned

#### 问题

经验库如果一直追加，会变成低价值长文。

#### 改造

按问题类型和页面类型管理：

```markdown
## Layout
### 双栏对比
### 流程页
### 数据页

## Beauty
### 深色背景
### 卡片质感
### 高光与氛围

## Animation
### 信息递进
### 同组元素
### 页面转场

## Content
### 数据页
### 架构页
### 观点页
```

每条经验必须满足：

- 去掉具体页码后仍可复用。
- 能指导下一次决策。
- 不与已有规则重复。

#### 验收标准

- 每轮修复后只写入通用经验。
- 每 10 页做一次经验库压缩。

---

### P1-4：内容忠实度和可讲性测试

#### 新增 content-fidelity-tester

检查页面是否忠实素材：

- 是否改错原意。
- 是否遗漏关键数据。
- 标题是否过度拔高。
- 是否把背景信息误当核心结论。

#### 新增 presentation-effectiveness-tester

检查页面是否适合被讲：

- 3 秒是否看懂主信息。
- 页面是否抢讲者的话。
- 讲者是否能顺着页面自然讲。
- 动画是否帮助表达。

#### 验收标准

- 关键页必须通过这两个维度。
- 普通页可抽查。

---

## P2：后续增强能力

P2 的目标是让框架走向规模化复用和产品化管理。

### P2-1：组件抽象 Agent

当多个页面重复出现类似结构时，触发 component-refactor：

- 抽公共 CSS class。
- 抽通用组件片段。
- 更新组件使用文档。
- 避免每页重复写私有样式。

### P2-2：质量评分卡

每页形成结构化评分：

| 维度 | 权重 | 分数 |
|---|---:|---:|
| 内容忠实度 | 20% |  |
| 认知清晰度 | 20% |  |
| 布局结构 | 15% |  |
| 视觉质感 | 15% |  |
| 动画表达 | 10% |  |
| 真实渲染 | 10% |  |
| 可讲性 | 10% |  |

### P2-3：成本和失败率统计

记录：

- 每页开发轮数。
- 每页测试失败维度。
- 每类页面平均失败率。
- 哪些规则最常触发。
- 哪些 Agent 最容易误判。

### P2-4：页面类型自动路由

planner 标记页面类型后，主 Agent 自动决定：

- 是否强制 render。
- 是否强制 content-fidelity。
- 是否单页开发。
- 是否需要 deck-director 提前介入。

### P2-5：最终交付包

自动生成：

- `dist/index.html`
- `screenshots/`
- `docs/deck-scorecard.md`
- `docs/final-risk-list.md`
- `docs/reusable-lessons.md`
- `project.zip`

---

## 优先级总表

| 优先级 | 模块 | 是否阻断交付 | 改造价值 |
|---|---|---:|---|
| P0 | run-manifest | 是 | 防止 Agent 串线 |
| P0 | planning-reviewer | 是 | 防止方向错误 |
| P0 | render-tester | 是 | 防止伪质量 |
| P0 | deck-director | 是 | 防止整体平庸 |
| P1 | 分文件结构 | 否 | 提升可维护性 |
| P1 | 动态批量 | 否 | 提升效率和质量平衡 |
| P1 | 结构化经验库 | 否 | 防止经验膨胀 |
| P1 | 内容/可讲性测试 | 否 | 提升表达质量 |
| P2 | 组件抽象 | 否 | 提升复用 |
| P2 | 评分卡 | 否 | 量化质量 |
| P2 | 成本统计 | 否 | 优化流程 |
| P2 | 自动路由 | 否 | 提升规模化能力 |
