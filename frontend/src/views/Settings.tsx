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
    message.success('Settings saved')
  }

  const handlePasswordChange = async (values: { current: string; new_password: string; confirm: string }) => {
    if (values.new_password !== values.confirm) {
      message.error('Passwords do not match')
      return
    }
    try {
      await authApi.changePassword({
        current_password: values.current,
        new_password: values.new_password,
      })
      message.success('Password changed successfully')
      setPasswordOpen(false)
      passwordForm.resetFields()
    } catch {
      message.error('Failed to change password')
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
      <Title level={4} style={{ marginBottom: 24 }}>Settings</Title>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {/* Left column */}
        <div style={{ flex: 1, minWidth: 300 }}>
          <Card title="General" size="small">
            <Form layout="vertical" onFinish={handleSave}>
              <Form.Item label="App Name">
                <Input
                  value={settings.appName}
                  onChange={(e) => updateSetting('appName', e.target.value)}
                />
              </Form.Item>
              <Form.Item label="Theme">
                <Space>
                  <Switch
                    checked={isDark}
                    onChange={toggleTheme}
                    checkedChildren="Dark"
                    unCheckedChildren="Light"
                  />
                  <Text type="secondary">{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
                </Space>
              </Form.Item>
              <Form.Item label="Language">
                <Select
                  value={settings.language}
                  onChange={(v) => updateSetting('language', v)}
                >
                  <Select.Option value="en">English</Select.Option>
                  <Select.Option value="zh">中文</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label="Timezone">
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
              <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>Save Settings</Button>
            </Form>
          </Card>

          <Card title="Notifications" size="small" style={{ marginTop: 16 }}>
            <Form layout="vertical">
              <Form.Item label="Email Notifications">
                <Switch
                  checked={settings.emailNotifications}
                  onChange={(v) => updateSetting('emailNotifications', v)}
                />
              </Form.Item>
              <Form.Item label="Push Notifications">
                <Switch
                  checked={settings.pushNotifications}
                  onChange={(v) => updateSetting('pushNotifications', v)}
                />
              </Form.Item>
              <Form.Item label="Browser Notifications">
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
                Change Password
              </Button>
            </div>
          </Card>

          <Card title="Connected Accounts" size="small" style={{ marginTop: 16 }}>
            <List
              size="small"
              dataSource={connectedAccounts}
              renderItem={(item) => (
                <List.Item actions={[<Button type="link" size="small" key="add">Configure</Button>]}>
                  <Space>
                    {item.icon}
                    <div>
                      <Text>{item.name}</Text>
                      <div><Text type="secondary" style={{ fontSize: 12 }}>{item.description}</Text></div>
                    </div>
                    <Tag color={item.connected ? 'green' : 'default'}>
                      {item.connected ? 'Connected' : 'Not Configured'}
                    </Tag>
                  </Space>
                </List.Item>
              )}
            />
          </Card>

          <Card title="API Keys" size="small" style={{ marginTop: 16 }}>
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
                      <Tag color="default">Not Configured</Tag>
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
        title="Change Password"
        open={passwordOpen}
        onCancel={() => { setPasswordOpen(false); passwordForm.resetFields() }}
        onOk={() => passwordForm.submit()}
        okText="Change Password"
      >
        <Form form={passwordForm} layout="vertical" onFinish={handlePasswordChange}>
          <Form.Item
            name="current"
            label="Current Password"
            rules={[{ required: true, message: 'Please enter current password' }]}
          >
            <Input.Password />
          </Form.Item>
          <Divider style={{ margin: '12px 0' }} />
          <Form.Item
            name="new_password"
            label="New Password"
            rules={[
              { required: true, message: 'Please enter new password' },
              { min: 8, message: 'Password must be at least 8 characters' },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirm"
            label="Confirm New Password"
            rules={[{ required: true, message: 'Please confirm new password' }]}
          >
            <Input.Password />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
