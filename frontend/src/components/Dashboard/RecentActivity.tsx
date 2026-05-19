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
  { id: '1', type: 'message_sent', description: 'Email sent to john@corp.com', timestamp: new Date(Date.now() - 300000).toISOString() },
  { id: '2', type: 'reply_received', description: 'Reply received from Sarah (High Intent)', timestamp: new Date(Date.now() - 900000).toISOString() },
  { id: '3', type: 'workflow_completed', description: 'Workflow "Lead Gen Q1" completed', timestamp: new Date(Date.now() - 1800000).toISOString() },
  { id: '4', type: 'customer_created', description: 'New customer imported from LinkedIn', timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: '5', type: 'system_alert', description: 'Rate limit warning for WhatsApp API', timestamp: new Date(Date.now() - 7200000).toISOString() },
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
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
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
