import { useState } from 'react'
import { Card, Form, Input, Select, Switch, Button, Typography, Space, Tag, Avatar, List, message, Modal, Divider } from 'antd'
import { UserOutlined, MailOutlined, KeyOutlined, SaveOutlined, EyeOutlined, EyeInvisibleOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/auth'
import { useThemeStore } from '../stores/theme'
import { authApi } from '../api'

const { Title, Text } = Typography

interface SettingsState {
  appName: string
  language: string
  timezone: string
  emailNotifications: boolean
  pushNotifications: boolean
  browserNotifications: boolean
}

// Client-side preferences stored in localStorage
// These are per-browser settings, not user profile data
const defaultSettings: SettingsState = {
  appName: localStorage.getItem('app_name') || 'Trade AI Agent',
  language: localStorage.getItem('language') || 'en',
  timezone: localStorage.getItem('timezone') || 'UTC',
  emailNotifications: localStorage.getItem('email_notifications') !== 'false',
  pushNotifications: localStorage.getItem('push_notifications') === 'true',
  browserNotifications: localStorage.getItem('browser_notifications') === 'true',
}

export default function Settings() {
  const user = useAuthStore((s) => s.user)
  const isDark = useThemeStore((s) => s.isDark)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const [settings, setSettings] = useState<SettingsState>(defaultSettings)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordForm] = Form.useForm()
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({})

  const handleSave = () => {
    localStorage.setItem('app_name', settings.appName)
    localStorage.setItem('language', settings.language)
    localStorage.setItem('timezone', settings.timezone)
    localStorage.setItem('email_notifications', String(settings.emailNotifications))
    localStorage.setItem('push_notifications', String(settings.pushNotifications))
    localStorage.setItem('browser_notifications', String(settings.browserNotifications))
    message.success('设置已保存')
  }

  const handlePasswordChange = async (values: { current: string; new_password: string; confirm: string }) => {
    if (values.new_password !== values.confirm) {
      message.error('两次密码不一致')
      return
    }
    try {
      await authApi.changePassword({
        current_password: values.current,
        new_password: values.new_password,
      })
      message.success('密码修改成功')
      setPasswordOpen(false)
      passwordForm.resetFields()
    } catch {
      message.error('密码修改失败')
    }
  }

  const updateSetting = <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const connectedAccounts = [
    { name: 'Gmail', icon: <MailOutlined />, connected: false, description: 'SMTP Email' },
    { name: 'Outlook', icon: <MailOutlined />, connected: false, description: 'Microsoft 365' },
    { name: 'WhatsApp', icon: <MailOutlined />, connected: false, description: 'Business API' },
  ]

  const apiKeys = [
    { name: 'Xiaomi MiMo', key: 'mimo', envVar: 'MIMO_API_KEY' },
    { name: 'Tongyi Qwen', key: 'qwen', envVar: 'DASHSCOPE_API_KEY' },
    { name: 'OpenAI', key: 'openai', envVar: 'OPENAI_API_KEY' },
  ]

  const toggleApiKeyVisibility = (key: string) => {
    setShowApiKeys(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>设置</Title>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {/* Left column */}
        <div style={{ flex: 1, minWidth: 300 }}>
          <Card title="通用设置" size="small">
            <Form layout="vertical" onFinish={handleSave}>
              <Form.Item label="应用名称">
                <Input
                  value={settings.appName}
                  onChange={(e) => updateSetting('appName', e.target.value)}
                />
              </Form.Item>
              <Form.Item label="主题">
                <Space>
                  <Switch
                    checked={isDark}
                    onChange={toggleTheme}
                    checkedChildren="深色"
                    unCheckedChildren="浅色"
                  />
                  <Text type="secondary">{isDark ? '深色模式' : '浅色模式'}</Text>
                </Space>
              </Form.Item>
              <Form.Item label="语言">
                <Select
                  value={settings.language}
                  onChange={(v) => updateSetting('language', v)}
                >
                  <Select.Option value="en">English</Select.Option>
                  <Select.Option value="zh">中文</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label="时区">
                <Select
                  value={settings.timezone}
                  onChange={(v) => updateSetting('timezone', v)}
                >
                  <Select.Option value="UTC">UTC</Select.Option>
                  <Select.Option value="Asia/Shanghai">Asia/Shanghai</Select.Option>
                  <Select.Option value="America/New_York">America/New_York</Select.Option>
                  <Select.Option value="Europe/London">Europe/London</Select.Option>
                </Select>
              </Form.Item>
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>保存设置</Button>
            </Form>
          </Card>

          <Card title="通知设置" size="small" style={{ marginTop: 16 }}>
            <Form layout="vertical">
              <Form.Item label="邮件通知">
                <Switch
                  checked={settings.emailNotifications}
                  onChange={(v) => updateSetting('emailNotifications', v)}
                />
              </Form.Item>
              <Form.Item label="推送通知">
                <Switch
                  checked={settings.pushNotifications}
                  onChange={(v) => updateSetting('pushNotifications', v)}
                />
              </Form.Item>
              <Form.Item label="浏览器通知">
                <Switch
                  checked={settings.browserNotifications}
                  onChange={(v) => updateSetting('browserNotifications', v)}
                />
              </Form.Item>
            </Form>
          </Card>
        </div>

        {/* Right column */}
        <div style={{ flex: 1, minWidth: 300 }}>
          <Card size="small">
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <Avatar size={64} icon={<UserOutlined />} style={{ marginBottom: 12 }}>
                {user?.username?.[0]?.toUpperCase()}
              </Avatar>
              <Title level={5} style={{ marginBottom: 4 }}>{user?.full_name || user?.username}</Title>
              <Text type="secondary">{user?.email}</Text>
              <div style={{ marginTop: 8 }}>
                <Tag color="blue">{user?.role || 'user'}</Tag>
              </div>
              <Button
                style={{ marginTop: 16 }}
                icon={<KeyOutlined />}
                onClick={() => setPasswordOpen(true)}
              >
                修改密码
              </Button>
            </div>
          </Card>

          <Card title="关联账户" size="small" style={{ marginTop: 16 }}>
            <List
              size="small"
              dataSource={connectedAccounts}
              renderItem={(item) => (
                <List.Item actions={[<Button type="link" size="small" key="add">配置</Button>]}>
                  <Space>
                    {item.icon}
                    <div>
                      <Text>{item.name}</Text>
                      <div><Text type="secondary" style={{ fontSize: 12 }}>{item.description}</Text></div>
                    </div>
                    <Tag color={item.connected ? 'green' : 'default'}>
                      {item.connected ? '已连接' : '未配置'}
                    </Tag>
                  </Space>
                </List.Item>
              )}
            />
          </Card>

          <Card title="API 密钥" size="small" style={{ marginTop: 16 }}>
            <List
              size="small"
              dataSource={apiKeys}
              renderItem={(item) => (
                <List.Item>
                  <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <Space>
                      <KeyOutlined />
                      <div>
                        <Text>{item.name}</Text>
                        <div><Text type="secondary" style={{ fontSize: 11 }}>{item.envVar}</Text></div>
                      </div>
                    </Space>
                    <Space>
                      <Tag color="default">未配置</Tag>
                      <Button
                        type="text"
                        size="small"
                        icon={showApiKeys[item.key] ? <EyeInvisibleOutlined /> : <EyeOutlined />}
                        onClick={() => toggleApiKeyVisibility(item.key)}
                      />
                    </Space>
                  </Space>
                </List.Item>
              )}
            />
          </Card>
        </div>
      </div>

      {/* Change Password Modal */}
      <Modal
        title="修改密码"
        open={passwordOpen}
        onCancel={() => { setPasswordOpen(false); passwordForm.resetFields() }}
        onOk={() => passwordForm.submit()}
        okText="确认修改"
      >
        <Form form={passwordForm} layout="vertical" onFinish={handlePasswordChange}>
          <Form.Item
            name="current"
            label="当前密码"
            rules={[{ required: true, message: '请输入当前密码' }]}
          >
            <Input.Password />
          </Form.Item>
          <Divider style={{ margin: '12px 0' }} />
          <Form.Item
            name="new_password"
            label="新密码"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 8, message: '密码至少需要 8 个字符' },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirm"
            label="确认新密码"
            rules={[{ required: true, message: '请确认新密码' }]}
          >
            <Input.Password />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
