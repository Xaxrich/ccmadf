# 06｜动态批量策略

## 1. 为什么不用固定 BATCH_SIZE

固定批量有两个问题：

1. 简单页一页一页做，效率低。
2. 复杂页三页一批，质量容易崩。

V2 用页面类型和复杂度决定批量。

## 2. 页面类型

| 类型 | 说明 | 默认复杂度 | 默认批量 |
|---|---|---:|---:|
| cover | 标题页 | 3 | 1 |
| agenda | 目录页 | 2 | 2 |
| transition | 过渡页 | 2 | 1 |
| argument | 观点页 | 2 | 2 |
| comparison | 对比页 | 3 | 1 |
| data | 数据页 | 4 | 1 |
| process | 流程页 | 4 | 1 |
| architecture | 架构图页 | 5 | 1 |
| case | 案例页 | 3 | 1 |
| summary | 总结页 | 3 | 1 |
| appendix | 附录页 | 1 | 3 |

## 3. 复杂度判断

### 复杂度 1

- 文本少。
- 无图表。
- 无复杂布局。
- 可模板化。

### 复杂度 2

- 普通观点页。
- 1 个核心观点 + 2—3 个支撑点。

### 复杂度 3

- 需要明显视觉主角。
- 有轻量对比或结构关系。

### 复杂度 4

- 数据、流程、分层结构。
- 信息密度高。
- 需要真实渲染强审。

### 复杂度 5

- 架构图、系统图、复杂时间线、多对象关系。
- 必须单页开发。
- 必须 render + content + presentation。

## 4. 动态组批规则

```pseudo
batch = []
for page in pages:
  if page.complexity >= 4:
    flush(batch)
    create_single_page_batch(page)
  else:
    if batch.size < allowed_size and compatible(page, batch):
      batch.append(page)
    else:
      flush(batch)
      batch = [page]
```

## 5. 兼容性判断

可以同批：

- 同一章节中的普通观点页。
- 结构相似的列表页。
- 附录页。

不建议同批：

- 标题页 + 架构页。
- 数据页 + 总结页。
- 两个都需要强视觉记忆点的页面。
- 连续两个复杂流程页。

## 6. 批量与测试关系

开发批量和测试批量可以一致，但 render tester 可以按页独立输出截图。

建议：

- layout / beauty / animation：按批测试。
- render：按页截图，但可一个 Agent 连续处理。
- content / presentation：只对关键页或复杂页触发。

## 7. dev-plan 增强字段

```markdown
| # | 页面ID | 标题 | 类型 | 复杂度 | 是否关键页 | 批次 | 状态 | 备注 |
|---|---|---|---|---:|---|---|---|---|
| 1 | page01 | 标题页 | cover | 3 | 是 | batch-001 | ⏳ | 单页 |
```

## 8. 触发 deck-director 的条件

- 每完成 5 页。
- 一个章节完成。
- 连续两页低质量通过。
- 任意关键页被标记低质量通过。
- 页面主角类型连续重复 3 次。
