import { useState, useEffect, useCallback } from 'react'
import {
  Typography, Card, Row, Col, Tag, Switch, Space, Modal,
  Input, message, Spin, Empty, Descriptions, Tooltip,
} from 'antd'
import {
  SettingOutlined, PlayCircleOutlined, InfoCircleOutlined,
} from '@ant-design/icons'
import { skillApi } from '../api/skill'

const { Title, Text, Paragraph } = Typography
const { TextArea } = Input

interface SkillInfo {
  name: string
  display_name: string
  description: string
  category: string
  version: string
  config_schema: Record<string, unknown>
  input_schema: Record<string, unknown>
  output_schema: Record<string, unknown>
  timeout: number
  retry_count: number
  enabled: boolean
}

const categoryColors: Record<string, string> = {
  data: 'blue',
  communication: 'green',
  ai: 'purple',
  automation: 'orange',
  monitoring: 'cyan',
}

export default function Skills() {
  const [skills, setSkills] = useState<SkillInfo[]>([])
  const [loading, setLoading] = useState(false)
  const [configOpen, setConfigOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [currentSkill, setCurrentSkill] = useState<SkillInfo | null>(null)
  const [config, setConfig] = useState('')
  const [saving, setSaving] = useState(false)
  const [filterCategory, setFilterCategory] = useState<string>('')
  const [categories, setCategories] = useState<string[]>([])

  const fetchSkills = useCallback(async () => {
    setLoading(true)
    try {
      const data = await skillApi.list(filterCategory || undefined)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setSkills((data.skills || []) as any)
      setCategories(data.categories || [])
    } catch {
      message.error('获取技能列表失败')
    } finally {
      setLoading(false)
    }
  }, [filterCategory])

  useEffect(() => { fetchSkills() }, [fetchSkills])

  const handleToggle = async (skill: SkillInfo, enabled: boolean) => {
    try {
      if (enabled) {
        await skillApi.enable(skill.name)
      } else {
        await skillApi.disable(skill.name)
      }
      setSkills((prev) =>
        prev.map((s) => s.name === skill.name ? { ...s, enabled } : s)
      )
      message.success(`技能 "${skill.display_name}" 已${enabled ? '启用' : '禁用'}`)
    } catch {
      message.error('操作失败')
    }
  }

  const openConfig = async (skill: SkillInfo) => {
    setCurrentSkill(skill)
    try {
      const res = await skillApi.getConfig(skill.name)
      setConfig(JSON.stringify(res.config || {}, null, 2))
      setConfigOpen(true)
    } catch {
      message.error('获取配置失败')
    }
  }

  const handleSaveConfig = async () => {
    if (!currentSkill) return
    setSaving(true)
    try {
      const parsed = JSON.parse(config)
      await skillApi.updateConfig(currentSkill.name, parsed)
      message.success('配置已保存')
      setConfigOpen(false)
    } catch {
      message.error('保存失败，请检查 JSON 格式')
    } finally {
      setSaving(false)
    }
  }

  const openDetail = (skill: SkillInfo) => {
    setCurrentSkill(skill)
    setDetailOpen(true)
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          <SettingOutlined /> Skill 配置管理
        </Title>
        <Space>
          {categories.length > 0 && (
            <Space>
              <Tag
                color={!filterCategory ? 'blue' : undefined}
                style={{ cursor: 'pointer' }}
                onClick={() => setFilterCategory('')}
              >
                全部
              </Tag>
              {categories.map((c) => (
                <Tag
                  key={c}
                  color={filterCategory === c ? 'blue' : undefined}
                  style={{ cursor: 'pointer' }}
                  onClick={() => setFilterCategory(c)}
                >
                  {c}
                </Tag>
              ))}
            </Space>
          )}
        </Space>
      </div>

      <Spin spinning={loading}>
        {skills.length === 0 && !loading ? (
          <Empty description="暂无技能" />
        ) : (
          <Row gutter={[16, 16]}>
            {skills.map((skill) => (
              <Col key={skill.name} xs={24} sm={12} lg={8} xl={6}>
                <Card
                  hoverable
                  style={{ height: '100%' }}
                  actions={[
                    <Tooltip title="查看详情" key="detail">
                      <InfoCircleOutlined onClick={() => openDetail(skill)} />
                    </Tooltip>,
                    <Tooltip title="编辑配置" key="config">
                      <SettingOutlined onClick={() => openConfig(skill)} />
                    </Tooltip>,
                    <Tooltip title="测试执行" key="execute">
                      <PlayCircleOutlined onClick={() => message.info('请在对应页面执行技能')} />
                    </Tooltip>,
                  ]}
                >
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text strong style={{ fontSize: 15 }}>{skill.display_name}</Text>
                      <Switch
                        checked={skill.enabled}
                        onChange={(checked) => handleToggle(skill, checked)}
                        size="small"
                      />
                    </div>
                    <Tag color={categoryColors[skill.category] || 'default'} style={{ marginTop: 4 }}>
                      {skill.category}
                    </Tag>
                    <Tag>v{skill.version}</Tag>
                  </div>
                  <Paragraph
                    type="secondary"
                    ellipsis={{ rows: 2 }}
                    style={{ margin: 0, fontSize: 12 }}
                  >
                    {skill.description || '暂无描述'}
                  </Paragraph>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Spin>

      {/* Config Modal */}
      <Modal
        title={`编辑配置 - ${currentSkill?.display_name}`}
        open={configOpen}
        onCancel={() => setConfigOpen(false)}
        onOk={handleSaveConfig}
        confirmLoading={saving}
        width={600}
      >
        <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
          以 JSON 格式编辑技能配置
        </Text>
        <TextArea
          value={config}
          onChange={(e) => setConfig(e.target.value)}
          rows={12}
          style={{ fontFamily: 'monospace' }}
        />
      </Modal>

      {/* Detail Modal */}
      <Modal
        title={`技能详情 - ${currentSkill?.display_name}`}
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
        width={700}
      >
        {currentSkill && (
          <Descriptions bordered column={1} size="small">
            <Descriptions.Item label="名称">{currentSkill.name}</Descriptions.Item>
            <Descriptions.Item label="显示名称">{currentSkill.display_name}</Descriptions.Item>
            <Descriptions.Item label="分类">
              <Tag color={categoryColors[currentSkill.category] || 'default'}>{currentSkill.category}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="版本">v{currentSkill.version}</Descriptions.Item>
            <Descriptions.Item label="描述">{currentSkill.description || '暂无'}</Descriptions.Item>
            <Descriptions.Item label="超时时间">{currentSkill.timeout}s</Descriptions.Item>
            <Descriptions.Item label="重试次数">{currentSkill.retry_count}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={currentSkill.enabled ? 'green' : 'red'}>
                {currentSkill.enabled ? '已启用' : '已禁用'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="输入 Schema">
              <pre style={{ fontSize: 11, margin: 0, maxHeight: 150, overflow: 'auto' }}>
                {JSON.stringify(currentSkill.input_schema, null, 2)}
              </pre>
            </Descriptions.Item>
            <Descriptions.Item label="输出 Schema">
              <pre style={{ fontSize: 11, margin: 0, maxHeight: 150, overflow: 'auto' }}>
                {JSON.stringify(currentSkill.output_schema, null, 2)}
              </pre>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}
