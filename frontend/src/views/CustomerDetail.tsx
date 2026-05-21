import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Descriptions, Tag, Button, Typography, Card, Spin, Space, Modal, Form, Input, Select, Row, Col, message } from 'antd'
import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons'
import { customerApi } from '../api'
import type { Customer, CustomerUpdate } from '../types/customer'

const { Title } = Typography

const intentColors: Record<string, string> = {
  very_high: 'red', high: 'orange', medium: 'blue', low: 'default',
}
const statusColors: Record<string, string> = {
  new: 'blue', contacted: 'cyan', engaged: 'green', converted: 'gold', lost: 'red',
}

const statusOptions = ['new', 'contacted', 'engaged', 'converted', 'lost']
const intentOptions = ['low', 'medium', 'high', 'very_high']

export default function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [form] = Form.useForm()

  const fetchCustomer = () => {
    if (!id) return
    setLoading(true)
    customerApi.get(id)
      .then(setCustomer)
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchCustomer() }, [id])

  const openEdit = () => {
    if (!customer) return
    form.setFieldsValue({
      email: customer.email,
      whatsapp: customer.whatsapp,
      phone: customer.phone,
      country: customer.country,
      category: customer.category,
      status: customer.status,
      intent_level: customer.intent_level,
    })
    setEditOpen(true)
  }

  const handleSave = async (values: CustomerUpdate) => {
    if (!id) return
    try {
      await customerApi.update(id, values)
      message.success('更新成功')
      setEditOpen(false)
      fetchCustomer()
    } catch {
      message.error('更新失败')
    }
  }

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
  if (!customer) return <div>Customer not found</div>

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/customers')}>Back</Button>
          <Title level={4} style={{ margin: 0 }}>{customer.username}</Title>
        </Space>
        <Button type="primary" icon={<EditOutlined />} onClick={openEdit}>Edit</Button>
      </Space>
      <Card>
        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Username">{customer.username}</Descriptions.Item>
          <Descriptions.Item label="Email">{customer.email || '-'}</Descriptions.Item>
          <Descriptions.Item label="WhatsApp">{customer.whatsapp || '-'}</Descriptions.Item>
          <Descriptions.Item label="Phone">{customer.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="Platform">
            <Tag>{customer.platform}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Country">{customer.country || '-'}</Descriptions.Item>
          <Descriptions.Item label="Category">{customer.category || '-'}</Descriptions.Item>
          <Descriptions.Item label="Followers">{customer.follower_count ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={statusColors[customer.status] || 'default'}>{customer.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Intent Level">
            <Tag color={intentColors[customer.intent_level || ''] || 'default'}>{customer.intent_level || '-'}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Tags" span={2}>
            {customer.tags?.length ? customer.tags.map((t: string) => <Tag key={t}>{t}</Tag>) : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Created">{customer.created_at}</Descriptions.Item>
          <Descriptions.Item label="Updated">{customer.updated_at}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Modal
        title="Edit Customer"
        open={editOpen}
        onCancel={() => { setEditOpen(false); form.resetFields() }}
        onOk={() => form.submit()}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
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
                <Select options={intentOptions.map(v => ({ label: v, value: v }))} />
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
