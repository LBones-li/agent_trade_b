import { Card, Typography } from 'antd'
import { ReloadOutlined, DownloadOutlined } from '@ant-design/icons'

const { Text } = Typography

const stages = [
  { name: 'Total Customers', value: 1000, color: '#1677ff' },
  { name: 'Contacted', value: 700, color: '#52c41a' },
  { name: 'Engaged', value: 300, color: '#faad14' },
  { name: 'Replied', value: 120, color: '#fa8c16' },
  { name: 'Converted', value: 25, color: '#f5222d' },
]

export default function ConversionFunnel() {
  const max = stages[0].value

  return (
    <Card
      title="Conversion Funnel"
      size="small"
      extra={<><ReloadOutlined style={{ marginRight: 12, cursor: 'pointer' }} /><DownloadOutlined style={{ cursor: 'pointer' }} /></>}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {stages.map((stage, i) => {
          const rate = i === 0 ? 100 : Math.round((stage.value / stages[i - 1].value) * 100)
          const rateColor = rate >= 50 ? '#52c41a' : rate >= 20 ? '#faad14' : '#ff4d4f'
          return (
            <div key={stage.name} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <Text style={{ width: 120, fontSize: 13 }}>{stage.name}</Text>
              <div style={{ flex: 1 }}>
                <div style={{
                  height: 24,
                  width: `${(stage.value / max) * 100}%`,
                  background: stage.color,
                  borderRadius: 4,
                  transition: 'width 0.3s',
                }} />
              </div>
              <Text style={{ width: 50, textAlign: 'right' }}>{stage.value}</Text>
              <Text style={{ width: 45, textAlign: 'right', color: rateColor, fontSize: 13 }}>{rate}%</Text>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
