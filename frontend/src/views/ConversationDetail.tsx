import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Tag, Button, Input, Typography, Space, Spin, message } from 'antd'
import { ArrowLeftOutlined, SendOutlined } from '@ant-design/icons'
import { conversationApi } from '../api'
import type { Message, Conversation } from '../types/conversation'

const { Title, Text } = Typography
const { TextArea } = Input

const statusColors: Record<string, string> = {
  active: 'green', paused: 'orange', closed: 'default', archived: 'red',
}

export default function ConversationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    conversationApi.get(id)
      .then((data) => {
        if (!controller.signal.aborted) {
          setConversation(data)
          setMessages(data.messages || [])
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || !id) return
    setSending(true)
    try {
      const msg = await conversationApi.sendMessage(id, input.trim())
      setMessages((prev) => [...prev, msg])
      setInput('')
    } catch {
      message.error('发送失败')
    } finally {
      setSending(false)
    }
  }

  const handleTakeover = async () => {
    if (!id) return
    await conversationApi.takeover(id)
    message.success('已接管对话')
    setConversation((prev) => prev ? { ...prev, manualTakeover: true } : prev)
  }

  const handleRelease = async () => {
    if (!id) return
    await conversationApi.release(id)
    message.success('已释放给 AI')
    setConversation((prev) => prev ? { ...prev, manualTakeover: false } : prev)
  }

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
  if (!conversation) return <div>对话不存在</div>

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/conversations')}>返回</Button>
        <Title level={4} style={{ margin: 0 }}>对话详情</Title>
      </Space>
      <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 200px)' }}>
        {/* Messages */}
        <Card style={{ flex: 1, display: 'flex', flexDirection: 'column' }} bodyStyle={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0 }}>
          <div style={{ flex: 1, overflow: 'auto', padding: 16 }}>
            {messages.map((msg) => (
              <div key={msg.id} style={{
                display: 'flex',
                justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                marginBottom: 12,
              }}>
                <div style={{
                  maxWidth: '70%',
                  padding: '8px 12px',
                  borderRadius: 8,
                  background: msg.role === 'user' ? '#1677ff' : '#f5f5f5',
                  color: msg.role === 'user' ? '#fff' : '#000',
                }}>
                  {msg.ai_generated && (
                    <Tag color="blue" style={{ marginBottom: 4, fontSize: 11 }}>AI 生成</Tag>
                  )}
                  <div>{msg.content}</div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div style={{ padding: 16, borderTop: '1px solid #f0f0f0', display: 'flex', gap: 8 }}>
            <TextArea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="输入消息...（Ctrl+Enter 发送）"
              autoSize={{ minRows: 1, maxRows: 4 }}
              onPressEnter={(e) => { if (e.ctrlKey) { e.preventDefault(); handleSend() } }}
            />
            <Button type="primary" icon={<SendOutlined />} onClick={handleSend} loading={sending} />
          </div>
        </Card>
        {/* Info panel */}
        <Card title="对话信息" style={{ width: 300 }} size="small">
          <Space direction="vertical" style={{ width: '100%' }}>
            <div><Text strong>平台：</Text><Tag>{conversation.platform}</Tag></div>
            <div><Text strong>状态：</Text><Tag color={statusColors[conversation.status]}>{conversation.status}</Tag></div>
            <div><Text strong>意向：</Text>{conversation.current_intent || '-'}</div>
            <div><Text strong>AI 处理：</Text>{conversation.ai_handled ? '是' : '否'}</div>
            <div style={{ marginTop: 16 }}>
              {conversation.manual_takeover ? (
                <Button block onClick={handleRelease}>释放给 AI</Button>
              ) : (
                <Button type="primary" block onClick={handleTakeover}>接管对话</Button>
              )}
            </div>
          </Space>
        </Card>
      </div>
    </div>
  )
}
