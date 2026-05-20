import { useEffect, useState } from 'react'
import { Row, Col, Card, Radio, Typography } from 'antd'
import { statsApi } from '../api'
import StatCard from '../components/Dashboard/StatCard'
import ConversionFunnel from '../components/Dashboard/ConversionFunnel'

const { Title } = Typography

export default function Analytics() {
  const [stats, setStats] = useState<Record<string, number> | null>(null)
  const [period, setPeriod] = useState<'week' | 'month'>('week')

  useEffect(() => {
    statsApi.dashboard().then(setStats).catch(() => {})
  }, [])

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>Analytics</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Total Customers" value={stats?.total_customers ?? '--'} color="#1677ff" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Messages Sent" value={stats?.messages_sent ?? '--'} color="#52c41a" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Replies" value={stats?.replies ?? '--'} color="#faad14" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Conversions" value={stats?.conversions ?? '--'} color="#f5222d" />
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <Card
            title="Trends"
            size="small"
            extra={<Radio.Group value={period} onChange={(e) => setPeriod(e.target.value)}>
              <Radio.Button value="week">Week</Radio.Button>
              <Radio.Button value="month">Month</Radio.Button>
            </Radio.Group>}
          >
            <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
              Trends chart coming soon
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <ConversionFunnel />
        </Col>
      </Row>
    </div>
  )
}
