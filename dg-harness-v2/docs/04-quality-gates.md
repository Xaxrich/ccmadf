# 04｜质量门禁设计

## 1. 总原则

质量门禁不是为了追求“每个 Agent 都说 PASS”，而是防止以下四类失败：

1. 方向错：页面理解和素材不一致。
2. 画面错：真实渲染有遮挡、溢出、失衡。
3. 表达错：页面不好讲，观众看不懂。
4. 全局错：单页合格，但整套 Deck 没有节奏。

## 2. 门禁分层

```text
规划门禁：planning-reviewer
页面门禁：layout / beauty / animation / render
内容门禁：content-fidelity
表达门禁：presentation-effectiveness
全局门禁：deck-director
交付门禁：final scorecard
```

## 3. 必跑门禁

| 阶段 | 门禁 | 是否阻断 |
|---|---|---:|
| planner 后 | planning-reviewer | 是 |
| 每页开发后 | layout | 是 |
| 每页开发后 | beauty | 是 |
| 每页开发后 | animation | 是 |
| 每页开发后 | render | 是 |
| 关键页 | content-fidelity | 是 |
| 关键页 | presentation-effectiveness | 可阻断 |
| 每 5 页 | deck-director | 是 |
| 收尾 | final render + deck-director | 是 |

## 4. PASS / FAIL 标准

### layout

FAIL 条件：

- 反模式违规。
- 内容区域超出安全边界。
- 关键元素未对齐。
- 视觉层级无法通过空间关系识别。

### beauty

FAIL 条件：

- 卡片无边框或无层次。
- 背景缺少氛围。
- 质感粗糙。
- 色彩语义混乱。
- 装饰元素干扰内容。

### animation

FAIL 条件：

- delay 间距不足。
- 信息出场顺序违背叙事。
- 入场方向和语义冲突。
- 核心结论过早或过晚出现。

### render

FAIL 条件：

- 文本溢出。
- 元素遮挡。
- 页面缩放后崩坏。
- 底部字幕空间不足。
- 视觉重心明显偏移。
- 截图与代码预期不一致。

### content-fidelity

FAIL 条件：

- 改写错误。
- 核心结论不来自素材。
- 漏掉关键数据。
- 标题过度拔高。
- 把背景信息当成结论。

### presentation-effectiveness

FAIL 条件：

- 3 秒看不懂主信息。
- 页面不能支撑讲者自然讲述。
- 信息密度明显过高。
- 页面抢话，讲者只能读屏。
- 动画只是炫技，不服务表达。

### deck-director

FAIL 条件：

- 连续 3 页视觉主角类型重复。
- 中段缺少节奏变化。
- 关键结论页没有记忆点。
- 开场不能建立问题感。
- 结尾不能收束观点。
- 全局风格割裂。

## 5. 问题等级

| 等级 | 定义 | 处理方式 |
|---|---|---|
| Critical | 阻断理解、阻断演示、内容错误 | 必须修 |
| Major | 明显影响质量，但不至于完全不可用 | 默认修；不能修需记录风险 |
| Minor | 不影响核心表达的细节问题 | 可排入最后统一修 |
| Suggestion | 优化建议 | 不阻断 |

## 6. 冲突处理

如果不同 tester 意见冲突，按以下优先级：

```text
内容正确性 > 真实渲染 > 认知清晰度 > 布局结构 > 可讲性 > 视觉质感 > 动画表现
```

例：

- beauty 认为某个大字标题更有冲击力，但 render 发现溢出，听 render。
- animation 认为结论最后出现更戏剧化，但 presentation 认为讲述不自然，听 presentation。
- layout 认为三栏结构规整，但 content-fidelity 发现丢了关键逻辑，听 content。

## 7. 强制低质量通过规则

最多修 3 轮。第 3 轮仍 FAIL 时，可以标记：

```markdown
⚠️ 低质量通过
```

但必须写入：

- 失败维度
- 问题等级
- 未修原因
- 对演示影响
- 后续修复建议

低质量通过不能静默发生。

## 8. 最终评分卡

```markdown
# Deck Scorecard

| 页面 | 内容 | 认知 | 布局 | 视觉 | 动画 | 渲染 | 可讲性 | 总分 | 状态 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| page01 | 90 | 88 | 92 | 85 | 80 | 95 | 90 | 89 | PASS |
```

建议阈值：

- 90+：可作为模板页。
- 80—89：可交付。
- 70—79：低质量通过。
- 70 以下：不建议交付。
