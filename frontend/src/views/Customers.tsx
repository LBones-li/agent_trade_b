import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Tag, Button, Typography, Space, Input, Select, Modal, Form, message, Row, Col } from 'antd'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { useCustomerStore } from '../stores/customer'
import type { Customer, CustomerCreate, CustomerUpdate } from '../types/customer'

const { Title } = Typography

const platformColors: Record<string, string> = {
  tiktok: '#000', instagram: '#e1306c', youtube: '#ff0000', facebook: '#1877f2', email: '#1677ff',
}
const statusColors: Record<string, string> = {
  new: 'blue', contacted: 'cyan', engaged: 'green', converted: 'gold', lost: 'red',
}

const platformOptions = ['email', 'tiktok', 'instagram', 'youtube', 'facebook']
const statusOptions = ['new', 'contacted', 'engaged', 'converted', 'lost']

export default function Customers() {
  const navigate = useNavigate()
  const { customers, total, loading, fetchCustomers, createCustomer, updateCustomer } = useCustomerStore()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [filterPlatform, setFilterPlatform] = useState<string | undefined>()
  const [filterStatus, setFilterStatus] = useState<string | undefined>()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [createForm] = Form.useForm()
  const [editForm] = Form.useForm()

  useEffect(() => {
    const filters: Record<string, unknown> = { page, page_size: pageSize }
    if (search) filters.search = search
    if (filterPlatform) filters.platform = filterPlatform
    if (filterStatus) filters.status = filterStatus
    fetchCustomers(filters)
  }, [page, pageSize, search, filterPlatform, filterStatus, fetchCustomers])

  const handleCreate = async (values: CustomerCreate) => {
    try {
      await createCustomer(values)
      message.success('客户创建成功')
      setCreateModalOpen(false)
      createForm.resetFields()
    } catch {
      message.error('创建失败')
    }
  }

  const handleEdit = async (values: CustomerUpdate) => {
    if (!editingCustomer) return
    try {
      await updateCustomer(String(editingCustomer.id), values)
      message.success('更新成功')
      setEditModalOpen(false)
      setEditingCustomer(null)
      editForm.resetFields()
    } catch {
      message.error('更新失败')
    }
  }

  const openEdit = (record: Customer) => {
    setEditingCustomer(record)
    editForm.setFieldsValue({
      email: record.email,
      whatsapp: record.whatsapp,
      phone: record.phone,
      country: record.country,
      category: record.category,
      status: record.status,
      intent_level: record.intent_level,
    })
    setEditModalOpen(true)
  }

  const columns = [
    { title: '用户名', dataIndex: 'username', key: 'username' },
    {
      title: '平台', dataIndex: 'platform', key: 'platform',
      render: (v: string) => <Tag color={platformColors[v]}>{v}</Tag>,
    },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    { title: '国家', dataIndex: 'country', key: 'country' },
    { title: '粉丝数', dataIndex: 'follower_count', key: 'follower_count' },
    {
      title: '状态', dataIndex: 'status', key: 'status',
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: '操作', key: 'action',
      render: (_: unknown, record: Customer) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/customers/${record.id}`)}>查看</Button>
          <Button type="link" size="small" onClick={() => openEdit(record)}>编辑</Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Title level={4} style={{ margin: 0 }}>客户管理</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
          新建客户
        </Button>
      </Space>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Input
            placeholder="搜索用户名/邮箱"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            allowClear
          />
        </Col>
        <Col xs={12} sm={4}>
          <Select
            placeholder="平台"
            value={filterPlatform}
            onChange={(v) => { setFilterPlatform(v); setPage(1) }}
            allowClear
            style={{ width: '100%' }}
            options={platformOptions.map(p => ({ label: p, value: p }))}
          />
        </Col>
        <Col xs={12} sm={4}>
          <Select
            placeholder="状态"
            value={filterStatus}
            onChange={(v) => { setFilterStatus(v); setPage(1) }}
            allowClear
            style={{ width: '100%' }}
            options={statusOptions.map(s => ({ label: s, value: s }))}
          />
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={customers}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showTotal: (t) => `共 ${t} 条`,
          onChange: (p, ps) => { setPage(p); setPageSize(ps) },
        }}
      />

      {/* Create Modal */}
      <Modal
        title="新建客户"
        open={createModalOpen}
        onCancel={() => { setCreateModalOpen(false); createForm.resetFields() }}
        onOk={() => createForm.submit()}
        width={600}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="username" label="用户名" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="platform" label="平台" rules={[{ required: true }]}>
                <Select options={platformOptions.map(p => ({ label: p, value: p }))} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="email" label="Email">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="country" label="Country">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="whatsapp" label="WhatsApp">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="category" label="分类">
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        title="编辑客户"
        open={editModalOpen}
        onCancel={() => { setEditModalOpen(false); setEditingCustomer(null); editForm.resetFields() }}
        onOk={() => editForm.submit()}
        width={600}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEdit}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="email" label="邮箱">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="country" label="国家">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="whatsapp" label="WhatsApp">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="电话">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="status" label="状态">
                <Select options={statusOptions.map(s => ({ label: s, value: s }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="intent_level" label="意向等级">
                <Select options={['low', 'medium', 'high', 'very_high'].map(v => ({ label: v, value: v }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="category" label="分类">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
