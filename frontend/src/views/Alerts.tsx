import { useState } from 'react'
import {
  Typography, Card, Form, Input, Select, Button, Space, message,
  Row, Col, Tag, Alert as AntAlert,
} from 'antd'
import {
  BellOutlined, SendOutlined, CheckCircleOutlined,
} from '@ant-design/icons'
import { skillApi } from '../api/skill'

const { Title, Text } = Typography
const { TextArea } = Input

const severityColors: Record<string, string> = {
  low: 'blue',
  medium: 'gold',
  high: 'orange',
  critical: 'red',
}

const alertTypeOptions = [
  { label: '系统异常', value: 'system_error' },
  { label: '任务失败', value: 'task_failed' },
  { label: '客户转化', value: 'customer_converted' },
  { label: '高意向客户', value: 'high_intent' },
  { label: '外联失败', value: 'outreach_failed' },
  { label: 'API 限流', value: 'rate_limit' },
  { label: '存储不足', value: 'storage_low' },
  { label: '安全告警', value: 'security' },
  { label: '性能告警', value: 'performance' },
  { label: '自定义', value: 'custom' },
]

const channelOptions = [
  { label: '应用内通知', value: 'in_app' },
  { label: '邮件', value: 'email' },
  { label: 'Webhook', value: 'webhook' },
]

export default function Alerts() {
  const [form] = Form.useForm()
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ success: boolean; channels: string[] } | null>(null)

  const handleSend = async (values: Record<string, unknown>) => {
    setSending(true)
    setResult(null)
    try {
      const res = await skillApi.execute('alert_skill', {
        input_data: {
          alert: {
            type: values.alert_type,
            severity: values.severity,
            message: values.message,
          },
          channels: values.channels,
          webhook_url: values.webhook_url,
        },
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const output = (res?.output || res) as any
      setResult({
        success: output?.success || false,
        channels: output?.channels_used || [],
      })
      if (output?.success) {
        message.success('告警发送成功')
      } else {
        message.warning('告警发送完成，但可能有部分渠道失败')
      }
    } catch {
      message.error('告警发送失败')
    } finally {
      setSending(false)
    }
  }

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>
        <BellOutlined /> 告警通知
      </Title>

      <Row gutter={16}>
        <Col span={14}>
          <Card title="发送告警">
            <Form form={form} layout="vertical" onFinish={handleSend}>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="alert_type" label="告警类型" rules={[{ required: true }]}>
                    <Select options={alertTypeOptions} placeholder="选择告警类型" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="severity" label="严重程度" rules={[{ required: true }]}>
                    <Select options={[
                      { label: '低', value: 'low' },
                      { label: '中', value: 'medium' },
                      { label: '高', value: 'high' },
                      { label: '严重', value: 'critical' },
                    ]} placeholder="选择严重程度" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="message" label="告警消息" rules={[{ required: true }]}>
                <TextArea rows={4} placeholder="输入告警消息内容" />
              </Form.Item>
              <Form.Item name="channels" label="发送渠道" rules={[{ required: true }]}>
                <Select mode="multiple" options={channelOptions} placeholder="选择发送渠道" />
              </Form.Item>
              <Form.Item name="webhook_url" label="Webhook URL（可选）">
                <Input placeholder="https://hooks.example.com/..." />
              </Form.Item>
              <Form.Item>
                <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={sending}>
                  发送告警
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </Col>

        <Col span={10}>
          <Card title="告警说明" style={{ marginBottom: 16 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                <Text strong>告警类型</Text>
                <div style={{ marginTop: 4 }}>
                  {alertTypeOptions.map((t) => (
                    <Tag key={t.value} style={{ marginBottom: 4 }}>{t.label}</Tag>
                  ))}
                </div>
              </div>
              <div>
                <Text strong>严重程度</Text>
                <div style={{ marginTop: 4 }}>
                  {Object.entries(severityColors).map(([k, c]) => (
                    <Tag key={k} color={c} style={{ marginBottom: 4 }}>{k}</Tag>
                  ))}
                </div>
              </div>
              <div>
                <Text strong>发送渠道</Text>
                <div style={{ marginTop: 4 }}>
                  <Tag color="blue">应用内通知</Tag>
                  <Tag color="green">邮件</Tag>
                  <Tag color="purple">Webhook</Tag>
                </div>
              </div>
            </Space>
          </Card>

          {result && (
            <Card title="发送结果">
              {result.success ? (
                <Space direction="vertical">
                  <AntAlert
                    type="success"
                    message="告警发送成功"
                    icon={<CheckCircleOutlined />}
                    showIcon
                  />
                  <Text>
                    已发送渠道: {result.channels.map((c) => (
                      <Tag key={c} color="green">{c}</Tag>
                    ))}
                  </Text>
                </Space>
              ) : (
                <AntAlert type="warning" message="告警发送可能有失败" showIcon />
              )}
            </Card>
          )}
        </Col>
      </Row>
    </div>
  )
}
