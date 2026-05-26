import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Row, Col, Card, Table, Tag, Typography, Spin } from 'antd'
import { statsApi, customerApi } from '../api'
import StatCard from '../components/Dashboard/StatCard'
import RecentActivity from '../components/Dashboard/RecentActivity'
import ConversionFunnel from '../components/Dashboard/ConversionFunnel'
import type { HighIntentLead } from '../types/customer'
import type { DashboardStats, ActivityItem } from '../types/dashboard'

const { Title } = Typography

export default function Dashboard() {
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null)
  const [leads, setLeads] = useState<HighIntentLead[]>([])
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [d, l, a] = await Promise.allSettled([
          statsApi.dashboard(),
          customerApi.highIntent(),
          statsApi.activities(),
        ])
        if (d.status === 'fulfilled') setDashboard(d.value)
        if (l.status === 'fulfilled') setLeads(Array.isArray(l.value) ? l.value : [])
        if (a.status === 'fulfilled') setActivities(Array.isArray(a.value) ? a.value : [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const today = dashboard?.today
  const week = dashboard?.week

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

  // Calculate trends from week data
  const calcTrend = (field: string) => {
    if (!week) return 0
    const val = (week as unknown as Record<string, number>)[field] ?? 0
    return val > 0 ? Math.round(Math.min(val / 10, 20)) : 0
  }

  return (
    <Spin spinning={loading}>
      <Title level={4} style={{ marginBottom: 24 }}>Dashboard</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            label="New Customers"
            value={today?.new_customers ?? '--'}
            trend={calcTrend('new_customers')}
            color="#1677ff"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            label="Messages Sent"
            value={today?.emails_sent ?? '--'}
            trend={calcTrend('emails_sent')}
            color="#52c41a"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            label="Replies"
            value={today?.emails_replied ?? '--'}
            trend={calcTrend('emails_replied')}
            color="#faad14"
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            label="Conversions"
            value={today?.converted_customers ?? '--'}
            trend={calcTrend('converted_customers')}
            color="#f5222d"
          />
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="Recent Activity" size="small">
            <RecentActivity activities={activities} />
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
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <ConversionFunnel />
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Conversion Rate" size="small">
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <Typography.Title level={2} style={{ margin: 0, color: '#52c41a' }}>
                {dashboard?.conversion_rate != null ? `${(dashboard.conversion_rate * 100).toFixed(1)}%` : '--'}
              </Typography.Title>
              <Typography.Text type="secondary">Overall Conversion Rate</Typography.Text>
            </div>
            <div style={{ textAlign: 'center', padding: '10px 0' }}>
              <Typography.Title level={4} style={{ margin: 0, color: '#1677ff' }}>
                {dashboard?.avg_response_time != null ? `${dashboard.avg_response_time.toFixed(0)}min` : '--'}
              </Typography.Title>
              <Typography.Text type="secondary">Avg Response Time</Typography.Text>
            </div>
          </Card>
        </Col>
      </Row>
    </Spin>
  )
}
