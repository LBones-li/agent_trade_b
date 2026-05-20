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
        <Tooltip title="Undo"><Button icon={<UndoOutlined />} size="small" /></Tooltip>
        <Tooltip title="Redo"><Button icon={<RedoOutlined />} size="small" /></Tooltip>
        <Button type="primary" icon={<SaveOutlined />} size="small" onClick={onSave} loading={saving}>Save</Button>
        <Button icon={<PlayCircleOutlined />} size="small">Execute</Button>
        <Button icon={<ExportOutlined />} size="small">Export</Button>
      </Space>
      <Space>
        <Tooltip title="Zoom In"><Button icon={<ZoomInOutlined />} size="small" /></Tooltip>
        <Tooltip title="Zoom Out"><Button icon={<ZoomOutOutlined />} size="small" /></Tooltip>
        <Tooltip title="Fit View"><Button icon={<CompressOutlined />} size="small" /></Tooltip>
      </Space>
    </div>
  )
}
