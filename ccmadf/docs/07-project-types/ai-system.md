# 项目类型插件：AI System

## 定制门禁

在通用六层门禁基础上，AI System 项目增加以下门禁：

| 门禁 | 触发时机 | 说明 |
|---|---|---|
| prompt-quality | prompt 工程后 | 提示词质量、鲁棒性 |
| model-evaluation | 模型集成后 | 准确性、偏见、安全性 |
| guardrail | AI 功能上线前 | 输出过滤、安全边界 |

## 角色推荐增强

| 任务类型 | 首选角色 | 备选角色 |
|---|---|---|
| llm-workflow | llm-architect | ai-engineer |
| prompt-engineering | prompt-engineer | ai-engineer |
| rag-system | ai-engineer | llm-architect |
| model-deployment | mlops-engineer | ml-engineer |
| ai-feature | ai-engineer | fullstack-developer |

## 工程结构推荐

```text
src/
  models/            # 模型定义和封装
  prompts/           # 提示词模板
  pipelines/         # AI 处理管道
  evaluators/        # 评估工具
  guardrails/        # 安全过滤
  integrations/      # 外部模型集成
tests/
  unit/              # 单元测试
  eval/              # 模型评估
  safety/            # 安全性测试
```

## 验收标准增强

- [ ] 模型输出可解释
- [ ] 偏见和公平性检查通过
- [ ] 有害内容过滤有效
- [ ] 降级策略（模型不可用时的 fallback）
- [ ] 提示词注入防护
- [ ] 成本和延迟可控
