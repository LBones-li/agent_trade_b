import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Row, Col, Card, Table, Tag, Typography } from 'antd'
import { statsApi, customerApi } from '../api'
import StatCard from '../components/Dashboard/StatCard'
import RecentActivity from '../components/Dashboard/RecentActivity'
import type { HighIntentLead } from '../types/customer'

const { Title } = Typography

export default function Dashboard() {
  const navigate = useNavigate()
  const [stats, setStats] = useState<Record<string, number> | null>(null)
  const [leads, setLeads] = useState<HighIntentLead[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [s, l] = await Promise.allSettled([statsApi.dashboard(), customerApi.highIntent()])
        if (s.status === 'fulfilled') setStats(s.value)
        if (l.status === 'fulfilled') setLeads(Array.isArray(l.value) ? l.value : [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const intentColor: Record<string, string> = {
    very_high: 'red', high: 'orange', medium: 'blue', low: 'default',
  }

  const leadColumns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Username', dataIndex: 'username', key: 'username' },
    {
      title: 'Intent', dataIndex: 'intent', key: 'intent',
      render: (v: string) => <Tag color={intentColor[v] || 'default'}>{v}</Tag>,
    },
    {
      title: 'Action', key: 'action',
      render: (_: unknown, record: HighIntentLead) => (
        <a onClick={() => navigate(`/customers/${record.id}`)}>View</a>
      ),
    },
  ]

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>Dashboard</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="New Customers" value={stats?.new_customers ?? '--'} trend={12} color="#1677ff" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Messages Sent" value={stats?.messages_sent ?? '--'} trend={8} color="#52c41a" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Replies" value={stats?.replies ?? '--'} trend={-3} color="#faad14" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Conversions" value={stats?.conversions ?? '--'} trend={5} color="#f5222d" />
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="Recent Activity" size="small">
            <RecentActivity />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="High Intent Leads" size="small">
            <Table
              columns={leadColumns}
              dataSource={leads}
              rowKey="id"
              loading={loading}
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
