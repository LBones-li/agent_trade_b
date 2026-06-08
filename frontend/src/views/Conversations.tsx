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
    { title: '客户', dataIndex: 'customerId', key: 'customerId', ellipsis: true },
    {
      title: '平台', dataIndex: 'platform', key: 'platform',
      render: (v: string) => <Tag color={platformColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: '状态', dataIndex: 'status', key: 'status',
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    { title: '意向', dataIndex: 'currentIntent', key: 'currentIntent' },
    { title: '最后消息', dataIndex: 'lastMessage', key: 'lastMessage', ellipsis: true },
    {
      title: '操作', key: 'action',
      render: (_: unknown, record: ConversationItem) => (
        <Button type="link" size="small" onClick={() => navigate(`/conversations/${record.id}`)}>查看</Button>
      ),
    },
  ]

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>对话中心</Title>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={8}>
          <Input
            placeholder="搜索客户/ID"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
          />
        </Col>
        <Col xs={12} sm={4}>
          <Select
            placeholder="平台"
            value={filterPlatform}
            onChange={setFilterPlatform}
            allowClear
            style={{ width: '100%' }}
            options={platformOptions.map(p => ({ label: p, value: p }))}
          />
        </Col>
        <Col xs={12} sm={4}>
          <Select
            placeholder="状态"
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
        pagination={{ showSizeChanger: true, showTotal: (t) => `共 ${t} 条` }}
      />
    </div>
  )
}
