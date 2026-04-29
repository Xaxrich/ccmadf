# 02｜目标目录结构

## 1. 推荐结构

```text
project/
  input/
    script.md                         # 原始口播稿 / PPT 素材
    assets/                           # 用户提供的图片、图标、数据等

  docs/
    dev-plan.md                       # 开发计划，由主 Agent 管理
    page-design-guide.md              # 页面认知设计，由 planner 生成
    planning-review.md                # 规划反审查报告
    main-log.md                       # 主流程日志
    lessons-learned.md                # 结构化经验库
    deck-review.md                    # deck-director 阶段审查
    deck-scorecard.md                 # 最终质量评分卡
    final-risk-list.md                # 最终风险清单

  pages/
    page01.html                       # 单页 section
    page02.html
    page03.html

  styles/
    tokens.css                        # 设计变量
    components.css                    # 通用组件
    animations.css                    # 动画系统
    layout.css                        # 通用布局

  scripts/
    deck.js                           # 幻灯片导航和播放
    build-deck.js                     # 合并 pages 生成 dist/index.html
    capture-page.js                   # 截图脚本

  output/
    index.html                        # 兼容旧方案的单文件输出
    dist/
      index.html                      # 最终交付文件

  test-reports/
    layout/
    beauty/
    animation/
    render/
    content/
    presentation/
    deck-director/

  screenshots/
    page01.png
    page02.png

  manifests/
    batch-001-dev-r1.json
    batch-001-layout-r1.json
    batch-001-render-r1.json

  tmp/
    browser-cache/
```

## 2. 文件职责

### input/

只放输入素材，不被开发 Agent 修改。

### docs/

承载项目级知识和状态。

- `dev-plan.md`：任务状态表。
- `page-design-guide.md`：每页认知目标和素材原文。
- `planning-review.md`：对 page-design-guide 的反审查。
- `main-log.md`：主 Agent 的流程日志。
- `lessons-learned.md`：跨页面复用经验。
- `deck-scorecard.md`：最终质量评分。

### pages/

每页一个文件。每个文件包含一个完整 section：

```html
<!-- page01: 标题 -->
<section class="page" id="page01">
  <style>
    #page01 .hero { ... }
  </style>
  <div class="page-content">
    ...
  </div>
</section>
```

### styles/

公共样式只放这里，不允许每页重复定义。

### scripts/

公共 JS、构建脚本、截图脚本。

### manifests/

每次 Agent 运行都写一个 manifest。它是防止 resume 串线的核心。

### test-reports/

每种测试维度单独目录。测试 Agent 只能写报告，不改源代码。

## 3. 从 V1 单文件迁移的最低成本方案

如果当前还不想拆分为多文件，可以先使用兼容模式：

```text
output/index.html
manifests/
test-reports/
screenshots/
docs/
```

P0 不依赖分文件结构。也就是说，可以先补：

1. manifest
2. planning-reviewer
3. render-tester
4. deck-director

然后再做 pages 拆分。

## 4. 文件权限建议

| 角色 | 可读 | 可写 |
|---|---|---|
| main-orchestrator | docs, manifests, reports 判定行 | docs/dev-plan, docs/main-log, manifests |
| planner | input, styles seed | docs/page-design-guide, docs/dev-plan, output/index.html |
| planning-reviewer | input, page-design-guide | docs/planning-review |
| slide-dev | docs, pages/output, styles | pages/output, docs/lessons-learned |
| testers | docs, pages/output, screenshots | test-reports, screenshots |
| deck-director | docs, screenshots, page files | deck-review, deck-scorecard |

## 5. 命名规范

### 页面

- `page01`
- `page02`
- `page03`

禁止混用 `p1`、`slide1`、`page-1`。

### 批次

- `batch-001`
- `batch-002`

### 运行轮次

- `r1`
- `r2`
- `r3`

### manifest

```text
{batch_id}-{role}-r{round}.json
```

例：

```text
batch-001-dev-r1.json
batch-001-render-r2.json
```
