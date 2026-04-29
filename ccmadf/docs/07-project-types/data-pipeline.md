# 项目类型插件：Data Pipeline

## 定制门禁

在通用六层门禁基础上，Data Pipeline 项目增加以下门禁：

| 门禁 | 触发时机 | 说明 |
|---|---|---|
| data-quality | 数据转换后 | 数据完整性、一致性、准确性 |
| schema-evolution | schema 变更 | 向后兼容性 |
| lineage | 复杂管道 | 数据血缘追踪 |

## 角色推荐增强

| 任务类型 | 首选角色 | 备选角色 |
|---|---|---|
| etl-pipeline | data-engineer | ml-engineer |
| data-modeling | data-scientist | database-administrator |
| ml-pipeline | ml-engineer | data-engineer |
| feature-store | ml-engineer | data-engineer |
| data-validation | data-analyst | qa-expert |

## 工程结构推荐

```text
src/
  extractors/        # 数据提取
  transformers/      # 数据转换
  loaders/           # 数据加载
  validations/       # 数据校验
  schemas/           # 数据模型
  configs/           # 管道配置
tests/
  unit/              # 单元测试
  integration/       # 集成测试
  data-quality/      # 数据质量测试
```

## 验收标准增强

- [ ] 数据完整性检查通过
- [ ] 异常数据有处理策略
- [ ] 管道可重跑、可回滚
- [ ] 监控和告警配置
- [ ] 数据血缘可追踪
