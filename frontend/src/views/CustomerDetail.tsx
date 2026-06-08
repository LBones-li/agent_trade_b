import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Descriptions, Tag, Button, Typography, Card, Spin, Space, Modal, Form, Input, Select, Row, Col, message } from 'antd'
import { ArrowLeftOutlined, EditOutlined } from '@ant-design/icons'
import { useCustomerStore } from '../stores/customer'
import type { CustomerUpdate } from '../types/customer'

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
  const { currentCustomer: customer, loading, fetchCustomer, updateCustomer } = useCustomerStore()
  const [editOpen, setEditOpen] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    if (id) fetchCustomer(id)
  }, [id, fetchCustomer])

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
      await updateCustomer(id, values)
      message.success('更新成功')
      setEditOpen(false)
    } catch {
      message.error('更新失败')
    }
  }

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
  if (!customer) return <div>客户不存在</div>

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/customers')}>返回</Button>
          <Title level={4} style={{ margin: 0 }}>{customer.username}</Title>
        </Space>
        <Button type="primary" icon={<EditOutlined />} onClick={openEdit}>编辑</Button>
      </Space>
      <Card>
        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="用户名">{customer.username}</Descriptions.Item>
          <Descriptions.Item label="邮箱">{customer.email || '-'}</Descriptions.Item>
          <Descriptions.Item label="WhatsApp">{customer.whatsapp || '-'}</Descriptions.Item>
          <Descriptions.Item label="电话">{customer.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="平台">
            <Tag>{customer.platform}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="国家">{customer.country || '-'}</Descriptions.Item>
          <Descriptions.Item label="分类">{customer.category || '-'}</Descriptions.Item>
          <Descriptions.Item label="粉丝数">{customer.follower_count ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="状态">
            <Tag color={statusColors[customer.status] || 'default'}>{customer.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="意向等级">
            <Tag color={intentColors[customer.intent_level || ''] || 'default'}>{customer.intent_level || '-'}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="标签" span={2}>
            {customer.tags?.length ? customer.tags.map((t: string) => <Tag key={t}>{t}</Tag>) : '-'}
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">{customer.created_at}</Descriptions.Item>
          <Descriptions.Item label="更新时间">{customer.updated_at}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Modal
        title="编辑客户"
        open={editOpen}
        onCancel={() => { setEditOpen(false); form.resetFields() }}
        onOk={() => form.submit()}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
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
                <Select options={intentOptions.map(v => ({ label: v, value: v }))} />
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
