import { useState, useEffect, useCallback } from 'react'
import {
  Typography, Tabs, Form, Input, Select, Button, Space, Card,
  Table, Tag, message, Row, Col, InputNumber, Statistic, Switch,
} from 'antd'
import {
  SendOutlined, HistoryOutlined, MessageOutlined,
} from '@ant-design/icons'
import { whatsappApi } from '../api/whatsapp'
import type { ColumnsType } from 'antd/es/table'

const { Title } = Typography
const { TextArea } = Input

// Tab 1: Send Message
function SendMessage() {
  const [activeType, setActiveType] = useState('text')
  const [sending, setSending] = useState(false)
  const [textForm] = Form.useForm()
  const [templateForm] = Form.useForm()
  const [mediaForm] = Form.useForm()
  const [locationForm] = Form.useForm()
  const [bulkForm] = Form.useForm()
  const [bulkResult, setBulkResult] = useState<{ total: number; success: number; failed: number } | null>(null)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSend = async (values: Record<string, unknown>, apiFn: (data: any) => Promise<unknown>) => {
    setSending(true)
    try {
      await apiFn(values)
      message.success('发送成功')
    } catch {
      message.error('发送失败')
    } finally {
      setSending(false)
    }
  }

  const handleBulkSend = async (values: Record<string, unknown>) => {
    setSending(true)
    setBulkResult(null)
    try {
      const recipients = (values.recipients as string)
        .split('\n')
        .map((e) => e.trim())
        .filter(Boolean)
      if (recipients.length === 0) {
        message.warning('请输入至少一个号码')
        return
      }
      const result = await whatsappApi.sendBulk({
        recipients,
        text: values.text as string,
        preview_url: values.preview_url as boolean,
      })
      setBulkResult({ total: result.total, success: result.success_count, failed: result.failed_count })
      message.success(`批量发送完成: 成功 ${result.success_count}, 失败 ${result.failed_count}`)
    } catch {
      message.error('批量发送失败')
    } finally {
      setSending(false)
    }
  }

  const messageTypes = [
    { key: 'text', label: '文本消息' },
    { key: 'template', label: '模板消息' },
    { key: 'media', label: '媒体消息' },
    { key: 'location', label: '位置消息' },
    { key: 'bulk', label: '批量发送' },
  ]

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Card>
        <Select
          value={activeType}
          onChange={setActiveType}
          style={{ width: 200, marginBottom: 16 }}
          options={messageTypes.map((t) => ({ label: t.label, value: t.key }))}
        />

        {activeType === 'text' && (
          <Form form={textForm} layout="vertical" onFinish={(v) => handleSend(v, whatsappApi.sendText)}>
            <Form.Item name="to" label="手机号" rules={[{ required: true }]}>
              <Input placeholder="+8613800138000" />
            </Form.Item>
            <Form.Item name="text" label="消息内容" rules={[{ required: true }]}>
              <TextArea rows={4} placeholder="输入消息内容" />
            </Form.Item>
            <Form.Item name="preview_url" label="预览链接" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={sending}>发送</Button>
            </Form.Item>
          </Form>
        )}

        {activeType === 'template' && (
          <Form form={templateForm} layout="vertical" onFinish={(v) => handleSend(v, whatsappApi.sendTemplate)}>
            <Form.Item name="to" label="手机号" rules={[{ required: true }]}>
              <Input placeholder="+8613800138000" />
            </Form.Item>
            <Form.Item name="template_name" label="模板名称" rules={[{ required: true }]}>
              <Input placeholder="模板名称" />
            </Form.Item>
            <Form.Item name="language_code" label="语言代码" initialValue="en">
              <Input placeholder="en" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={sending}>发送</Button>
            </Form.Item>
          </Form>
        )}

        {activeType === 'media' && (
          <Form form={mediaForm} layout="vertical" onFinish={(v) => handleSend(v, whatsappApi.sendMedia)}>
            <Form.Item name="to" label="手机号" rules={[{ required: true }]}>
              <Input placeholder="+8613800138000" />
            </Form.Item>
            <Form.Item name="media_url" label="媒体URL" rules={[{ required: true }]}>
              <Input placeholder="https://example.com/image.jpg" />
            </Form.Item>
            <Form.Item name="media_type" label="媒体类型" rules={[{ required: true }]}>
              <Select options={[
                { label: '图片', value: 'image' },
                { label: '视频', value: 'video' },
                { label: '音频', value: 'audio' },
                { label: '文档', value: 'document' },
              ]} />
            </Form.Item>
            <Form.Item name="caption" label="说明文字">
              <Input placeholder="可选" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={sending}>发送</Button>
            </Form.Item>
          </Form>
        )}

        {activeType === 'location' && (
          <Form form={locationForm} layout="vertical" onFinish={(v) => handleSend(v, whatsappApi.sendLocation)}>
            <Form.Item name="to" label="手机号" rules={[{ required: true }]}>
              <Input placeholder="+8613800138000" />
            </Form.Item>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="latitude" label="纬度" rules={[{ required: true }]}>
                  <InputNumber style={{ width: '100%' }} placeholder="39.9042" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="longitude" label="经度" rules={[{ required: true }]}>
                  <InputNumber style={{ width: '100%' }} placeholder="116.4074" />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="name" label="地点名称">
              <Input placeholder="可选" />
            </Form.Item>
            <Form.Item name="address" label="地址">
              <Input placeholder="可选" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={sending}>发送</Button>
            </Form.Item>
          </Form>
        )}

        {activeType === 'bulk' && (
          <Form form={bulkForm} layout="vertical" onFinish={handleBulkSend}>
            <Form.Item name="recipients" label="手机号列表" rules={[{ required: true }]}>
              <TextArea rows={4} placeholder="每行一个手机号" />
            </Form.Item>
            <Form.Item name="text" label="消息内容" rules={[{ required: true }]}>
              <TextArea rows={4} placeholder="消息内容" />
            </Form.Item>
            <Form.Item name="preview_url" label="预览链接" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={sending}>批量发送</Button>
            </Form.Item>
          </Form>
        )}
        {bulkResult && (
          <Row gutter={16} style={{ marginTop: 16 }}>
            <Col span={8}><Statistic title="总计" value={bulkResult.total} /></Col>
            <Col span={8}><Statistic title="成功" value={bulkResult.success} valueStyle={{ color: '#3f8600' }} /></Col>
            <Col span={8}><Statistic title="失败" value={bulkResult.failed} valueStyle={{ color: '#cf1322' }} /></Col>
          </Row>
        )}
      </Card>
    </Space>
  )
}

// Tab 2: Send History
interface HistoryRecord {
  id: string
  customer_id: number
  channel: string
  status: string
  content: string
  sent_at?: string
  error_msg?: string
  created_at: string
}

function SendHistory() {
  const [data, setData] = useState<HistoryRecord[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [filterStatus, setFilterStatus] = useState<string>('')

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, unknown> = { page, page_size: pageSize }
      if (filterStatus) params.status = filterStatus
      const res = await whatsappApi.history(params)
      setData(res.items || [])
      setTotal(res.total || 0)
    } catch {
      message.error('获取发送记录失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, filterStatus])

  useEffect(() => { fetchData() }, [fetchData])

  const statusColors: Record<string, string> = {
    pending: 'default', sent: 'blue', delivered: 'cyan',
    opened: 'green', replied: 'gold', failed: 'red', bounced: 'volcano',
  }

  const columns: ColumnsType<HistoryRecord> = [
    { title: '客户ID', dataIndex: 'customer_id', key: 'customer_id', width: 100 },
    { title: '内容', dataIndex: 'content', key: 'content', ellipsis: true },
    {
      title: '状态', dataIndex: 'status', key: 'status', width: 100,
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: '发送时间', dataIndex: 'sent_at', key: 'sent_at', width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    { title: '错误信息', dataIndex: 'error_msg', key: 'error_msg', ellipsis: true },
    {
      title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170,
      render: (v: string) => new Date(v).toLocaleString('zh-CN'),
    },
  ]

  return (
    <Card>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Select
            allowClear
            placeholder="筛选状态"
            value={filterStatus || undefined}
            onChange={(v) => { setFilterStatus(v || ''); setPage(1) }}
            style={{ width: '100%' }}
            options={Object.keys(statusColors).map((s) => ({ label: s, value: s }))}
          />
        </Col>
      </Row>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page, pageSize, total,
          showSizeChanger: true, showTotal: (t) => `共 ${t} 条`,
          onChange: (p, ps) => { setPage(p); setPageSize(ps) },
        }}
      />
    </Card>
  )
}

// Main Page
export default function WhatsApp() {
  const tabItems = [
    {
      key: 'send',
      label: <span><MessageOutlined /> 发送消息</span>,
      children: <SendMessage />,
    },
    {
      key: 'history',
      label: <span><HistoryOutlined /> 发送记录</span>,
      children: <SendHistory />,
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          <MessageOutlined /> WhatsApp 管理
        </Title>
      </Space>
      <Tabs defaultActiveKey="send" items={tabItems} />
    </div>
  )
}
