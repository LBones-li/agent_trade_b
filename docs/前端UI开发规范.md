# 前端 UI 开发规范

> 项目：Trade AI Agent
> 技术栈：React 18 + TypeScript + Ant Design 5 + Zustand
> 更新日期：2026-05-19

---

## 1. 目录结构

```
frontend/src/
├── api/               # 接口调用（统一导出）
├── components/        # 通用组件（按功能分组）
│   ├── Dashboard/
│   ├── ConversationView/
│   ├── WorkflowEditor/
│   └── Monitor/
├── layouts/           # 布局组件
├── router/            # 路由配置
├── stores/            # Zustand 状态管理
├── styles/            # 全局样式
├── types/             # TypeScript 类型定义
├── utils/             # 工具函数
└── views/             # 页面组件
```

---

## 2. React 组件规范

### 2.1 函数组件模板

```tsx
import { useEffect, useState } from 'react'
import { Card, Table, Tag, Spin } from 'antd'
import { customerApi } from '../api'
import { useAuthStore } from '../stores/auth'
import type { Customer } from '../types/customer'

interface CustomerListProps {
  platform?: string
}

export default function CustomerList({ platform }: CustomerListProps) {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const user = useAuthStore((s) => s.user)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await customerApi.list({ platform })
        setCustomers(data)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [platform])

  if (loading) return <Spin size="large" />

  return (
    <Card title="Customers">
      <Table
        dataSource={customers}
        rowKey="id"
        columns={[
          { title: 'Name', dataIndex: 'username' },
          { title: 'Platform', dataIndex: 'platform' },
          {
            title: 'Status', dataIndex: 'status',
            render: (v: string) => <Tag>{v}</Tag>,
          },
        ]}
      />
    </Card>
  )
}
```

### 2.2 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 组件文件 | PascalCase | `CustomerDetail.tsx` |
| Hook 文件 | use前缀 | `useLoading.ts` |
| Store 文件 | use前缀 + Store后缀 | `useAuthStore` |
| 类型文件 | camelCase | `customer.ts` |
| 工具函数 | camelCase | `formatDate()` |

---

## 3. Ant Design 使用规范

### 3.1 组件引入

```tsx
import { Button, Table, Modal, message } from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'

// 使用
<Button type="primary" icon={<PlusOutlined />}>新增</Button>
```

### 3.2 表单规范

```tsx
import { Form, Input, Select } from 'antd'

const [form] = Form.useForm()

<Form form={form} layout="vertical">
  <Form.Item label="用户名" name="username" rules={[{ required: true }]}>
    <Input placeholder="请输入用户名" />
  </Form.Item>
</Form>
```

### 3.3 消息提示

```tsx
import { message, Modal } from 'antd'

// 成功提示
message.success('操作成功')

// 确认对话框
Modal.confirm({
  title: '确认删除？',
  onOk: async () => { /* ... */ },
})
```

---

## 4. 状态管理规范 (Zustand)

```tsx
// stores/auth.ts
import { create } from 'zustand'
import { authApi } from '../api'
import type { User } from '../types/user'

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: localStorage.getItem('access_token'),
  user: null,
  get isAuthenticated() { return !!get().token },

  login: async (username, password) => {
    const res = await authApi.login({ username, password })
    localStorage.setItem('access_token', res.access_token)
    set({ token: res.access_token })
  },

  logout: () => {
    localStorage.removeItem('access_token')
    set({ token: null, user: null })
  },
}))
```

---

## 5. API 调用规范

```tsx
// api/index.ts
import axios from 'axios'

const api = axios.create({ baseURL: '/api/v1' })

// 请求拦截器 — 自动附加 token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const customerApi = {
  list: (params?: Record<string, any>) =>
    api.get('/customers', { params }).then(r => r.data),

  get: (id: string) =>
    api.get(`/customers/${id}`).then(r => r.data),

  create: (data: CustomerCreate) =>
    api.post('/customers', data).then(r => r.data),

  delete: (id: string) =>
    api.delete(`/customers/${id}`).then(r => r.data),
}
```

---

## 6. 样式规范

### 6.1 CSS 变量（Ant Design Token）

```css
/* styles/global.css */
:root {
  --color-bg-layout: #f5f5f5;
  --color-text-primary: #333;
  --color-text-secondary: #666;
}
```

### 6.2 组件样式

```tsx
// 使用 style 属性或 CSS Modules
<div style={{ padding: 16, background: '#fff' }}>
  <Card style={{ marginBottom: 16 }}>...</Card>
</div>
```

### 6.3 响应式

```tsx
import { Row, Col } from 'antd'

<Row gutter={[16, 16]}>
  <Col xs={24} sm={12} lg={6}>...</Col>
</Row>
```

---

## 7. 路由规范

```tsx
// router/index.tsx
import { createBrowserRouter, Navigate } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import RequireAuth from '../components/RequireAuth'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: <RequireAuth><MainLayout /></RequireAuth>,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'customers', element: <Customers /> },
      { path: 'customers/:id', element: <CustomerDetail /> },
    ],
  },
])
```

- 路由懒加载使用 `React.lazy` + `Suspense`
- 鉴权通过 `RequireAuth` 守卫组件实现
- 嵌套路由使用 `MainLayout` 作为父路由

---

## 8. 类型定义规范

```tsx
// types/customer.ts
export interface Customer {
  id: number
  username: string | null
  platform: string | null
  email: string | null
  status: CustomerStatus
}

export type CustomerStatus = 'new' | 'contacted' | 'engaged' | 'converted' | 'lost'

export interface CustomerCreate {
  username?: string
  platform?: string
  email?: string
}
```
