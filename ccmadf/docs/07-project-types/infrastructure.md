# 项目类型插件：Infrastructure

## 定制门禁

在通用六层门禁基础上，Infrastructure 项目增加以下门禁：

| 门禁 | 触发时机 | 说明 |
|---|---|---|
| drift-detection | 基础设施变更后 | 实际状态与声明状态一致性 |
| compliance | 生产环境 | 合规性检查 |
| cost-analysis | 资源定义后 | 成本估算合理性 |

## 角色推荐增强

| 任务类型 | 首选角色 | 备选角色 |
|---|---|---|
| terraform-module | terraform-engineer | devops-engineer |
| k8s-manifest | kubernetes-specialist | devops-engineer |
| ci-cd-pipeline | devops-engineer | build-engineer |
| monitoring-setup | sre-engineer | devops-engineer |
| network-config | network-engineer | cloud-architect |

## 工程结构推荐

```text
terraform/
  modules/           # 可复用模块
  environments/      # 环境配置
  variables/         # 变量定义
kubernetes/
  manifests/         # K8s 资源配置
  helm-charts/       # Helm 包
ci-cd/
  pipelines/         # 流水线定义
  scripts/           # 辅助脚本
monitoring/
  dashboards/        # 监控面板
  alerts/            # 告警规则
```

## 验收标准增强

- [ ] 基础设施可重复部署
- [ ] 状态文件管理正确
- [ ] 秘密管理合规
- [ ] 回滚策略存在
- [ ] 成本在预算内
- [ ] 灾难恢复方案文档化
