import { useState, useEffect, useCallback } from 'react'
import {
  Typography, Tabs, Table, Tag, Button, Space, Modal, Form, Input, Select,
  message, Card, Row, Col, Statistic, Switch, Popconfirm,
} from 'antd'
import {
  UserOutlined, CloudServerOutlined, ThunderboltOutlined,
  DashboardOutlined, PlusOutlined, DeleteOutlined, EditOutlined,
  ReloadOutlined, ExclamationCircleOutlined,
} from '@ant-design/icons'
import { adminApi } from '../api/admin'
import type { ColumnsType } from 'antd/es/table'

const { Title, Text } = Typography

// Tab 1: User Management
interface UserRecord {
  id: number
  username: string
  email: string
  full_name?: string
  role: string
  is_active: boolean
  is_superuser: boolean
  created_at: string
}

function UserManagement() {
  const [users, setUsers] = useState<UserRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null)
  const [form] = Form.useForm()

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminApi.listUsers()
      setUsers((Array.isArray(data) ? data : []) as UserRecord[])
    } catch {
      message.error('获取用户列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const handleCreate = async (values: Record<string, unknown>) => {
    try {
      await adminApi.createUser(values)
      message.success('用户创建成功')
      setModalOpen(false)
      form.resetFields()
      fetchUsers()
    } catch {
      message.error('创建失败')
    }
  }

  const handleUpdate = async (values: Record<string, unknown>) => {
    if (!editingUser) return
    try {
      await adminApi.updateUser(editingUser.id, values)
      message.success('用户更新成功')
      setModalOpen(false)
      setEditingUser(null)
      form.resetFields()
      fetchUsers()
    } catch {
      message.error('更新失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deleteUser(id)
      message.success('用户已删除')
      fetchUsers()
    } catch {
      message.error('删除失败')
    }
  }

  const openEdit = (record: UserRecord) => {
    setEditingUser(record)
    form.setFieldsValue({
      full_name: record.full_name,
      email: record.email,
      is_active: record.is_active,
      is_superuser: record.is_superuser,
    })
    setModalOpen(true)
  }

  const columns: ColumnsType<UserRecord> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '用户名', dataIndex: 'username', key: 'username', width: 120 },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 200 },
    { title: '姓名', dataIndex: 'full_name', key: 'full_name', width: 120 },
    {
      title: '角色', dataIndex: 'role', key: 'role', width: 100,
      render: (v: string) => <Tag color={v === 'admin' ? 'red' : 'blue'}>{v}</Tag>,
    },
    {
      title: '状态', dataIndex: 'is_active', key: 'is_active', width: 80,
      render: (v: boolean) => <Tag color={v ? 'green' : 'default'}>{v ? '活跃' : '禁用'}</Tag>,
    },
    {
      title: '管理员', dataIndex: 'is_superuser', key: 'is_superuser', width: 80,
      render: (v: boolean) => v ? <Tag color="gold">是</Tag> : <Tag>否</Tag>,
    },
    {
      title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作', key: 'actions', width: 140,
      render: (_, record) => (
        <Space size="small">
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>编辑</Button>
          <Popconfirm
            title="确定删除此用户？"
            onConfirm={() => handleDelete(record.id)}
            okText="确认"
            cancelText="取消"
          >
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Text strong>用户列表</Text>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingUser(null); form.resetFields(); setModalOpen(true) }}>
          新建用户
        </Button>
      </div>
      <Table columns={columns} dataSource={users} rowKey="id" loading={loading} pagination={false} />

      <Modal
        title={editingUser ? '编辑用户' : '新建用户'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditingUser(null); form.resetFields() }}
        onOk={() => form.submit()}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={editingUser ? handleUpdate : handleCreate}>
          {!editingUser && (
            <>
              <Form.Item name="username" label="用户名" rules={[{ required: true }]}>
                <Input placeholder="用户名" />
              </Form.Item>
              <Form.Item name="password" label="密码" rules={[{ required: true, min: 6 }]}>
                <Input.Password placeholder="密码（至少6位）" />
              </Form.Item>
            </>
          )}
          <Form.Item name="email" label="邮箱" rules={[{ type: 'email' }]}>
            <Input placeholder="邮箱" />
          </Form.Item>
          <Form.Item name="full_name" label="姓名">
            <Input placeholder="姓名" />
          </Form.Item>
          {editingUser && (
            <>
              <Form.Item name="is_active" label="活跃状态" valuePropName="checked">
                <Switch />
              </Form.Item>
              <Form.Item name="is_superuser" label="管理员权限" valuePropName="checked">
                <Switch />
              </Form.Item>
            </>
          )}
        </Form>
      </Modal>
    </Card>
  )
}

// Tab 2: Account Management
interface AccountRecord {
  id: number
  user_id: number
  account_type: string
  name: string
  email: string
  phone_number: string
  daily_limit: number
  today_sent: number
  created_at: string
}

function AccountManagement() {
  const [accounts, setAccounts] = useState<AccountRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<AccountRecord | null>(null)
  const [form] = Form.useForm()

  const fetchAccounts = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminApi.listAccounts()
      setAccounts((Array.isArray(data) ? data : []) as unknown as AccountRecord[])
    } catch {
      message.error('获取账号列表失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAccounts() }, [fetchAccounts])

  const handleCreate = async (values: Record<string, unknown>) => {
    try {
      await adminApi.createAccount(values)
      message.success('账号创建成功')
      setModalOpen(false)
      form.resetFields()
      fetchAccounts()
    } catch {
      message.error('创建失败')
    }
  }

  const handleUpdate = async (values: Record<string, unknown>) => {
    if (!editingAccount) return
    try {
      await adminApi.updateAccount(editingAccount.id, values)
      message.success('账号更新成功')
      setModalOpen(false)
      setEditingAccount(null)
      form.resetFields()
      fetchAccounts()
    } catch {
      message.error('更新失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await adminApi.deleteAccount(id)
      message.success('账号已删除')
      fetchAccounts()
    } catch {
      message.error('删除失败')
    }
  }

  const openEdit = (record: AccountRecord) => {
    setEditingAccount(record)
    // Exclude sensitive fields from form
    const { credentials: _creds, ...safeFields } = record as AccountRecord & { credentials?: unknown }
    form.setFieldsValue(safeFields)
    setModalOpen(true)
  }

  const columns: ColumnsType<AccountRecord> = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 60 },
    { title: '名称', dataIndex: 'name', key: 'name', width: 140 },
    {
      title: '类型', dataIndex: 'account_type', key: 'account_type', width: 100,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 200 },
    { title: '手机号', dataIndex: 'phone_number', key: 'phone_number', width: 140 },
    {
      title: '今日发送', key: 'daily', width: 120,
      render: (_, r) => `${r.today_sent || 0} / ${r.daily_limit || '-'}`,
    },
    {
      title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作', key: 'actions', width: 140,
      render: (_, record) => (
        <Space size="small">
          <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Text strong>账号列表</Text>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingAccount(null); form.resetFields(); setModalOpen(true) }}>
          新建账号
        </Button>
      </div>
      <Table columns={columns} dataSource={accounts} rowKey="id" loading={loading} pagination={false} />

      <Modal
        title={editingAccount ? '编辑账号' : '新建账号'}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditingAccount(null); form.resetFields() }}
        onOk={() => form.submit()}
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={editingAccount ? handleUpdate : handleCreate}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input placeholder="账号名称" />
          </Form.Item>
          <Form.Item name="account_type" label="类型" rules={[{ required: true }]}>
            <Select options={[
              { label: 'Email SMTP', value: 'smtp' },
              { label: 'Gmail', value: 'gmail' },
              { label: 'Outlook', value: 'outlook' },
              { label: 'WhatsApp', value: 'whatsapp' },
            ]} />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ type: 'email' }]}>
            <Input placeholder="邮箱" />
          </Form.Item>
          <Form.Item name="phone_number" label="手机号">
            <Input placeholder="手机号" />
          </Form.Item>
          <Form.Item name="daily_limit" label="每日发送上限">
            <Input type="number" placeholder="100" />
          </Form.Item>
          <Form.Item name="credentials" label="凭据 (JSON)">
            <Input.TextArea rows={3} placeholder='{"password": "..."}' style={{ fontFamily: 'monospace' }} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  )
}

// Tab 3: Task Queue
interface TaskRecord {
  id: string
  task_type: string
  status: string
  created_at: string
  scheduled_at: string
  executed_at: string
  error_msg: string
}

function TaskQueue() {
  const [tasks, setTasks] = useState<TaskRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [filterStatus, setFilterStatus] = useState<string>('')

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminApi.listTasks(filterStatus ? { status: filterStatus } : undefined)
      setTasks((Array.isArray(data) ? data : (data as Record<string, unknown>).tasks || []) as TaskRecord[])
    } catch {
      message.error('获取任务列表失败')
    } finally {
      setLoading(false)
    }
  }, [filterStatus])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  const statusColors: Record<string, string> = {
    pending: 'default', running: 'processing', completed: 'success',
    failed: 'error', cancelled: 'default',
  }

  const columns: ColumnsType<TaskRecord> = [
    { title: '任务ID', dataIndex: 'id', key: 'id', width: 200, ellipsis: true },
    { title: '类型', dataIndex: 'task_type', key: 'task_type', width: 120 },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '计划时间', dataIndex: 'scheduled_at', key: 'scheduled_at', width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '执行时间', dataIndex: 'executed_at', key: 'executed_at', width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    { title: '错误', dataIndex: 'error_msg', key: 'error_msg', ellipsis: true },
  ]

  return (
    <Card>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Text strong>任务队列</Text>
        <Space>
          <Select
            allowClear
            placeholder="筛选状态"
            value={filterStatus || undefined}
            onChange={(v) => setFilterStatus(v || '')}
            style={{ width: 150 }}
            options={Object.keys(statusColors).map((s) => ({ label: s, value: s }))}
          />
          <Button icon={<ReloadOutlined />} onClick={fetchTasks}>刷新</Button>
        </Space>
      </div>
      <Table columns={columns} dataSource={tasks} rowKey="id" loading={loading} pagination={false} />
    </Card>
  )
}

// Tab 4: System
function SystemPanel() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [health, setHealth] = useState<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const fetchSystem = useCallback(async () => {
    setLoading(true)
    try {
      const [h, s] = await Promise.all([adminApi.systemHealth(), adminApi.systemStats()])
      setHealth(h)
      setStats(s)
    } catch {
      message.error('获取系统信息失败')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchSystem() }, [fetchSystem])

  const handleRestart = () => {
    Modal.confirm({
      title: '确认重启系统',
      icon: <ExclamationCircleOutlined />,
      content: '系统将重新启动，所有正在进行的任务将被中断。',
      okText: '确认重启',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        try {
          await adminApi.restartSystem()
          message.success('系统重启指令已发送')
        } catch {
          message.error('重启失败')
        }
      },
    })
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Card title="系统健康" loading={loading}>
        {health && (
          <Row gutter={16}>
            <Col span={8}>
              <Statistic
                title="整体状态"
                value={health.status === 'healthy' ? '健康' : '异常'}
                valueStyle={{ color: health.status === 'healthy' ? '#3f8600' : '#cf1322' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="数据库"
                value={health.database === 'ok' ? '正常' : '异常'}
                valueStyle={{ color: health.database === 'ok' ? '#3f8600' : '#cf1322' }}
              />
            </Col>
            <Col span={8}>
              <Statistic
                title="Redis"
                value={health.redis === 'ok' ? '正常' : '异常'}
                valueStyle={{ color: health.redis === 'ok' ? '#3f8600' : '#cf1322' }}
              />
            </Col>
          </Row>
        )}
      </Card>

      <Card title="系统统计" loading={loading}>
        {stats && (
          <Row gutter={16}>
            <Col span={6}><Statistic title="用户数" value={stats.users || 0} /></Col>
            <Col span={6}><Statistic title="客户数" value={stats.customers || 0} /></Col>
            <Col span={6}><Statistic title="对话数" value={stats.conversations || 0} /></Col>
            <Col span={6}><Statistic title="外联记录" value={stats.outreach_logs || 0} /></Col>
          </Row>
        )}
      </Card>

      <Card title="系统操作">
        <Button danger icon={<ReloadOutlined />} onClick={handleRestart}>
          重启系统
        </Button>
      </Card>
    </Space>
  )
}

// Main Page
export default function Admin() {
  const tabItems = [
    {
      key: 'users',
      label: <span><UserOutlined /> 用户管理</span>,
      children: <UserManagement />,
    },
    {
      key: 'accounts',
      label: <span><CloudServerOutlined /> 账号管理</span>,
      children: <AccountManagement />,
    },
    {
      key: 'tasks',
      label: <span><ThunderboltOutlined /> 任务队列</span>,
      children: <TaskQueue />,
    },
    {
      key: 'system',
      label: <span><DashboardOutlined /> 系统状态</span>,
      children: <SystemPanel />,
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          <DashboardOutlined /> 管理后台
        </Title>
      </Space>
      <Tabs defaultActiveKey="users" items={tabItems} />
    </div>
  )
}
