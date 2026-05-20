import { Card, Form, Input, Select, Switch, Button, Typography, Space, Tag, Avatar, List, message } from 'antd'
import { UserOutlined, MailOutlined, KeyOutlined } from '@ant-design/icons'
import { useAuthStore } from '../stores/auth'
import { useThemeStore } from '../stores/theme'

const { Title, Text } = Typography

export default function Settings() {
  const user = useAuthStore((s) => s.user)
  const isDark = useThemeStore((s) => s.isDark)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)

  const handleSave = () => {
    message.success('Settings saved')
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
                <Input defaultValue="Trade AI Agent" />
              </Form.Item>
              <Form.Item label="Theme">
                <Space>
                  <Switch checked={isDark} onChange={toggleTheme} checkedChildren="Dark" unCheckedChildren="Light" />
                </Space>
              </Form.Item>
              <Form.Item label="Language">
                <Select defaultValue="en">
                  <Select.Option value="en">English</Select.Option>
                  <Select.Option value="zh">中文</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item label="Timezone">
                <Select defaultValue="UTC">
                  <Select.Option value="UTC">UTC</Select.Option>
                  <Select.Option value="Asia/Shanghai">Asia/Shanghai</Select.Option>
                  <Select.Option value="America/New_York">America/New_York</Select.Option>
                </Select>
              </Form.Item>
              <Button type="primary" htmlType="submit">Save</Button>
            </Form>
          </Card>

          <Card title="Notifications" size="small" style={{ marginTop: 16 }}>
            <Form layout="vertical">
              <Form.Item label="Email Notifications"><Switch defaultChecked /></Form.Item>
              <Form.Item label="Push Notifications"><Switch /></Form.Item>
              <Form.Item label="Browser Notifications"><Switch /></Form.Item>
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
              <Title level={5} style={{ marginBottom: 4 }}>{user?.fullName || user?.username}</Title>
              <Text type="secondary">{user?.email}</Text>
              <div style={{ marginTop: 8 }}>
                <Tag color="blue">{user?.role || 'user'}</Tag>
              </div>
              <Button style={{ marginTop: 16 }} icon={<KeyOutlined />}>Change Password</Button>
            </div>
          </Card>

          <Card title="Connected Accounts" size="small" style={{ marginTop: 16 }}>
            <List
              size="small"
              dataSource={[
                { name: 'Gmail', icon: <MailOutlined />, connected: false },
                { name: 'Outlook', icon: <MailOutlined />, connected: false },
              ]}
              renderItem={(item) => (
                <List.Item actions={[<Button type="link" size="small" key="add">Add</Button>]}>
                  <Space>
                    {item.icon}
                    <Text>{item.name}</Text>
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
              dataSource={['Xiaomi MiMo', 'Tongyi Qwen', 'OpenAI']}
              renderItem={(name) => (
                <List.Item>
                  <Space>
                    <KeyOutlined />
                    <Text>{name}</Text>
                    <Tag color="default">Not Configured</Tag>
                  </Space>
                </List.Item>
              )}
            />
          </Card>
        </div>
      </div>
    </div>
  )
}
