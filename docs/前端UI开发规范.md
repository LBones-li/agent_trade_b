# 前端 UI 开发规范

> 项目：Trade AI Agent
> 技术栈：Vue 3 + TypeScript + Element Plus + Pinia
> 更新日期：2026-05-19

---

## 1. 目录结构

```
frontend/src/
├── api/               # 接口调用（按模块分文件）
├── components/        # 通用组件（按功能分组）
│   ├── Dashboard/
│   ├── ConversationView/
│   ├── WorkflowEditor/
│   └── Monitor/
├── composables/       # 组合式函数
├── layouts/           # 布局组件
├── router/            # 路由配置
├── stores/            # Pinia 状态管理
├── styles/            # 全局样式
├── types/             # TypeScript 类型定义
├── utils/             # 工具函数
└── views/             # 页面组件
```

---

## 2. Vue 3 Composition API 规范

### 2.1 组件模板

```vue
<script setup lang="ts">
// 1. 导入
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import type { Customer } from '@/types/customer'

// 2. Props & Emits
const props = defineProps<{
  customerId: number
}>()

const emit = defineEmits<{
  (e: 'update', data: Customer): void
}>()

// 3. Store
const authStore = useAuthStore()

// 4. 状态
const loading = ref(false)
const customer = ref<Customer | null>(null)

// 5. 计算属性
const displayName = computed(() => customer.value?.username ?? 'Unknown')

// 6. 方法
const fetchData = async () => {
  loading.value = true
  try {
    // ...
  } finally {
    loading.value = false
  }
}

// 7. 生命周期
onMounted(() => fetchData())
</script>

<template>
  <div class="customer-detail">
    <h2>{{ displayName }}</h2>
  </div>
</template>

<style scoped lang="scss">
.customer-detail {
  padding: 16px;
}
</style>
```

### 2.2 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 组件文件 | PascalCase | `CustomerDetail.vue` |
| 组合式函数 | use前缀 | `useLoading.ts` |
| Store | use前缀 + Store后缀 | `useAuthStore` |
| 类型文件 | kebab-case | `customer.ts` |
| 工具函数 | camelCase | `formatDate()` |

---

## 3. Element Plus 使用规范

### 3.1 按需引入

```typescript
// 已配置 auto-import，无需手动引入
// 直接在模板中使用
<template>
  <el-button type="primary">Submit</el-button>
  <el-table :data="list">
    <el-table-column prop="name" label="Name" />
  </el-table>
</template>
```

### 3.2 表单规范

```vue
<el-form :model="form" :rules="rules" ref="formRef">
  <el-form-item label="用户名" prop="username">
    <el-input v-model="form.username" placeholder="请输入用户名" />
  </el-form-item>
</el-form>
```

### 3.3 消息提示

```typescript
import { ElMessage, ElMessageBox } from 'element-plus'

// 成功提示
ElMessage.success('操作成功')

// 确认对话框
await ElMessageBox.confirm('确认删除？', '提示')
```

---

## 4. 状态管理规范 (Pinia)

```typescript
// stores/auth.ts
export const useAuthStore = defineStore('auth', () => {
  // state
  const token = ref<string | null>(null)
  const user = ref<User | null>(null)

  // getters
  const isAuthenticated = computed(() => !!token.value)

  // actions
  async function login(username: string, password: string) {
    const res = await api.post('/auth/login/json', { username, password })
    token.value = res.data.access_token
  }

  function logout() {
    token.value = null
    user.value = null
  }

  return { token, user, isAuthenticated, login, logout }
})
```

---

## 5. API 调用规范

```typescript
// api/customer.ts
import api from './index'
import type { Customer, CustomerCreate } from '@/types/customer'

export const customerApi = {
  list: (params?: Record<string, any>) =>
    api.get('/customers', { params }),

  get: (id: number) =>
    api.get(`/customers/${id}`),

  create: (data: CustomerCreate) =>
    api.post('/customers', data),

  update: (id: number, data: Partial<CustomerCreate>) =>
    api.put(`/customers/${id}`, data),

  delete: (id: number) =>
    api.delete(`/customers/${id}`),
}
```

---

## 6. 样式规范

### 6.1 SCSS 变量

```scss
// styles/variables.scss
$primary-color: #409eff;
$success-color: #67c23a;
$warning-color: #e6a23c;
$danger-color: #f56c6c;
$text-primary: #303133;
$text-secondary: #909399;
$bg-color: #f5f7fa;
```

### 6.2 BEM 命名

```scss
.customer-card {
  &__header {
    display: flex;
    justify-content: space-between;
  }
  &__body {
    padding: 16px;
  }
  &--active {
    border-color: $primary-color;
  }
}
```

### 6.3 响应式断点

```scss
// 移动端
@media (max-width: 768px) { ... }
// 平板
@media (min-width: 768px) and (max-width: 1024px) { ... }
// 桌面
@media (min-width: 1024px) { ... }
```

---

## 7. 路由规范

```typescript
// router/index.ts
{
  path: 'customers',
  name: 'Customers',
  component: () => import('@/views/Customers.vue'),
  meta: { title: '客户管理', requiresAuth: true },
}
```

- 路由懒加载
- meta 中配置 title 和权限
- 嵌套路由使用 MainLayout

---

## 8. 类型定义规范

```typescript
// types/customer.ts
export interface Customer {
  id: number
  username: string | null
  platform: string | null
  email: string | null
  status: CustomerStatus
  // ...
}

export type CustomerStatus = 'new' | 'contacted' | 'engaged' | 'converted' | 'lost'

export interface CustomerCreate {
  username?: string
  platform?: string
  email?: string
  // ...
}
```
