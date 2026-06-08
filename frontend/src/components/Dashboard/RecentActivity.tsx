import { Timeline, Tag, Typography } from 'antd'
import { MessageOutlined, CheckCircleOutlined, ExclamationCircleOutlined, UserAddOutlined } from '@ant-design/icons'

const { Text } = Typography

interface ActivityItem {
  id: string
  type: string
  description: string
  timestamp: string
}

const mockActivities: ActivityItem[] = [
  { id: '1', type: 'message_sent', description: '已向 john@corp.com 发送邮件', timestamp: new Date(Date.now() - 300000).toISOString() },
  { id: '2', type: 'reply_received', description: '收到 Sarah 的回复（高意向）', timestamp: new Date(Date.now() - 900000).toISOString() },
  { id: '3', type: 'workflow_completed', description: '工作流「Q1 线索挖掘」已完成', timestamp: new Date(Date.now() - 1800000).toISOString() },
  { id: '4', type: 'customer_created', description: '从 LinkedIn 导入新客户', timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: '5', type: 'system_alert', description: 'WhatsApp API 频率限制告警', timestamp: new Date(Date.now() - 7200000).toISOString() },
]

const iconMap: Record<string, React.ReactNode> = {
  message_sent: <MessageOutlined style={{ color: '#1677ff' }} />,
  reply_received: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
  workflow_completed: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
  customer_created: <UserAddOutlined style={{ color: '#722ed1' }} />,
  system_alert: <ExclamationCircleOutlined style={{ color: '#faad14' }} />,
}

function timeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins} 分钟前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} 小时前`
  return `${Math.floor(hours / 24)} 天前`
}

export default function RecentActivity({ activities }: { activities?: ActivityItem[] }) {
  const items = activities || mockActivities

  return (
    <Timeline
      items={items.map((item) => ({
        dot: iconMap[item.type] || <MessageOutlined />,
        children: (
          <div>
            <Text>{item.description}</Text>
            <div>
              <Text type="secondary" style={{ fontSize: 12 }}>{timeAgo(item.timestamp)}</Text>
              <Tag style={{ marginLeft: 8, fontSize: 11 }}>{item.type.replace(/_/g, ' ')}</Tag>
            </div>
          </div>
        ),
      }))}
    />
  )
}
