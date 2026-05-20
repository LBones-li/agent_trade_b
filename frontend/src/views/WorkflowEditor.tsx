import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card, Form, Input, InputNumber, Spin, message } from 'antd'
import { useWorkflowStore } from '../stores/workflow'
import { skillApi } from '../api'
import WorkflowToolbar from '../components/WorkflowEditor/WorkflowToolbar'
import WorkflowCanvas from '../components/WorkflowEditor/WorkflowCanvas'
import type { WorkflowStep, WorkflowConnection, Skill } from '../types/workflow'

export default function WorkflowEditor() {
  const { id } = useParams()
  const { currentWorkflow, fetchWorkflow, updateWorkflow, loading } = useWorkflowStore()
  const [steps, setSteps] = useState<WorkflowStep[]>([])
  const [connections, setConnections] = useState<WorkflowConnection[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    if (id) fetchWorkflow(id)
    skillApi.list().then((data) => setSkills(data.skills || [])).catch(() => {})
  }, [id, fetchWorkflow])

  useEffect(() => {
    if (currentWorkflow) {
      form.setFieldsValue({
        name: currentWorkflow.name,
        description: currentWorkflow.description,
        timeout: currentWorkflow.timeout,
        maxRetries: currentWorkflow.maxRetries,
      })
      try {
        const config = typeof currentWorkflow.configJson === 'string'
          ? JSON.parse(currentWorkflow.configJson)
          : currentWorkflow.configJson
        setSteps(config?.steps || [])
        setConnections(config?.connections || [])
      } catch {
        setSteps([])
        setConnections([])
      }
    }
  }, [currentWorkflow, form])

  const handleSave = async () => {
    if (!id) return
    setSaving(true)
    try {
      const values = form.getFieldsValue()
      await updateWorkflow(id, {
        ...values,
        configJson: JSON.stringify({ steps, connections }),
      })
      message.success('Saved')
    } catch {
      message.error('Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading && !currentWorkflow) {
    return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 112px)' }}>
      <WorkflowToolbar onSave={handleSave} saving={saving} />
      <div style={{ display: 'flex', flex: 1, gap: 16, marginTop: 16, overflow: 'hidden' }}>
        <div style={{ flex: 1, border: '1px solid #f0f0f0', borderRadius: 8, overflow: 'hidden' }}>
          <WorkflowCanvas
            steps={steps}
            connections={connections}
            skills={skills}
            onStepsChange={setSteps}
            onConnectionsChange={setConnections}
          />
        </div>
        <Card title="Workflow Properties" size="small" style={{ width: 350, overflow: 'auto' }}>
          <Form form={form} layout="vertical" size="small">
            <Form.Item name="name" label="Name"><Input /></Form.Item>
            <Form.Item name="description" label="Description"><Input.TextArea rows={2} /></Form.Item>
            <Form.Item name="timeout" label="Timeout (s)"><InputNumber style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="maxRetries" label="Max Retries"><InputNumber style={{ width: '100%' }} min={0} /></Form.Item>
          </Form>
        </Card>
      </div>
    </div>
  )
}
