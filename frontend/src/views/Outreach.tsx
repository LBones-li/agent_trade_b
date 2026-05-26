import { useState, useEffect } from 'react'
import {
  Typography, Table, Tag, Button, Space, Input, Select, Modal, Form,
  message, Row, Col,
} from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { useOutreachStore } from '../stores/outreach'
import type { OutreachLog, OutreachStatus } from '../types/outreach'
import type { ColumnsType } from 'antd/es/table'

const { Title } = Typography
const { TextArea } = Input

const statusColors: Record<string, string> = {
  pending: 'default',
  scheduled: 'processing',
  sent: 'blue',
  delivered: 'cyan',
  opened: 'green',
  replied: 'gold',
  failed: 'red',
  bounced: 'volcano',
}

const channelColors: Record<string, string> = {
  email: '#1677ff',
  whatsapp: '#25D366',
}

const statusOptions: OutreachStatus[] = [
  'pending', 'scheduled', 'sent', 'delivered', 'opened', 'replied', 'failed', 'bounced',
]

export default function Outreach() {
  const {
    outreachLogs, total, loading, filters,
    fetchOutreachLogs, createOutreach, updateStatus,
  } = useOutreachStore()

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [filterChannel, setFilterChannel] = useState<string>('')
  const [filterStatus, setFilterStatus] = useState<string>('')
  const [createOpen, setCreateOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const [currentLog, setCurrentLog] = useState<OutreachLog | null>(null)
  const [newStatus, setNewStatus] = useState<string>('')
  const [createForm] = Form.useForm()

  useEffect(() => {
    const f: Record<string, unknown> = { page, page_size: pageSize }
    if (filterChannel) f.channel = filterChannel
    if (filterStatus) f.status = filterStatus
    fetchOutreachLogs(f as typeof filters)
  }, [page, pageSize, filterChannel, filterStatus, fetchOutreachLogs])

  const handleCreate = async (values: Record<string, unknown>) => {
    try {
      await createOutreach(values as unknown as Parameters<typeof createOutreach>[0])
      message.success('外联记录创建成功')
      setCreateOpen(false)
      createForm.resetFields()
    } catch {
      message.error('创建失败')
    }
  }

  const handleStatusUpdate = async () => {
    if (!currentLog || !newStatus) return
    try {
      await updateStatus(currentLog.id, newStatus)
      message.success('状态更新成功')
      setStatusOpen(false)
      setCurrentLog(null)
      setNewStatus('')
    } catch {
      message.error('状态更新失败')
    }
  }

  const columns: ColumnsType<OutreachLog> = [
    {
      title: '客户ID',
      dataIndex: 'customer_id',
      key: 'customer_id',
      width: 100,
    },
    {
      title: '渠道',
      dataIndex: 'channel',
      key: 'channel',
      width: 100,
      render: (v: string) => (
        <Tag color={channelColors[v] || 'default'}>{v.toUpperCase()}</Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: '主题',
      dataIndex: 'subject',
      key: 'subject',
      width: 180,
      ellipsis: true,
    },
    {
      title: '内容',
      dataIndex: 'content',
      key: 'content',
      ellipsis: true,
    },
    {
      title: '发送时间',
      dataIndex: 'sent_at',
      key: 'sent_at',
      width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Button
          size="small"
          onClick={() => {
            setCurrentLog(record)
            setNewStatus(record.status)
            setStatusOpen(true)
          }}
        >
          更新状态
        </Button>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>外联记录</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
          新建外联
        </Button>
      </div>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Select
            allowClear
            placeholder="筛选渠道"
            value={filterChannel || undefined}
            onChange={(v) => { setFilterChannel(v || ''); setPage(1) }}
            style={{ width: '100%' }}
            options={[
              { label: 'Email', value: 'email' },
              { label: 'WhatsApp', value: 'whatsapp' },
            ]}
          />
        </Col>
        <Col span={6}>
          <Select
            allowClear
            placeholder="筛选状态"
            value={filterStatus || undefined}
            onChange={(v) => { setFilterStatus(v || ''); setPage(1) }}
            style={{ width: '100%' }}
            options={statusOptions.map((s) => ({ label: s, value: s }))}
          />
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={outreachLogs}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: true,
          showTotal: (t) => `共 ${t} 条`,
          onChange: (p, ps) => { setPage(p); setPageSize(ps) },
        }}
      />

      {/* Create Modal */}
      <Modal
        title="新建外联记录"
        open={createOpen}
        onCancel={() => { setCreateOpen(false); createForm.resetFields() }}
        onOk={() => createForm.submit()}
        confirmLoading={loading}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="customer_id" label="客户ID" rules={[{ required: true, message: '请输入客户ID' }]}>
            <Input type="number" placeholder="输入客户ID" />
          </Form.Item>
          <Form.Item name="channel" label="渠道" rules={[{ required: true, message: '请选择渠道' }]}>
            <Select options={[
              { label: 'Email', value: 'email' },
              { label: 'WhatsApp', value: 'whatsapp' },
            ]} />
          </Form.Item>
          <Form.Item name="subject" label="主题">
            <Input placeholder="邮件主题（可选）" />
          </Form.Item>
          <Form.Item name="content" label="内容" rules={[{ required: true, message: '请输入内容' }]}>
            <TextArea rows={4} placeholder="输入外联内容" />
          </Form.Item>
        </Form>
      </Modal>

      {/* Status Update Modal */}
      <Modal
        title="更新状态"
        open={statusOpen}
        onCancel={() => { setStatusOpen(false); setCurrentLog(null) }}
        onOk={handleStatusUpdate}
        confirmLoading={loading}
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>当前状态: <Tag color={statusColors[currentLog?.status || '']}>{currentLog?.status}</Tag></div>
          <Select
            value={newStatus}
            onChange={setNewStatus}
            style={{ width: '100%' }}
            options={statusOptions.map((s) => ({ label: s, value: s }))}
          />
        </Space>
      </Modal>
    </div>
  )
}
