import { useEffect, useState } from 'react'
import { Card, Typography, Spin } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { statsApi } from '../../api'

const { Text } = Typography

interface FunnelStage {
  name: string
  value: number
  color: string
}

const defaultStages: FunnelStage[] = [
  { name: 'Total Customers', value: 0, color: '#1677ff' },
  { name: 'Contacted', value: 0, color: '#52c41a' },
  { name: 'Engaged', value: 0, color: '#faad14' },
  { name: 'Replied', value: 0, color: '#fa8c16' },
  { name: 'Converted', value: 0, color: '#f5222d' },
]

const stageColors = ['#1677ff', '#52c41a', '#faad14', '#fa8c16', '#f5222d']

export default function ConversionFunnel({ days = 30 }: { days?: number }) {
  const [stages, setStages] = useState<FunnelStage[]>(defaultStages)
  const [loading, setLoading] = useState(true)

  const fetchFunnel = async () => {
    setLoading(true)
    try {
      const data = await statsApi.conversionFunnel(days)
      if (data?.stages && Array.isArray(data.stages)) {
        setStages(data.stages.map((s: { name: string; value: number }, i: number) => ({
          name: s.name,
          value: s.value,
          color: stageColors[i] || '#1677ff',
        })))
      }
    } catch {
      // keep default stages
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchFunnel() }, [days])

  const max = stages[0]?.value || 1

  return (
    <Card
      title="Conversion Funnel"
      size="small"
      extra={<ReloadOutlined style={{ cursor: 'pointer' }} onClick={fetchFunnel} />}
    >
      <Spin spinning={loading}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {stages.map((stage, i) => {
            const rate = i === 0 ? 100 : stages[i - 1].value > 0 ? Math.round((stage.value / stages[i - 1].value) * 100) : 0
            const rateColor = rate >= 50 ? '#52c41a' : rate >= 20 ? '#faad14' : '#ff4d4f'
            return (
              <div key={stage.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Text style={{ width: 120, fontSize: 13 }}>{stage.name}</Text>
                <div style={{ flex: 1 }}>
                  <div style={{
                    height: 24,
                    width: max > 0 ? `${(stage.value / max) * 100}%` : '0%',
                    background: stage.color,
                    borderRadius: 4,
                    transition: 'width 0.3s',
                    minWidth: stage.value > 0 ? 4 : 0,
                  }} />
                </div>
                <Text style={{ width: 50, textAlign: 'right' }}>{stage.value}</Text>
                <Text style={{ width: 45, textAlign: 'right', color: rateColor, fontSize: 13 }}>{rate}%</Text>
              </div>
            )
          })}
        </div>
      </Spin>
    </Card>
  )
}
