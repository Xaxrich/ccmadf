# 08｜从 V1 迁移到 V2

## 1. 不要一次性全改

V2 可以分三步落地。

```text
第一步：补 P0，不动整体结构
第二步：补 P1，提升工程结构
第三步：补 P2，做规模化能力
```

## 2. 第一阶段：只补 P0

保留原来的单文件 `index.html` 和三类 tester，只增加：

1. `manifests/`
2. `planning-reviewer`
3. `render-tester`
4. `deck-director`

此阶段不强制拆分 pages。

### 改动点

- 主 Agent 创建 manifest，不再用“最新文件”猜 ID。
- planner 完成后必须 planning review。
- 每页开发后必须截图。
- 每 5 页必须 deck-director 审查。

## 3. 第二阶段：补 P1

增加：

1. 动态批量。
2. 结构化 lessons-learned。
3. content-fidelity。
4. presentation-effectiveness。
5. pages 分文件。

### 改动点

- dev-plan 增加 page_type 和 complexity。
- dev Agent 优先写 `pages/pageNN.html`。
- build 脚本合并为 `dist/index.html`。
- 复杂页强制内容和可讲性测试。

## 4. 第三阶段：补 P2

增加：

1. component-refactor。
2. deck-scorecard。
3. 失败率统计。
4. 自动测试路由。
5. 最终交付包。

## 5. 迁移清单

### P0 清单

```text
□ 创建 manifests 目录
□ 添加 manifest 模板
□ 修改主 Agent：启动 Agent 前先建 manifest
□ 修改所有子 Agent：启动后写回 agent_id
□ 新增 planning-reviewer
□ 新增 render-tester
□ 新增 deck-director
□ 修改主流程：planning review 未通过不进入开发
□ 修改主流程：render FAIL 阻断交付
□ 修改主流程：每 5 页 deck review
```

### P1 清单

```text
□ dev-plan 增加 page_type / complexity
□ 添加动态批量规则
□ 重构 lessons-learned 结构
□ 新增 content-fidelity-tester
□ 新增 presentation-effectiveness-tester
□ 建立 pages/ styles/ scripts/ 目录
□ 添加 build-deck 脚本
```

### P2 清单

```text
□ 新增 component-refactor Agent
□ 新增 scorecard 模板
□ 新增成本统计字段
□ 新增失败率统计字段
□ 新增 final-risk-list
□ 新增 project package 输出流程
```

## 6. 保留 V1 中值得继续用的部分

- 主 Agent 不直接改 HTML/CSS。
- planner 先做 page-design-guide。
- dev 根据认知目标自主决定布局。
- tester 只读，不越权修改。
- 修正循环 resume 原 dev Agent。
- 测试报告只传路径给 dev。
- lessons-learned 写通用经验。

## 7. 必须废弃的部分

- 靠“最新 meta 文件”猜 Agent ID。
- dev 完成后“不需要打开浏览器验证”。
- 只靠 layout / beauty / animation 判断质量。
- 主 Agent 永远只看 PASS/FAIL，不看全局叙事。
- 固定 BATCH_SIZE 处理所有页面。
