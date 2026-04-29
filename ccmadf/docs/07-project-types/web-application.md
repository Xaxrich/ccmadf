# 项目类型插件：Web Application

## 定制门禁

在通用六层门禁基础上，Web Application 项目增加以下门禁：

| 门禁 | 触发时机 | 说明 |
|---|---|---|
| performance | 用户可见页面完成后 | 加载时间、交互响应、内存占用 |
| cross-browser | 关键页面完成后 | 主流浏览器兼容性 |
| responsive | 所有 UI 任务 | 响应式布局适配 |
| seo | 公开页面 | SEO 基础合规 |

## 角色推荐增强

| 任务类型 | 首选角色 | 备选角色 |
|---|---|---|
| react-component | react-specialist | frontend-developer |
| nextjs-feature | nextjs-developer | react-specialist |
| vue-component | vue-expert | frontend-developer |
| angular-module | angular-architect | frontend-developer |
| css-styling | frontend-developer | ui-designer |
| api-integration | fullstack-developer | backend-developer |
| state-management | react-specialist / vue-expert | frontend-developer |

## 工程结构推荐

```text
src/
  components/        # 可复用组件
  pages/             # 页面级组件
  hooks/             # 自定义 hooks
  utils/             # 工具函数
  services/          # API 服务层
  styles/            # 全局样式
  types/             # TypeScript 类型
public/
  assets/            # 静态资源
tests/
  unit/              # 单元测试
  integration/       # 集成测试
  e2e/               # E2E 测试
```

## 验收标准增强

- [ ] Lighthouse 性能评分 >= 80
- [ ] 可访问性评分 >= 90
- [ ] 核心功能在 Chrome/Firefox/Safari 正常
- [ ] 移动端布局正确
- [ ] 构建产物可部署
