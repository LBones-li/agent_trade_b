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
    message.success('工作流已创建')
    setCreateOpen(false)
    form.resetFields()
  }

  const handleDelete = async (id: string) => {
    await deleteWorkflow(id)
    message.success('工作流已删除')
  }

  const handleExecute = async (id: string) => {
    await executeWorkflow(id)
    message.success('工作流已开始执行')
  }

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
    {
      title: '状态', dataIndex: 'status', key: 'status',
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    { title: '版本', dataIndex: 'version', key: 'version' },
    {
      title: '操作', key: 'actions',
      render: (_: unknown, record: Workflow) => (
        <Space>
          <Button type="link" size="small" onClick={() => navigate(`/workflows/${record.id}`)}>编辑</Button>
          <Popconfirm title="确认执行此工作流？" onConfirm={() => handleExecute(record.id)}>
            <Button type="link" size="small">执行</Button>
          </Popconfirm>
          <Popconfirm title="确认删除此工作流？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" size="small" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Title level={4} style={{ margin: 0 }}>工作流</Title>
        <Button type="primary" onClick={() => setCreateOpen(true)}>创建工作流</Button>
      </Space>
      <Table columns={columns} dataSource={workflows} rowKey="id" loading={loading} />
      <Modal title="创建工作流" open={createOpen} onCancel={() => setCreateOpen(false)} onOk={() => form.submit()}>
        <Form form={form} layout="vertical" onFinish={handleCreate}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
