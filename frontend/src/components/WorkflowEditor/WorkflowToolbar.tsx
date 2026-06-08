import { Button, Space, Tooltip } from 'antd'
import { SaveOutlined, PlayCircleOutlined, ExportOutlined, UndoOutlined, RedoOutlined, ZoomInOutlined, ZoomOutOutlined, CompressOutlined } from '@ant-design/icons'

interface WorkflowToolbarProps {
  onSave: () => void
  saving?: boolean
}

export default function WorkflowToolbar({ onSave, saving }: WorkflowToolbarProps) {
  return (
    <div style={{
      padding: '8px 16px',
      background: '#fafafa',
      borderRadius: 8,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    }}>
      <Space>
        <Tooltip title="撤销"><Button icon={<UndoOutlined />} size="small" /></Tooltip>
        <Tooltip title="重做"><Button icon={<RedoOutlined />} size="small" /></Tooltip>
        <Button type="primary" icon={<SaveOutlined />} size="small" onClick={onSave} loading={saving}>保存</Button>
        <Button icon={<PlayCircleOutlined />} size="small">执行</Button>
        <Button icon={<ExportOutlined />} size="small">导出</Button>
      </Space>
      <Space>
        <Tooltip title="放大"><Button icon={<ZoomInOutlined />} size="small" /></Tooltip>
        <Tooltip title="缩小"><Button icon={<ZoomOutOutlined />} size="small" /></Tooltip>
        <Tooltip title="适应视图"><Button icon={<CompressOutlined />} size="small" /></Tooltip>
      </Space>
    </div>
  )
}
