# E2E UI 测试 Bug 报告

> 测试时间: 2026-05-21
> 测试环境: http://localhost:3001
> 测试工具: Playwright
> 测试结果: 9 passed, 3 failed

---

## Bug #1: 导航菜单缺少语义化属性

**严重程度**: 中
**页面**: Dashboard (所有页面)
**测试用例**: `Dashboard Page › should have navigation menu`

### 问题描述
导航菜单使用 Ant Design 的 `Sider` 和 `Menu` 组件，但缺少标准的 HTML 语义化属性（如 `nav`、`[role="navigation"]`），影响可访问性。

### 期望行为
导航菜单应具有 `nav` 标签或 `role="navigation"` 属性。

### 实际行为
页面中找不到 `nav`、`[role="navigation"]`、`.sidebar`、`.menu` 元素。

### 影响
- 屏幕阅读器等辅助技术无法正确识别导航区域
- 不符合 WCAG 可访问性标准

### 建议修复
在 `MainLayout.tsx` 中为侧边栏添加 `role="navigation"` 属性：
```tsx
<Sider
  role="navigation"
  aria-label="主导航"
  ...
>
```

---

## Bug #2: 客户列表页面数据加载问题

**严重程度**: 高
**页面**: /customers
**测试用例**: `Customers Page › should display customer list or empty state`

### 问题描述
客户列表页面加载后，找不到表格（`.ant-table`）或空状态（`.ant-empty`）元素。

### 期望行为
页面应显示客户列表表格，或在无数据时显示空状态提示。

### 实际行为
页面加载完成（等待3秒后），无法找到表格或空状态组件。

### 可能原因
1. API 请求失败但未显示错误状态
2. 数据加载状态处理不当
3. 组件渲染条件判断有误

### 影响
- 用户无法查看客户列表
- 无法确认是无数据还是加载失败

### 建议修复
1. 检查 `useCustomerStore` 的 `fetchCustomers` 方法是否正确处理错误
2. 确保在加载失败时显示错误提示
3. 确保在无数据时显示空状态组件

---

## Bug #3: 页面导航时认证状态丢失

**严重程度**: 严重
**页面**: 所有受保护页面
**测试用例**: `Navigation › should navigate between pages`

### 问题描述
在已登录状态下，使用 `page.goto()` 导航到其他页面时，页面被重定向到 `/login`，说明认证状态丢失。

### 期望行为
已登录用户应能正常访问所有受保护页面。

### 实际行为
```
导航到 /customers → 实际URL变为 /login
```

### 可能原因
1. `RequireAuth` 组件在每次导航时重新检查认证状态
2. `useAuthStore` 的 token 在页面导航时未正确持久化
3. 浏览器刷新导致状态丢失（SPA 应该不会）

### 影响
- 用户体验严重受损
- 无法正常使用应用的多页面功能
- 每次导航都需要重新登录

### 建议修复
1. 检查 `useAuthStore` 是否正确将 token 保存到 localStorage
2. 确认 `RequireAuth` 组件的认证检查逻辑
3. 检查是否有路由守卫在导航时清除认证状态

---

## 测试通过的功能

| 功能 | 状态 |
|------|------|
| 登录表单显示 | ✅ |
| 无效登录错误提示 | ✅ |
| 有效凭证登录成功 | ✅ |
| Dashboard 页面加载 | ✅ |
| 客户页面加载 | ✅ |
| 对话页面加载 | ✅ |
| 工作流页面加载 | ✅ |
| 分析页面加载 | ✅ |
| 设置页面加载 | ✅ |

---

## 优先修复建议

1. **P0 - Bug #3**: 认证状态丢失问题必须立即修复，影响核心功能
2. **P1 - Bug #2**: 客户列表加载问题影响主要业务功能
3. **P2 - Bug #1**: 导航可访问性问题，建议在功能稳定后修复

---

## 附件

- 测试配置: `playwright.config.ts`
- 测试文件: `tests/e2e/ui/app.spec.ts`
- 测试报告: `tests/e2e/ui/report/`
