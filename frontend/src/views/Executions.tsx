import { useState, useEffect, useCallback } from 'react'
import {
  Typography, Table, Tag, Button, Space, Select, message, Modal, Descriptions,
} from 'antd'
import {
  PauseCircleOutlined, PlayCircleOutlined, StopOutlined, ReloadOutlined,
  EyeOutlined,
} from '@ant-design/icons'
import { workflowApi } from '../api/workflow'
import type { WorkflowExecution } from '../types/workflow'
import type { ColumnsType } from 'antd/es/table'

const { Title } = Typography

interface Execution {
  id: string
  workflow_id: string
  status: string
  input_data: Record<string, unknown>
  output_data: Record<string, unknown>
  error_message: string
  started_at: string
  completed_at: string
  created_at: string
}

const statusColors: Record<string, string> = {
  pending: 'default',
  running: 'processing',
  paused: 'warning',
  completed: 'success',
  failed: 'error',
  cancelled: 'default',
}

export default function Executions() {
  const [executions, setExecutions] = useState<Execution[]>([])
  const [loading, setLoading] = useState(false)
  const [filterStatus, setFilterStatus] = useState<string>('')
  const [detailOpen, setDetailOpen] = useState(false)
  const [currentExec, setCurrentExec] = useState<Execution | null>(null)

  const fetchExecutions = useCallback(async () => {
    setLoading(true)
    try {
      const res = await workflowApi.listExecutions({ status: filterStatus || undefined })
      const raw = Array.isArray(res) ? res : res.items || []
      const mapped: Execution[] = raw.map((e: WorkflowExecution) => ({
        id: e.id,
        workflow_id: e.workflowName,
        status: e.status,
        input_data: {},
        output_data: {},
        error_message: e.errorMsg || '',
        started_at: e.startedAt,
        completed_at: e.finishedAt || '',
        created_at: e.startedAt,
      }))
      setExecutions(mapped)
    } catch {
      message.error('获取执行记录失败')
    } finally {
      setLoading(false)
    }
  }, [filterStatus])

  useEffect(() => { fetchExecutions() }, [fetchExecutions])

  const handlePause = async (id: string) => {
    try {
      await workflowApi.pauseExecution(id)
      message.success('执行已暂停')
      fetchExecutions()
    } catch {
      message.error('暂停失败')
    }
  }

  const handleResume = async (id: string) => {
    try {
      await workflowApi.resumeExecution(id)
      message.success('执行已恢复')
      fetchExecutions()
    } catch {
      message.error('恢复失败')
    }
  }

  const handleCancel = async (id: string) => {
    Modal.confirm({
      title: '确认取消执行',
      content: '取消后不可恢复，确定要取消此执行吗？',
      okText: '确认取消',
      okType: 'danger',
      cancelText: '返回',
      onOk: async () => {
        try {
          await workflowApi.cancelExecution(id)
          message.success('执行已取消')
          fetchExecutions()
        } catch {
          message.error('取消失败')
        }
      },
    })
  }

  const openDetail = (record: Execution) => {
    setCurrentExec(record)
    setDetailOpen(true)
  }

  const columns: ColumnsType<Execution> = [
    {
      title: '执行ID',
      dataIndex: 'id',
      key: 'id',
      width: 200,
      ellipsis: true,
    },
    {
      title: '工作流ID',
      dataIndex: 'workflow_id',
      key: 'workflow_id',
      width: 200,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (v: string) => <Tag color={statusColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: '开始时间',
      dataIndex: 'started_at',
      key: 'started_at',
      width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '完成时间',
      dataIndex: 'completed_at',
      key: 'completed_at',
      width: 170,
      render: (v: string) => v ? new Date(v).toLocaleString('zh-CN') : '-',
    },
    {
      title: '错误信息',
      dataIndex: 'error_message',
      key: 'error_message',
      ellipsis: true,
      render: (v: string) => v || '-',
    },
    {
      title: '操作',
      key: 'actions',
      width: 220,
      render: (_, record) => (
        <Space size="small">
          <Button size="small" icon={<EyeOutlined />} onClick={() => openDetail(record)}>
            详情
          </Button>
          {record.status === 'running' && (
            <Button size="small" icon={<PauseCircleOutlined />} onClick={() => handlePause(record.id)}>
              暂停
            </Button>
          )}
          {record.status === 'paused' && (
            <Button size="small" type="primary" icon={<PlayCircleOutlined />} onClick={() => handleResume(record.id)}>
              恢复
            </Button>
          )}
          {(record.status === 'running' || record.status === 'paused') && (
            <Button size="small" danger icon={<StopOutlined />} onClick={() => handleCancel(record.id)}>
              取消
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          <PlayCircleOutlined /> 工作流执行监控
        </Title>
        <Space>
          <Select
            allowClear
            placeholder="筛选状态"
            value={filterStatus || undefined}
            onChange={(v) => setFilterStatus(v || '')}
            style={{ width: 150 }}
            options={Object.keys(statusColors).map((s) => ({ label: s, value: s }))}
          />
          <Button icon={<ReloadOutlined />} onClick={fetchExecutions}>刷新</Button>
        </Space>
      </div>

      <Table
        columns={columns}
        dataSource={executions}
        rowKey="id"
        loading={loading}
        pagination={{
          showSizeChanger: true,
          showTotal: (t) => `共 ${t} 条`,
        }}
        locale={{ emptyText: '暂无执行记录，请先执行工作流' }}
      />

      {/* Detail Modal */}
      <Modal
        title="执行详情"
        open={detailOpen}
        onCancel={() => { setDetailOpen(false); setCurrentExec(null) }}
        footer={null}
        width={700}
      >
        {currentExec && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="执行ID">{currentExec.id}</Descriptions.Item>
            <Descriptions.Item label="工作流ID">{currentExec.workflow_id}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusColors[currentExec.status] || 'default'}>{currentExec.status}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="开始时间">
              {currentExec.started_at ? new Date(currentExec.started_at).toLocaleString('zh-CN') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="完成时间">
              {currentExec.completed_at ? new Date(currentExec.completed_at).toLocaleString('zh-CN') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="输入数据">
              <pre style={{ fontSize: 11, margin: 0, maxHeight: 150, overflow: 'auto' }}>
                {JSON.stringify(currentExec.input_data, null, 2)}
              </pre>
            </Descriptions.Item>
            <Descriptions.Item label="输出数据">
              <pre style={{ fontSize: 11, margin: 0, maxHeight: 150, overflow: 'auto' }}>
                {JSON.stringify(currentExec.output_data, null, 2)}
              </pre>
            </Descriptions.Item>
            {currentExec.error_message && (
              <Descriptions.Item label="错误信息">
                <Tag color="red">{currentExec.error_message}</Tag>
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
