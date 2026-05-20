import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Descriptions, Tag, Button, Typography, Card, Spin, Space } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { customerApi } from '../api'
import type { Customer } from '../types/customer'

const { Title } = Typography

const intentColors: Record<string, string> = {
  very_high: 'red', high: 'orange', medium: 'blue', low: 'default',
}
const statusColors: Record<string, string> = {
  new: 'blue', contacted: 'cyan', engaged: 'green', converted: 'gold', lost: 'red',
}

export default function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    customerApi.get(id)
      .then(setCustomer)
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
  if (!customer) return <div>Customer not found</div>

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/customers')}>Back</Button>
        <Title level={4} style={{ margin: 0 }}>{customer.username}</Title>
      </Space>
      <Card>
        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Email">{customer.email || '-'}</Descriptions.Item>
          <Descriptions.Item label="WhatsApp">{customer.whatsapp || '-'}</Descriptions.Item>
          <Descriptions.Item label="Platform">
            <Tag>{customer.platform}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Country">{customer.country || '-'}</Descriptions.Item>
          <Descriptions.Item label="Category">{customer.category || '-'}</Descriptions.Item>
          <Descriptions.Item label="Followers">{customer.followerCount ?? '-'}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={statusColors[customer.status] || 'default'}>{customer.status}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Intent Level">
            <Tag color={intentColors[customer.intentLevel || ''] || 'default'}>{customer.intentLevel || '-'}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Tags" span={2}>
            {customer.tags?.length ? customer.tags.map((t: string) => <Tag key={t}>{t}</Tag>) : '-'}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  )
}
