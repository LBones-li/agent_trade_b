import { useState, useEffect } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { Layout, Menu, Avatar, Dropdown, Switch, Typography, Space, theme } from 'antd'
import {
  DashboardOutlined,
  ApartmentOutlined,
  UserOutlined,
  MessageOutlined,
  BarChartOutlined,
  SettingOutlined,
  DatabaseOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  BulbOutlined,
  BulbFilled,
  RocketOutlined,
  CrownOutlined,
  ClearOutlined,
} from '@ant-design/icons'
import { useAuthStore } from '../stores/auth'
import { useThemeStore } from '../stores/theme'

const { Header, Sider, Content } = Layout
const { Text } = Typography

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: '工作台' },
  { key: '/analytics', icon: <BarChartOutlined />, label: '数据分析' },
  {
    key: 'customer-group',
    icon: <UserOutlined />,
    label: '客户管理',
    children: [
      { key: '/customers', label: '客户列表' },
      { key: '/outreach', label: '外联记录' },
    ],
  },
  { key: '/conversations', icon: <MessageOutlined />, label: '对话中心' },
  {
    key: 'marketing-group',
    icon: <RocketOutlined />,
    label: '营销触达',
    children: [
      { key: '/scraping', label: '社媒抓取' },
      { key: '/email', label: '邮件管理' },
      { key: '/whatsapp', label: 'WhatsApp' },
    ],
  },
  {
    key: 'workflow-group',
    icon: <ApartmentOutlined />,
    label: '工作流',
    children: [
      { key: '/workflows', label: '工作流列表' },
      { key: '/executions', label: '执行监控' },
    ],
  },
  {
    key: 'knowledge-group',
    icon: <DatabaseOutlined />,
    label: 'AI 知识库',
    children: [
      { key: '/knowledge', label: '知识库管理' },
      { key: '/skills', label: 'Skill 配置' },
    ],
  },
  {
    key: 'tools-group',
    icon: <ClearOutlined />,
    label: '数据工具',
    children: [
      { key: '/spreadsheet', label: '表格管理' },
      { key: '/data-tools', label: '数据清洗' },
      { key: '/alerts', label: '告警通知' },
    ],
  },
  { key: '/admin', icon: <CrownOutlined />, label: '管理后台' },
  { key: '/settings', icon: <SettingOutlined />, label: '系统设置' },
]

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const isDark = useThemeStore((s) => s.isDark)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const { token: themeToken } = theme.useToken()

  useEffect(() => {
    document.title = 'Trade AI Agent'
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const userMenu = {
    items: [
      { key: 'profile', label: 'Profile', icon: <UserOutlined /> },
      { type: 'divider' as const },
      { key: 'logout', label: 'Logout', icon: <LogoutOutlined />, onClick: handleLogout },
    ],
  }

  const selectedKey = '/' + (location.pathname.split('/')[1] || 'dashboard')

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={250}
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          background: isDark ? '#141414' : '#001529',
        }}
      >
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Text strong style={{ color: '#fff', fontSize: collapsed ? 16 : 18, whiteSpace: 'nowrap' }}>
            {collapsed ? 'TA' : 'Trade AI Agent'}
          </Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 250, transition: 'margin-left 0.2s' }}>
        <Header style={{
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: isDark ? '#1f1f1f' : '#fff',
          borderBottom: `1px solid ${isDark ? '#303030' : '#f0f0f0'}`,
        }}>
          <div
            style={{ cursor: 'pointer', fontSize: 18 }}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </div>
          <Space size="middle">
            <Switch
              checkedChildren={<BulbFilled />}
              unCheckedChildren={<BulbOutlined />}
              checked={isDark}
              onChange={toggleTheme}
            />
            <Dropdown menu={userMenu} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar style={{ backgroundColor: themeToken.colorPrimary }}>
                  {user?.username?.[0]?.toUpperCase() || 'U'}
                </Avatar>
                <Text>{user?.username || 'User'}</Text>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{ margin: 24, minHeight: 280 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
