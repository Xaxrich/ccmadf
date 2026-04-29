# 06｜经验库规范

## 1. 经验库的目的

经验库不是记录"这次改了什么"，而是沉淀"下次怎样少犯同类错误"。

## 2. 写入原则

每条经验必须满足：

1. 去掉任务ID仍然成立。
2. 能指导下一次设计或开发决策。
3. 不只是一个配置值或代码片段。
4. 不和已有经验重复。
5. 不把偶然情况升级成通用规则。

## 3. 禁止写法

```markdown
- task-003 的左边距改成 128px。
- 这个函数参数顺序改一下。
- 下次注意好看一点。
- 所有接口都加缓存。
```

## 4. 推荐写法

```markdown
- 双栏对比布局中，两栏应朝分隔线形成视觉对话，不要都朝容器中心对齐。
- 数据 API 必须返回解释性判断字段，否则客户端只看到数字，看不到结论。
- 复杂流程超过 5 步时，不要横向平铺，应拆成主路径和分支说明。
- 深色主题中的高亮只服务主视觉，不应每个卡片都加高光。
- 认证接口必须在响应头中返回 rate-limit 信息，方便客户端做退避策略。
```

## 5. 推荐结构

```markdown
# Lessons Learned

## Correctness
### 逻辑错误
### 类型安全
### 错误处理

## Structural
### 架构边界
### 耦合与内聚
### 设计模式

## Security
### 输入验证
### 认证授权
### 密钥管理

## Integration
### API 契约
### 数据库交互
### 外部依赖

## Quality
### 代码风格
### 测试策略
### 可维护性

## Acceptance
### 需求理解
### UX 一致性
### 性能

## Agent 使用
### 角色选择
### 上下文注入
### 修正循环
```

## 6. 写入时机

- producer 修复后，如果发现通用经验，写入。
- project-director 发现全局问题后，写入。
- final review 后，主 Agent 整理可复用经验。

## 7. 压缩机制

每 10 个任务或每个项目结束后，执行一次经验库压缩：

1. 删除重复经验。
2. 合并相似经验。
3. 删除过细经验。
4. 把任务级经验抽象成模式级经验。
5. 输出 `docs/reusable-lessons.md`。

## 8. Agent 使用规则

producer Agent 不应该每次读完整经验库。主 Agent 根据任务类型提取相关章节：

| 任务类型 | 必读经验章节 |
|---|---|
| api-development | Correctness/错误处理, Security/输入验证, Integration/API 契约 |
| component-development | Structural/架构边界, Quality/可维护性, Acceptance/UX 一致性 |
| database-schema | Structural/耦合与内聚, Integration/数据库交互, Correctness/类型安全 |
| infrastructure-setup | Security/密钥管理, Integration/外部依赖, Structural/架构边界 |
| refactoring | Quality/可维护性, Structural/设计模式, Correctness/逻辑错误 |
| security-hardening | Security/全部章节, Correctness/错误处理 |
| ai-feature | Correctness/逻辑错误, Acceptance/需求理解, Quality/测试策略 |
