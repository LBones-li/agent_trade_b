import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Spin } from 'antd'
import { useAuthStore } from './stores/auth'
import { useThemeStore } from './stores/theme'
import MainLayout from './layouts/MainLayout'
import Login from './views/Login'
import Dashboard from './views/Dashboard'
import Workflows from './views/Workflows'
import WorkflowEditor from './views/WorkflowEditor'
import Customers from './views/Customers'
import CustomerDetail from './views/CustomerDetail'
import Conversations from './views/Conversations'
import ConversationDetail from './views/ConversationDetail'
import Analytics from './views/Analytics'
import Settings from './views/Settings'
import Knowledge from './views/Knowledge'
import Outreach from './views/Outreach'
import Email from './views/Email'
import WhatsApp from './views/WhatsApp'
import Scraping from './views/Scraping'
import Skills from './views/Skills'
import Executions from './views/Executions'
import Admin from './views/Admin'
import Alerts from './views/Alerts'
import Spreadsheet from './views/Spreadsheet'
import DataTools from './views/DataTools'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token)
  const isLoading = useAuthStore((s) => s.isLoading)
  if (isLoading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><Spin size="large" /></div>
  if (!token) return <Navigate to="/login" replace />
  return <>{children}</>
}

function GuestOnly({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token)
  const isLoading = useAuthStore((s) => s.isLoading)
  if (isLoading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}><Spin size="large" /></div>
  if (token) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default function App() {
  const initialize = useThemeStore((s) => s.initialize)

  useEffect(() => {
    initialize()
  }, [initialize])

  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/" element={<RequireAuth><MainLayout /></RequireAuth>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="workflows" element={<Workflows />} />
        <Route path="workflows/:id" element={<WorkflowEditor />} />
        <Route path="customers" element={<Customers />} />
        <Route path="customers/:id" element={<CustomerDetail />} />
        <Route path="conversations" element={<Conversations />} />
        <Route path="conversations/:id" element={<ConversationDetail />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="knowledge" element={<Knowledge />} />
        <Route path="outreach" element={<Outreach />} />
        <Route path="email" element={<Email />} />
        <Route path="whatsapp" element={<WhatsApp />} />
        <Route path="scraping" element={<Scraping />} />
        <Route path="skills" element={<Skills />} />
        <Route path="executions" element={<Executions />} />
        <Route path="admin" element={<Admin />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="spreadsheet" element={<Spreadsheet />} />
        <Route path="data-tools" element={<DataTools />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}
