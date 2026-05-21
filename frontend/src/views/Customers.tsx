import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Tag, Button, Typography, Space, Input, Select, Modal, Form, message, Row, Col } from 'antd'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons'
import { customerApi } from '../api'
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
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [total, setTotal] = useState(0)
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

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, unknown> = { page, page_size: pageSize }
      if (search) params.search = search
      if (filterPlatform) params.platform = filterPlatform
      if (filterStatus) params.status = filterStatus
      const data = await customerApi.list(params)
      if (Array.isArray(data)) {
        setCustomers(data)
        setTotal(data.length)
      } else {
        setCustomers(data.items || [])
        setTotal(data.total || data.items?.length || 0)
      }
    } catch {
      message.error('加载客户列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, search, filterPlatform, filterStatus])

  useEffect(() => { fetchCustomers() }, [fetchCustomers])

  const handleCreate = async (values: CustomerCreate) => {
    try {
      await customerApi.create(values)
      message.success('客户创建成功')
      setCreateModalOpen(false)
      createForm.resetFields()
      fetchCustomers()
    } catch {
      message.error('创建失败')
    }
  }

  const handleEdit = async (values: CustomerUpdate) => {
    if (!editingCustomer) return
    try {
      await customerApi.update(String(editingCustomer.id), values)
      message.success('更新成功')
      setEditModalOpen(false)
      setEditingCustomer(null)
      editForm.resetFields()
      fetchCustomers()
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
    { title: 'Username', dataIndex: 'username', key: 'username' },
    {
      title: 'Platform', dataIndex: 'platform', key: 'platform',
      render: (v: string) => <Tag color={platformColors[v]}>{v}</Tag>,
    },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Country', dataIndex: 'country', key: 'country' },
    { title: 'Followers', dataIndex: 'follower_count', key: 'follower_count' },
    {
      title: 'Status', dataIndex: 'status', key: 'status',
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: 'Action', key: 'action',
      render: (_: unknown, record: Customer) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/customers/${record.id}`)}>View</Button>
          <Button type="link" size="small" onClick={() => openEdit(record)}>Edit</Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Title level={4} style={{ margin: 0 }}>Customers</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateModalOpen(true)}>
          New Customer
        </Button>
      </Space>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Input
            placeholder="Search username/email"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            allowClear
          />
        </Col>
        <Col xs={12} sm={4}>
          <Select
            placeholder="Platform"
            value={filterPlatform}
            onChange={(v) => { setFilterPlatform(v); setPage(1) }}
            allowClear
            style={{ width: '100%' }}
            options={platformOptions.map(p => ({ label: p, value: p }))}
          />
        </Col>
        <Col xs={12} sm={4}>
          <Select
            placeholder="Status"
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
          showTotal: (t) => `Total ${t}`,
          onChange: (p, ps) => { setPage(p); setPageSize(ps) },
        }}
      />

      {/* Create Modal */}
      <Modal
        title="New Customer"
        open={createModalOpen}
        onCancel={() => { setCreateModalOpen(false); createForm.resetFields() }}
        onOk={() => createForm.submit()}
        width={600}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="username" label="Username" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="platform" label="Platform" rules={[{ required: true }]}>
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
              <Form.Item name="category" label="Category">
                <Input />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        title="Edit Customer"
        open={editModalOpen}
        onCancel={() => { setEditModalOpen(false); setEditingCustomer(null); editForm.resetFields() }}
        onOk={() => editForm.submit()}
        width={600}
      >
        <Form form={editForm} layout="vertical" onFinish={handleEdit}>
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
              <Form.Item name="phone" label="Phone">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="status" label="Status">
                <Select options={statusOptions.map(s => ({ label: s, value: s }))} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="intent_level" label="Intent Level">
                <Select options={['low', 'medium', 'high', 'very_high'].map(v => ({ label: v, value: v }))} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="category" label="Category">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
