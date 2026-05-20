import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table, Tag, Button, Modal, Form, Input, Space, Typography, message, Popconfirm } from 'antd'
import { useWorkflowStore } from '../stores/workflow'
import type { Workflow } from '../types/workflow'

const { Title } = Typography

const statusColors: Record<string, string> = {
  draft: 'default', active: 'green', archived: 'red',
}

export default function Workflows() {
  const navigate = useNavigate()
  const { workflows, loading, fetchWorkflows, createWorkflow, deleteWorkflow, executeWorkflow } = useWorkflowStore()
  const [createOpen, setCreateOpen] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => { fetchWorkflows() }, [fetchWorkflows])

  const handleCreate = async (values: { name: string; description: string }) => {
    await createWorkflow(values)
    message.success('Workflow created')
    setCreateOpen(false)
    form.resetFields()
  }

  const handleDelete = async (id: string) => {
    await deleteWorkflow(id)
    message.success('Workflow deleted')
  }

  const handleExecute = async (id: string) => {
    await executeWorkflow(id)
    message.success('Workflow execution started')
  }

  const columns = [
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Description', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: 'Status', dataIndex: 'status', key: 'status',
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    { title: 'Version', dataIndex: 'version', key: 'version' },
    {
      title: 'Actions', key: 'actions',
      render: (_: unknown, record: Workflow) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/workflows/${record.id}`)}>Edit</Button>
          <Popconfirm title="Execute this workflow?" onConfirm={() => handleExecute(record.id)}>
            <Button type="link" size="small">Execute</Button>
          </Popconfirm>
          <Popconfirm title="Delete this workflow?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Title level={4} style={{ margin: 0 }}>Workflows</Title>
        <Button type="primary" onClick={() => setCreateOpen(true)}>Create Workflow</Button>
      </Space>
      <Table columns={columns} dataSource={workflows} rowKey="id" loading={loading} />
      <Modal title="Create Workflow" open={createOpen} onCancel={() => setCreateOpen(false)} onOk={() => form.submit()}>
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
