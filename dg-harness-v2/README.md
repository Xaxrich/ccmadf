# DG Harness V2 — HTML 幻灯片多智能体开发框架

这是一套面向 HTML 幻灯片项目的多智能体开发框架。它不是“让 AI 一次生成 PPT”的提示词，而是一套可恢复、可审查、可迭代的 Agent Harness。

## 一句话定位

把 HTML 幻灯片开发拆成“规划 → 反审查 → 开发 → 多维测试 → 真实渲染 → 全局导演 → 经验沉淀”的工程流程，让 AI 像一个受控的小型产品研发团队一样工作。

## V2 相比 V1 的核心变化

### P0：稳定性和质量底线

1. 用 `run-manifest` 绑定任务和 Agent ID，不再靠“最新 meta 文件”猜测 Agent。
2. 增加 `planning-reviewer`，在开发前反审查 page-design-guide，避免早期理解错误被后续放大。
3. 增加 `render-tester`，基于真实浏览器截图检查页面，不只看 HTML/CSS。
4. 增加 `deck-director`，定期做全局叙事、审美和节奏审查，避免局部合格、整体平庸。

### P1：工程可扩展性

1. 支持从单文件 `index.html` 逐步迁移到 `pages/ + styles/ + scripts/ + build` 的分文件结构。
2. 动态批量策略：不同页面类型使用不同 BATCH_SIZE。
3. 结构化 `lessons-learned`，按问题类型和页面类型沉淀经验。
4. 增加 `content-fidelity-tester` 和 `presentation-effectiveness-tester`，补齐内容忠实度和可讲性审查。

### P2：规模化和产品化增强

1. 增加 `component-refactor`，沉淀可复用页面组件。
2. 增加质量评分卡、成本统计、失败率统计。
3. 支持页面类型识别和自动测试路由。
4. 支持最终交付前的一键全量验收清单。

## 推荐目录

```text
project/
  input/
    script.md
  output/
    index.html
    dist/
  pages/
    page01.html
    page02.html
  styles/
    tokens.css
    components.css
    animations.css
  scripts/
    deck.js
    build-deck.js
  docs/
    dev-plan.md
    page-design-guide.md
    planning-review.md
    main-log.md
    lessons-learned.md
    deck-scorecard.md
  test-reports/
    layout/
    beauty/
    animation/
    render/
    content/
    presentation/
    deck-director/
  manifests/
    batch-001-dev.json
    batch-001-layout.json
    batch-001-render.json
  screenshots/
    page01.png
    page02.png
```

## 你应该从哪里开始看

1. `00-framework-overview.md`：完整框架总览。
2. `01-p0-p1-p2-upgrade-plan.md`：P0/P1/P2 改造清单。
3. `03-execution-workflow.md`：主流程如何跑。
4. `agents/`：可复制到 Claude Code / 其他 Agent 系统里的角色提示词。
5. `templates/`：计划、日志、manifest、报告模板。

## 使用原则

- 主 Agent 只做调度，不直接改代码。
- 所有中间状态写文件，不依赖对话记忆。
- 开发失败后 resume 原开发 Agent，不新开 Agent 修。
- 测试 Agent 只读，不直接修改代码。
- 真实画面比代码规则更重要。
- 全局叙事和审美必须定期审查。
