import { Card, Statistic } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons'

interface StatCardProps {
  label: string
  value: string | number
  suffix?: string
  trend?: number
  period?: string
  color?: string
}

export default function StatCard({ label, value, suffix, trend, period = 'vs last week', color = '#1677ff' }: StatCardProps) {
  return (
    <Card size="small">
      <Statistic
        title={label}
        value={value}
        suffix={suffix}
        valueStyle={{ color }}
      />
      {trend !== undefined && (
        <div style={{ marginTop: 8, fontSize: 13, color: trend >= 0 ? '#52c41a' : '#ff4d4f' }}>
          {trend >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
          {' '}{Math.abs(trend)}% {period}
        </div>
      )}
    </Card>
  )
}
