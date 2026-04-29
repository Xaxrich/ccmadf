# 项目类型插件：API Service

## 定制门禁

在通用六层门禁基础上，API Service 项目增加以下门禁：

| 门禁 | 触发时机 | 说明 |
|---|---|---|
| contract-testing | API 开发完成后 | OpenAPI/GraphQL 契约一致性 |
| load-testing | 性能关键 API | 并发承载能力 |
| rate-limiting | 公开 API | 限流策略合规 |

## 角色推荐增强

| 任务类型 | 首选角色 | 备选角色 |
|---|---|---|
| rest-api | api-designer | backend-developer |
| graphql-api | graphql-architect | backend-developer |
| auth-service | security-engineer | backend-developer |
| database-layer | database-administrator | backend-developer |
| cache-layer | backend-developer | devops-engineer |
| message-queue | backend-developer | data-engineer |

## 工程结构推荐

```text
src/
  handlers/          # 请求处理器
  services/          # 业务逻辑层
  repositories/      # 数据访问层
  models/            # 数据模型
  middleware/        # 中间件
  routes/            # 路由定义
  config/            # 配置文件
tests/
  unit/              # 单元测试
  integration/       # 集成测试
  contract/          # 契约测试
```

## 验收标准增强

- [ ] API 文档完整（OpenAPI/Swagger）
- [ ] 错误响应格式统一
- [ ] 认证/授权边界完整
- [ ] 速率限制配置正确
- [ ] 健康检查接口可用
- [ ] 可 Docker 化部署
