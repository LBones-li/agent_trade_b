import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Tag, Button, Typography } from 'antd'
import { conversationApi } from '../api'

const { Title } = Typography

const statusColors: Record<string, string> = {
  active: 'green', paused: 'orange', closed: 'default', archived: 'red',
}
const platformColors: Record<string, string> = {
  email: 'blue', whatsapp: 'green', instagram_dm: 'purple', tiktok_dm: 'black',
}

interface ConversationItem {
  id: string
  customerId: string
  platform: string
  status: string
  currentIntent?: string
  lastMessage?: string
  lastMessageAt?: string
}

export default function Conversations() {
  const navigate = useNavigate()
  const [conversations, setConversations] = useState<ConversationItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    conversationApi.list()
      .then((data) => setConversations(Array.isArray(data) ? data : data.items || []))
      .finally(() => setLoading(false))
  }, [])

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', ellipsis: true, width: 100 },
    { title: 'Customer', dataIndex: 'customerId', key: 'customerId', ellipsis: true },
    {
      title: 'Platform', dataIndex: 'platform', key: 'platform',
      render: (v: string) => <Tag color={platformColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: 'Status', dataIndex: 'status', key: 'status',
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    { title: 'Intent', dataIndex: 'currentIntent', key: 'currentIntent' },
    { title: 'Last Message', dataIndex: 'lastMessage', key: 'lastMessage', ellipsis: true },
    {
      title: 'Action', key: 'action',
      render: (_: unknown, record: ConversationItem) => (
        <Button type="link" size="small" onClick={() => navigate(`/conversations/${record.id}`)}>View</Button>
      ),
    },
  ]

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>Conversations</Title>
      <Table columns={columns} dataSource={conversations} rowKey="id" loading={loading} />
    </div>
  )
}
