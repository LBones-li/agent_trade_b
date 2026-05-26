import { useState, useEffect, useCallback } from 'react'
import {
  Typography, Tabs, Form, Input, Select, Button, Space, Card,
  Table, Tag, message, Row, Col, Statistic,
} from 'antd'
import {
  SendOutlined, HistoryOutlined, MailOutlined, PlusOutlined,
} from '@ant-design/icons'
import { emailApi } from '../api/email'
import type { ColumnsType } from 'antd/es/table'

const { Title } = Typography
const { TextArea } = Input

// Tab 1: Send Email
function SendEmail() {
  const [form] = Form.useForm()
  const [bulkForm] = Form.useForm()
  const [sending, setSending] = useState(false)
  const [bulkSending, setBulkSending] = useState(false)
  const [bulkResult, setBulkResult] = useState<{ total: number; success: number; failed: number } | null>(null)

  const handleSend = async (values: Record<string, unknown>) => {
    setSending(true)
    try {
      await emailApi.send(values as unknown as Parameters<typeof emailApi.send>[0])
      message.success('邮件发送成功')
      form.resetFields()
    } catch {
      message.error('发送失败，请检查配置')
    } finally {
      setSending(false)
    }
  }

  const handleBulkSend = async (values: Record<string, unknown>) => {
    setBulkSending(true)
    setBulkResult(null)
    try {
      const recipients = (values.recipients as string)
        .split('\n')
        .map((e) => e.trim())
        .filter(Boolean)
        .map((email) => ({ email }))

      if (recipients.length === 0) {
        message.warning('请输入至少一个收件人')
        return
      }

      const result = await emailApi.sendBulk({
        recipients,
        subject: values.subject as string,
        body: values.body as string,
        html: values.html as string | undefined,
        service_type: values.service_type as 'smtp' | 'gmail' | 'outlook' | undefined,
      })
      setBulkResult({
        total: result.total,
        success: result.success_count,
        failed: result.failed_count,
      })
      message.success(`批量发送完成: 成功 ${result.success_count}, 失败 ${result.failed_count}`)
    } catch {
      message.error('批量发送失败')
    } finally {
      setBulkSending(false)
    }
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Card title="发送单封邮件">
        <Form form={form} layout="vertical" onFinish={handleSend}>
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item name="to" label="收件人" rules={[{ required: true, message: '请输入收件人' }, { type: 'email', message: '请输入有效邮箱' }]}>
                <Input placeholder="recipient@example.com" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="service_type" label="发送方式" initialValue="smtp">
                <Select options={[
                  { label: 'SMTP', value: 'smtp' },
                  { label: 'Gmail', value: 'gmail' },
                  { label: 'Outlook', value: 'outlook' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="subject" label="主题" rules={[{ required: true, message: '请输入主题' }]}>
            <Input placeholder="邮件主题" />
          </Form.Item>
          <Form.Item name="body" label="正文" rules={[{ required: true, message: '请输入正文' }]}>
            <TextArea rows={6} placeholder="邮件正文内容" />
          </Form.Item>
          <Form.Item name="html" label="HTML内容（可选）">
            <TextArea rows={4} placeholder="HTML格式内容，留空则使用纯文本" style={{ fontFamily: 'monospace' }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={sending}>
              发送
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title="批量发送">
        <Form form={bulkForm} layout="vertical" onFinish={handleBulkSend}>
          <Form.Item name="recipients" label="收件人列表" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="每行一个邮箱地址" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={16}>
              <Form.Item name="subject" label="主题" rules={[{ required: true }]}>
                <Input placeholder="邮件主题" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="service_type" label="发送方式" initialValue="smtp">
                <Select options={[
                  { label: 'SMTP', value: 'smtp' },
                  { label: 'Gmail', value: 'gmail' },
                  { label: 'Outlook', value: 'outlook' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="body" label="正文" rules={[{ required: true }]}>
            <TextArea rows={6} placeholder="邮件正文" />
          </Form.Item>
          <Form.Item name="html" label="HTML内容（可选）">
            <TextArea rows={3} placeholder="HTML格式内容" style={{ fontFamily: 'monospace' }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<PlusOutlined />} loading={bulkSending}>
              批量发送
            </Button>
          </Form.Item>
        </Form>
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
  subject?: string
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
      const res = await emailApi.history(params)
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
    { title: '收件人', dataIndex: 'customer_id', key: 'customer_id', width: 100 },
    { title: '主题', dataIndex: 'subject', key: 'subject', ellipsis: true },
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
export default function Email() {
  const tabItems = [
    {
      key: 'send',
      label: <span><MailOutlined /> 发送邮件</span>,
      children: <SendEmail />,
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
          <MailOutlined /> 邮件管理
        </Title>
      </Space>
      <Tabs defaultActiveKey="send" items={tabItems} />
    </div>
  )
}
