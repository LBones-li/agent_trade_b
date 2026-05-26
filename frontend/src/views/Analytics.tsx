import { useEffect, useState, useRef } from 'react'
import { Row, Col, Card, Radio, Typography, Spin } from 'antd'
import * as echarts from 'echarts'
import { statsApi } from '../api'
import StatCard from '../components/Dashboard/StatCard'
import ConversionFunnel from '../components/Dashboard/ConversionFunnel'

const { Title } = Typography

interface TrendPoint {
  date: string
  new_customers?: number
  emails_sent?: number
  emails_replied?: number
  converted_customers?: number
}

interface PlatformStat {
  platform: string
  count: number
}

interface CountryStat {
  country: string
  count: number
}

export default function Analytics() {
  const [dashboard, setDashboard] = useState<Record<string, Record<string, number>> | null>(null)
  const [trends, setTrends] = useState<TrendPoint[]>([])
  const [platforms, setPlatforms] = useState<PlatformStat[]>([])
  const [countries, setCountries] = useState<CountryStat[]>([])
  const [period, setPeriod] = useState<'week' | 'month'>('week')
  const [loading, setLoading] = useState(true)
  const trendChartRef = useRef<HTMLDivElement>(null)
  const platformChartRef = useRef<HTMLDivElement>(null)
  const countryChartRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const days = period === 'week' ? 7 : 30
    setLoading(true)
    Promise.allSettled([
      statsApi.dashboard(),
      statsApi.trends(days),
      statsApi.byPlatform(days),
      statsApi.byCountry(days),
    ]).then(([d, t, p, c]) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if (d.status === 'fulfilled') setDashboard(d.value as any)
      if (t.status === 'fulfilled') setTrends(Array.isArray(t.value?.stats) ? t.value.stats : [])
      if (p.status === 'fulfilled') setPlatforms(Array.isArray(p.value?.platforms) ? p.value.platforms : [])
      if (c.status === 'fulfilled') setCountries(Array.isArray(c.value?.countries) ? c.value.countries : [])
    }).finally(() => setLoading(false))
  }, [period])

  // Trends chart
  useEffect(() => {
    if (!trendChartRef.current || trends.length === 0) return
    const chart = echarts.init(trendChartRef.current)
    const dates = trends.map(t => t.date?.slice(5) || '')
    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['New Customers', 'Emails Sent', 'Replies', 'Converted'], bottom: 0 },
      grid: { left: 40, right: 20, top: 10, bottom: 40 },
      xAxis: { type: 'category', data: dates },
      yAxis: { type: 'value' },
      series: [
        { name: 'New Customers', type: 'line', smooth: true, data: trends.map(t => t.new_customers || 0) },
        { name: 'Emails Sent', type: 'line', smooth: true, data: trends.map(t => t.emails_sent || 0) },
        { name: 'Replies', type: 'line', smooth: true, data: trends.map(t => t.emails_replied || 0) },
        { name: 'Converted', type: 'line', smooth: true, data: trends.map(t => t.converted_customers || 0) },
      ],
    })
    const resize = () => chart.resize()
    window.addEventListener('resize', resize)
    return () => { chart.dispose(); window.removeEventListener('resize', resize) }
  }, [trends])

  // Platform chart
  useEffect(() => {
    if (!platformChartRef.current || platforms.length === 0) return
    const chart = echarts.init(platformChartRef.current)
    chart.setOption({
      tooltip: { trigger: 'item' },
      series: [{
        type: 'pie',
        radius: ['40%', '70%'],
        data: platforms.map(p => ({ name: p.platform, value: p.count })),
        label: { formatter: '{b}: {c}' },
      }],
    })
    const resize = () => chart.resize()
    window.addEventListener('resize', resize)
    return () => { chart.dispose(); window.removeEventListener('resize', resize) }
  }, [platforms])

  // Country chart
  useEffect(() => {
    if (!countryChartRef.current || countries.length === 0) return
    const chart = echarts.init(countryChartRef.current)
    const top10 = countries.slice(0, 10)
    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 80, right: 20, top: 10, bottom: 20 },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: top10.map(c => c.country).reverse() },
      series: [{ type: 'bar', data: top10.map(c => c.count).reverse() }],
    })
    const resize = () => chart.resize()
    window.addEventListener('resize', resize)
    return () => { chart.dispose(); window.removeEventListener('resize', resize) }
  }, [countries])

  const today = dashboard?.today

  return (
    <Spin spinning={loading}>
      <Title level={4} style={{ marginBottom: 24 }}>Analytics</Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Total Customers" value={today?.new_customers ?? '--'} color="#1677ff" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Messages Sent" value={today?.emails_sent ?? '--'} color="#52c41a" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Replies" value={today?.emails_replied ?? '--'} color="#faad14" />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard label="Conversions" value={today?.converted_customers ?? '--'} color="#f5222d" />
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
            <div ref={trendChartRef} style={{ height: 300 }} />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <ConversionFunnel days={period === 'week' ? 7 : 30} />
        </Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="By Platform" size="small">
            <div ref={platformChartRef} style={{ height: 250 }} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Top Countries" size="small">
            <div ref={countryChartRef} style={{ height: 250 }} />
          </Card>
        </Col>
      </Row>
    </Spin>
  )
}
