# 03｜执行工作流

## 0. 总流程

```text
初始化
  ↓
规划：planner 生成 dev-plan / page-design-guide / 初始工程
  ↓
规划反审查：planning-reviewer 审 page-design-guide
  ↓
规划修正：planner 根据 review 修订
  ↓
动态组批：主 Agent 按页面类型和复杂度分批
  ↓
逐批开发：dev 开发页面
  ↓
多维测试：layout / beauty / animation / render
  ↓
条件测试：content / presentation
  ↓
失败修复：resume 原 dev 修复
  ↓
阶段总审：deck-director 每 5 页审一次
  ↓
全量终审：render 全量 + deck-director 终审
  ↓
打包交付
```

## 1. Phase 0：初始化

主 Agent 执行：

1. 确认 `SCRIPT_FILE`。
2. 确认 `OUTPUT_DIR`。
3. 创建目录结构。
4. 创建 `docs/main-log.md`。
5. 创建 `manifests/`。
6. 记录项目启动日志。

主 Agent 不读取素材全文，只记录路径。

## 2. Phase 1：规划

### 2.1 启动 planner

输入：

- `SCRIPT_FILE`
- `OUTPUT_DIR`
- 设计系统路径

输出：

- `docs/dev-plan.md`
- `docs/page-design-guide.md`
- `output/index.html` 或 `pages/` 初始结构
- `docs/lessons-learned.md`

### 2.2 启动 planning-reviewer

输入：

- `SCRIPT_FILE`
- `docs/page-design-guide.md`
- `docs/dev-plan.md`

输出：

- `docs/planning-review.md`

判定：

- PASS：进入开发。
- FAIL：resume planner 修订。

### 2.3 规划修正

planner 读取 `planning-review.md`，修正：

- 页面标题
- 核心信息
- 信息优先级
- 页面拆分/合并
- 叙事节奏
- 页面类型和复杂度标注

## 3. Phase 2：动态组批

主 Agent 从 dev-plan 读取所有待办页面，根据页面类型组批。

### 3.1 页面类型字段

```markdown
| # | 页面ID | 标题 | 类型 | 复杂度 | 状态 | 备注 |
|---|---|---|---|---:|---|---|
| 1 | page01 | 标题页 | cover | 1 | ⏳ | 单页开发 |
| 2 | page02 | 问题背景 | argument | 2 | ⏳ | 可两页一批 |
| 3 | page03 | 架构图 | architecture | 5 | ⏳ | 单页开发 |
```

### 3.2 批量规则

| 复杂度 | 批量 |
|---:|---:|
| 1 | 3 |
| 2 | 2 |
| 3 | 2 |
| 4 | 1 |
| 5 | 1 |

只要批次中包含复杂度 4 或 5 的页面，整批最多 1 页。

## 4. Phase 3：逐批开发

### 4.1 创建 dev manifest

主 Agent 先写：

```json
{
  "run_id": "batch-001-dev-r1",
  "role": "dg-slide-dev-v2",
  "pages": ["page01"],
  "round": 1,
  "status": "created"
}
```

### 4.2 启动 dev Agent

dev Agent 第一件事是写回 manifest：

```json
{
  "agent_id": "xxx",
  "status": "running",
  "started_at": "260429 1430"
}
```

开发完成后更新：

```json
{
  "status": "done",
  "output_files": ["pages/page01.html"],
  "finished_at": "260429 1438"
}
```

## 5. Phase 4：多维测试

每批开发完成后，主 Agent 并行启动：

- layout tester
- beauty tester
- animation tester
- render tester

复杂页额外启动：

- content-fidelity tester
- presentation-effectiveness tester

### 5.1 测试报告路径

```text
test-reports/layout/page01-layout.md
test-reports/beauty/page01-beauty.md
test-reports/animation/page01-animation.md
test-reports/render/page01-render.md
```

### 5.2 主 Agent 只读判定行

主 Agent 不读完整报告，只提取：

```markdown
### 判定：PASS
```

或：

```markdown
### 判定：FAIL
```

完整报告路径传给 dev Agent 读取。

## 6. Phase 5：修正循环

最多 3 轮。

```text
如果所有维度 PASS：页面完成
如果存在 FAIL：
  1. 收集失败报告路径
  2. resume 原 dev Agent
  3. dev 读取报告并修复
  4. 重测失败维度
  5. 直到 PASS 或第 3 轮强制低质量通过
```

### 6.1 冲突处理优先级

当报告建议冲突时：

```text
render > content > layout > presentation > beauty > animation
```

解释：

- 真实渲染问题优先于所有静态规则。
- 内容错误优先于视觉好看。
- 布局结构优先于表面美观。
- 可讲性优先于炫技动画。

## 7. Phase 6：阶段总审

每完成 5 页，或遇到关键章节结束，启动 deck-director。

deck-director 输出：

- `test-reports/deck-director/deck-review-001.md`

主 Agent 处理：

- 严重问题：阻断下一阶段。
- 中等问题：进入修正队列。
- 轻微问题：记录到 final-risk-list。

## 8. Phase 7：收尾

全部页面完成后：

1. 全量 build。
2. 全量 render 截图。
3. deck-director 终审。
4. 生成 deck-scorecard。
5. 生成 final-risk-list。
6. 打包交付。

## 9. 主流程伪代码

```pseudo
init_project()
run_planner()
run_planning_reviewer()
if planning_review.fail:
  resume_planner_to_fix()

batches = dynamic_batch(dev_plan)

for batch in batches:
  create_manifest(batch, role='dev')
  run_dev(batch)
  collect_dev_manifest()

  test_results = run_required_tests(batch)

  round = 1
  while has_fail(test_results) and round <= 3:
    reports = collect_fail_report_paths(test_results)
    resume_dev(batch.dev_agent_id, reports)
    test_results = rerun_failed_dimensions(batch)
    round += 1

  update_dev_plan(batch, test_results)

  if should_run_deck_director():
    run_deck_director()
    handle_deck_review()

final_render_all()
run_final_deck_director()
generate_scorecard()
package_dist()
```
