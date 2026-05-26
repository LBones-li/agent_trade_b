import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Tag, Button, Typography, Input, Select, Row, Col } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { conversationApi } from '../api'

const { Title } = Typography

const statusColors: Record<string, string> = {
  active: 'green', paused: 'orange', closed: 'default', archived: 'red',
}
const platformColors: Record<string, string> = {
  email: 'blue', whatsapp: 'green', instagram_dm: 'purple', tiktok_dm: 'black',
}

const platformOptions = ['email', 'whatsapp', 'instagram_dm', 'tiktok_dm']
const statusOptions = ['active', 'paused', 'closed', 'archived']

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
  const [search, setSearch] = useState('')
  const [filterPlatform, setFilterPlatform] = useState<string | undefined>()
  const [filterStatus, setFilterStatus] = useState<string | undefined>()

  const fetchConversations = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, unknown> = {}
      if (search) params.search = search
      if (filterPlatform) params.platform = filterPlatform
      if (filterStatus) params.status = filterStatus
      const data = await conversationApi.list(params)
      const raw = Array.isArray(data) ? data : data.items || []
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setConversations(raw as any)
    } finally {
      setLoading(false)
    }
  }, [search, filterPlatform, filterStatus])

  useEffect(() => { fetchConversations() }, [fetchConversations])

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

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Input
            placeholder="Search customer/ID"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
          />
        </Col>
        <Col xs={12} sm={4}>
          <Select
            placeholder="Platform"
            value={filterPlatform}
            onChange={setFilterPlatform}
            allowClear
            style={{ width: '100%' }}
            options={platformOptions.map(p => ({ label: p, value: p }))}
          />
        </Col>
        <Col xs={12} sm={4}>
          <Select
            placeholder="Status"
            value={filterStatus}
            onChange={setFilterStatus}
            allowClear
            style={{ width: '100%' }}
            options={statusOptions.map(s => ({ label: s, value: s }))}
          />
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={conversations}
        rowKey="id"
        loading={loading}
        pagination={{ showSizeChanger: true, showTotal: (t) => `Total ${t}` }}
      />
    </div>
  )
}
