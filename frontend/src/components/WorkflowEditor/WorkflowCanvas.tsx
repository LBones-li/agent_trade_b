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
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null)
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const stepsRef = useRef(steps)
  stepsRef.current = steps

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
    if (connectingFrom) return // Don't drag while connecting
    e.stopPropagation()
    setSelectedStep(stepId)
    const step = steps.find((s) => s.id === stepId)
    if (!step) return

    const startX = e.clientX - step.x
    const startY = e.clientY - step.y

    const handleMove = (moveE: MouseEvent) => {
      onStepsChange(stepsRef.current.map((s) =>
        s.id === stepId ? { ...s, x: moveE.clientX - startX, y: moveE.clientY - startY } : s
      ))
    }

    const handleUp = () => {
      document.removeEventListener('mousemove', handleMove)
      document.removeEventListener('mouseup', handleUp)
    }

    document.addEventListener('mousemove', handleMove)
    document.addEventListener('mouseup', handleUp)
  }, [steps, onStepsChange, connectingFrom])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setConnectingFrom(null)
      setMousePos(null)
      return
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedStep) {
      onStepsChange(steps.filter((s) => s.id !== selectedStep))
      onConnectionsChange(connections.filter((c) => c.from !== selectedStep && c.to !== selectedStep))
      setSelectedStep(null)
    }
  }, [selectedStep, steps, connections, onStepsChange, onConnectionsChange])

  // Connection drawing
  const handleStepMouseDown = useCallback((stepId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (e.shiftKey) {
      // Shift+Click to start connection
      setConnectingFrom(stepId)
      setSelectedStep(null)
    } else {
      handleStepDrag(stepId, e)
    }
  }, [handleStepDrag])

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (connectingFrom && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
    }
  }, [connectingFrom])

  const handleStepMouseUp = useCallback((stepId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (connectingFrom && connectingFrom !== stepId) {
      // Check if connection already exists
      const exists = connections.some(c => c.from === connectingFrom && c.to === stepId)
      if (!exists) {
        const fromStep = steps.find(s => s.id === connectingFrom)
        const toStep = steps.find(s => s.id === stepId)
        if (fromStep && toStep) {
          const fc = getStepCenter(fromStep)
          const tc = getStepCenter(toStep)
          const newConn: WorkflowConnection = {
            id: `conn-${Date.now()}`,
            from: connectingFrom,
            to: stepId,
            x1: fc.x,
            y1: fc.y,
            x2: tc.x,
            y2: tc.y,
          }
          onConnectionsChange([...connections, newConn])
        }
      }
    }
    setConnectingFrom(null)
    setMousePos(null)
  }, [connectingFrom, connections, onConnectionsChange])

  const handleCanvasMouseUp = useCallback(() => {
    setConnectingFrom(null)
    setMousePos(null)
  }, [])

  const getStepCenter = (step: WorkflowStep) => ({
    x: step.x + 60,
    y: step.y + 20,
  })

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
        onKeyDown={handleKeyDown}
        tabIndex={0}
        onClick={() => { if (!connectingFrom) setSelectedStep(null) }}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
      >
        {/* SVG connections */}
        <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#999" />
            </marker>
            <marker id="arrowhead-active" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#1677ff" />
            </marker>
          </defs>
          {connections.map((conn) => {
            const from = steps.find((s) => s.id === conn.from)
            const to = steps.find((s) => s.id === conn.to)
            if (!from || !to) return null
            const fc = getStepCenter(from)
            const tc = getStepCenter(to)
            return (
              <line
                key={conn.id}
                x1={fc.x} y1={fc.y}
                x2={tc.x} y2={tc.y}
                stroke="#999" strokeWidth={2} markerEnd="url(#arrowhead)"
              />
            )
          })}
          {/* Active connection line */}
          {connectingFrom && mousePos && (() => {
            const from = steps.find(s => s.id === connectingFrom)
            if (!from) return null
            const fc = getStepCenter(from)
            return (
              <line
                x1={fc.x} y1={fc.y}
                x2={mousePos.x} y2={mousePos.y}
                stroke="#1677ff" strokeWidth={2} strokeDasharray="6 3" markerEnd="url(#arrowhead-active)"
              />
            )
          })()}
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
              background: selectedStep === step.id ? '#e6f4ff' : connectingFrom === step.id ? '#fff7e6' : '#fff',
              border: `2px solid ${selectedStep === step.id ? '#1677ff' : connectingFrom === step.id ? '#faad14' : '#d9d9d9'}`,
              borderRadius: 8,
              cursor: connectingFrom ? 'crosshair' : 'move',
              userSelect: 'none',
              minWidth: 120,
              textAlign: 'center',
              boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
            }}
            onMouseDown={(e) => handleStepMouseDown(step.id, e)}
            onMouseUp={(e) => handleStepMouseUp(step.id, e)}
            onClick={(e) => { e.stopPropagation(); if (!connectingFrom) setSelectedStep(step.id) }}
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

        {connectingFrom && (
          <div style={{
            position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)',
            background: '#fff7e6', border: '1px solid #faad14', borderRadius: 4, padding: '4px 12px', fontSize: 12,
          }}>
            Click another step to connect (Esc to cancel)
          </div>
        )}
      </div>
    </div>
  )
}
