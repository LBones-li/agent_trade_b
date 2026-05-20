import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Tag, Button, Typography, Space, message } from 'antd'
import { customerApi } from '../api'
import type { Customer } from '../types/customer'

const { Title } = Typography

const platformColors: Record<string, string> = {
  tiktok: '#000', instagram: '#e1306c', youtube: '#ff0000', facebook: '#1877f2',
}
const statusColors: Record<string, string> = {
  new: 'blue', contacted: 'cyan', engaged: 'green', converted: 'gold', lost: 'red',
}

export default function Customers() {
  const navigate = useNavigate()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    customerApi.list({ page: 1, page_size: 50 })
      .then((data) => setCustomers(Array.isArray(data) ? data : data.items || []))
      .catch(() => message.error('加载客户列表失败'))
      .finally(() => setLoading(false))
  }, [])

  const columns = [
    { title: 'Username', dataIndex: 'username', key: 'username' },
    {
      title: 'Platform', dataIndex: 'platform', key: 'platform',
      render: (v: string) => <Tag color={platformColors[v]}>{v}</Tag>,
    },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Country', dataIndex: 'country', key: 'country' },
    { title: 'Followers', dataIndex: 'followerCount', key: 'followerCount' },
    {
      title: 'Status', dataIndex: 'status', key: 'status',
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: 'Action', key: 'action',
      render: (_: unknown, record: Customer) => (
        <Button type="link" size="small" onClick={() => navigate(`/customers/${record.id}`)}>
          View
        </Button>
      ),
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Title level={4} style={{ margin: 0 }}>Customers</Title>
        <Button type="primary">Import</Button>
      </Space>
      <Table columns={columns} dataSource={customers} rowKey="id" loading={loading} />
    </div>
  )
}
