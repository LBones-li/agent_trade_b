import { useState, useCallback, useRef, type DragEvent } from 'react'
import { Tag, Typography } from 'antd'
import type { WorkflowStep, WorkflowConnection, Skill } from '../../types/workflow'

const { Text } = Typography

interface WorkflowCanvasProps {
  steps: WorkflowStep[]
  connections: WorkflowConnection[]
  skills: Skill[]
  onStepsChange: (steps: WorkflowStep[]) => void
  onConnectionsChange: (connections: WorkflowConnection[]) => void
}

export default function WorkflowCanvas({ steps, connections, skills, onStepsChange, onConnectionsChange }: WorkflowCanvasProps) {
  const [selectedStep, setSelectedStep] = useState<string | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault()
    const skillName = e.dataTransfer.getData('text/plain')
    const skill = skills.find((s) => s.name === skillName)
    if (!skill || !canvasRef.current) return

    const rect = canvasRef.current.getBoundingClientRect()
    const newStep: WorkflowStep = {
      id: `step-${Date.now()}`,
      name: skill.displayName || skill.name,
      skillName: skill.name,
      skillDisplayName: skill.displayName,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      config: {},
      retryOnFailure: false,
      maxRetries: 3,
      timeout: 300,
      condition: 'always',
      onFailureAction: 'stop',
    }
    onStepsChange([...steps, newStep])
  }, [steps, skills, onStepsChange])

  const handleStepDrag = useCallback((stepId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedStep(stepId)
    const step = steps.find((s) => s.id === stepId)
    if (!step) return

    const startX = e.clientX - step.x
    const startY = e.clientY - step.y

    const handleMove = (moveE: MouseEvent) => {
      onStepsChange(steps.map((s) =>
        s.id === stepId ? { ...s, x: moveE.clientX - startX, y: moveE.clientY - startY } : s
      ))
    }

    const handleUp = () => {
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseup', handleUp)
    }

    document.addEventListener('mousemove', handleMove)
    document.addEventListener('mouseup', handleUp)
  }, [steps, onStepsChange])

  const handleDelete = useCallback((e: React.KeyboardEvent) => {
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedStep) {
      onStepsChange(steps.filter((s) => s.id !== selectedStep))
      onConnectionsChange(connections.filter((c) => c.from !== selectedStep && c.to !== selectedStep))
      setSelectedStep(null)
    }
  }, [selectedStep, steps, connections, onStepsChange, onConnectionsChange])

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      {/* Skill palette */}
      <div style={{ width: 200, borderRight: '1px solid #f0f0f0', overflow: 'auto', padding: 8 }}>
        <Text strong style={{ display: 'block', marginBottom: 8 }}>Skills</Text>
        {skills.map((skill) => (
          <div
            key={skill.name}
            draggable
            onDragStart={(e) => e.dataTransfer.setData('text/plain', skill.name)}
            style={{
              padding: '6px 8px',
              marginBottom: 4,
              background: '#fafafa',
              border: '1px solid #f0f0f0',
              borderRadius: 4,
              cursor: 'grab',
              fontSize: 13,
            }}
          >
            {skill.displayName || skill.name}
            {skill.category && <Tag style={{ marginLeft: 4, fontSize: 11 }}>{skill.category}</Tag>}
          </div>
        ))}
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        style={{ flex: 1, position: 'relative', overflow: 'hidden', background: '#fafafa' }}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onKeyDown={handleDelete}
        tabIndex={0}
        onClick={() => setSelectedStep(null)}
      >
        {/* SVG connections */}
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#999" />
            </marker>
          </defs>
          {connections.map((conn) => {
            const from = steps.find((s) => s.id === conn.from)
            const to = steps.find((s) => s.id === conn.to)
            if (!from || !to) return null
            return (
              <line
                key={conn.id}
                x1={from.x + 60} y1={from.y + 20}
                x2={to.x + 60} y2={to.y + 20}
                stroke="#999" strokeWidth={2} markerEnd="url(#arrowhead)"
              />
            )
          })}
        </svg>

        {/* Steps */}
        {steps.map((step) => (
          <div
            key={step.id}
            style={{
              position: 'absolute',
              left: step.x,
              top: step.y,
              padding: '8px 16px',
              background: selectedStep === step.id ? '#e6f4ff' : '#fff',
              border: `2px solid ${selectedStep === step.id ? '#1677ff' : '#d9d9d9'}`,
              borderRadius: 8,
              cursor: 'move',
              userSelect: 'none',
              minWidth: 120,
              textAlign: 'center',
              boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
            }}
            onMouseDown={(e) => handleStepDrag(step.id, e)}
            onClick={(e) => { e.stopPropagation(); setSelectedStep(step.id) }}
          >
            <Text strong style={{ fontSize: 13 }}>{step.name}</Text>
            <div style={{ fontSize: 11, color: '#999' }}>{step.skillName}</div>
          </div>
        ))}

        {steps.length === 0 && (
          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#999' }}>
            Drag skills from the left panel to create workflow steps
          </div>
        )}
      </div>
    </div>
  )
}
