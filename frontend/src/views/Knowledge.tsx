import { useState } from 'react'
import {
  Typography, Tabs, Input, Select, Button, Space, Card, Tag, message,
  Modal, Upload, Row, Col, Spin, Empty, Tooltip,
} from 'antd'
import {
  PlusOutlined, SearchOutlined, DeleteOutlined,
  DatabaseOutlined, ExclamationCircleOutlined,
  ImportOutlined,
} from '@ant-design/icons'
import { skillApi } from '../api/skill'

const { Title, Text, Paragraph } = Typography
const { TextArea } = Input

const COLLECTIONS_KEY = 'knowledge_collections'

function getStoredCollections(): string[] {
  try {
    return JSON.parse(localStorage.getItem(COLLECTIONS_KEY) || '["default"]')
  } catch {
    return ['default']
  }
}

function saveCollection(name: string) {
  const list = getStoredCollections()
  if (!list.includes(name)) {
    list.unshift(name)
    localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(list))
  }
}

// Tab 1: Add Document
function AddDocument() {
  const [collection, setCollection] = useState('default')
  const [customCollection, setCustomCollection] = useState('')
  const [source, setSource] = useState('')
  const [text, setText] = useState('')
  const [adding, setAdding] = useState(false)
  const [collections, setCollections] = useState(getStoredCollections)
  const effectiveCollection = customCollection || collection

  const handleAdd = async () => {
    if (!text.trim()) {
      message.warning('请输入文档内容')
      return
    }
    setAdding(true)
    try {
      const metadata: Record<string, string> = {}
      if (source) metadata.source = source

      const res = await skillApi.execute('rag_skill', {
        input_data: {
          action: 'add',
          text: text.trim(),
          collection_name: effectiveCollection,
          metadata,
        },
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const count = (res?.output as any)?.count ?? 0
      message.success(`成功添加 ${count} 个文档片段到集合 "${effectiveCollection}"`)
      saveCollection(effectiveCollection)
      setCollections(getStoredCollections())
      setText('')
    } catch {
      message.error('添加失败，请检查后端服务')
    } finally {
      setAdding(false)
    }
  }

  const handleFileImport = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      if (content) {
        setText(content)
        message.success(`已导入文件: ${file.name}`)
      }
    }
    reader.readAsText(file)
    return false // prevent antd Upload default behavior
  }

  const wordCount = text.trim() ? text.trim().length : 0

  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <Row gutter={16}>
          <Col span={12}>
            <Text strong>集合名称</Text>
            <Space.Compact style={{ width: '100%', marginTop: 8 }}>
              <Select
                value={customCollection ? undefined : collection}
                onChange={(v) => { setCollection(v); setCustomCollection('') }}
                style={{ width: '60%' }}
                placeholder="选择已有集合"
                options={collections.map(c => ({ label: c, value: c }))}
              />
              <Input
                value={customCollection}
                onChange={(e) => setCustomCollection(e.target.value)}
                placeholder="或输入新集合名"
                style={{ width: '40%' }}
              />
            </Space.Compact>
          </Col>
          <Col span={12}>
            <Text strong>来源标签</Text>
            <Select
              value={source || undefined}
              onChange={(v) => setSource(v || '')}
              allowClear
              placeholder="选择或输入来源"
              style={{ width: '100%', marginTop: 8 }}
              options={[
                { label: '产品手册', value: '产品手册' },
                { label: 'FAQ', value: 'FAQ' },
                { label: '价格表', value: '价格表' },
                { label: '公司简介', value: '公司简介' },
              ]}
            />
          </Col>
        </Row>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text strong>文档内容</Text>
            <Upload beforeUpload={handleFileImport} showUploadList={false} accept=".txt,.md,.csv,.json">
              <Button icon={<ImportOutlined />} size="small">从文件导入</Button>
            </Upload>
          </div>
          <TextArea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="在此粘贴或输入文档内容...&#10;支持 .txt / .md / .csv / .json 文件导入"
            rows={12}
            style={{ fontFamily: 'monospace' }}
          />
          <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between' }}>
            <Text type="secondary">字数: {wordCount.toLocaleString()}</Text>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAdd}
              loading={adding}
              disabled={!text.trim()}
            >
              添加到知识库
            </Button>
          </div>
        </div>
      </Space>
    </Card>
  )
}

// Tab 2: Knowledge Search
interface SearchResult {
  content: string
  metadata: Record<string, unknown>
  score: number
}

function KnowledgeSearch() {
  const [collection, setCollection] = useState('default')
  const [topK, setTopK] = useState(3)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [searched, setSearched] = useState(false)
  const [collections, setCollections] = useState(getStoredCollections)

  const handleSearch = async () => {
    if (!query.trim()) {
      message.warning('请输入检索问题')
      return
    }
    setSearching(true)
    setSearched(true)
    try {
      const res = await skillApi.execute('rag_skill', {
        input_data: {
          action: 'query',
          text: query.trim(),
          collection_name: collection,
          top_k: topK,
        },
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setResults(((res?.output as any)?.documents) || [])
      saveCollection(collection)
      setCollections(getStoredCollections())
    } catch {
      message.error('检索失败，请检查后端服务')
      setResults([])
    } finally {
      setSearching(false)
    }
  }

  const scoreColor = (score: number) => {
    if (score >= 0.8) return '#52c41a'
    if (score >= 0.6) return '#faad14'
    return '#ff4d4f'
  }

  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <Row gutter={16} align="bottom">
          <Col span={8}>
            <Text strong>集合</Text>
            <Select
              value={collection}
              onChange={setCollection}
              style={{ width: '100%', marginTop: 8 }}
              options={collections.map(c => ({ label: c, value: c }))}
            />
          </Col>
          <Col span={4}>
            <Text strong>返回数量</Text>
            <Select
              value={topK}
              onChange={setTopK}
              style={{ width: '100%', marginTop: 8 }}
              options={[1, 2, 3, 5, 10].map(n => ({ label: n, value: n }))}
            />
          </Col>
          <Col span={12}>
            <Text strong>检索问题</Text>
            <Input.Search
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入问题，测试知识库检索效果..."
              enterButton={<><SearchOutlined /> 检索</>}
              onSearch={handleSearch}
              loading={searching}
              style={{ marginTop: 8 }}
            />
          </Col>
        </Row>

        <div>
          <Text strong>检索结果</Text>
          <Spin spinning={searching}>
            {!searched ? (
              <Empty description="输入问题开始检索" style={{ marginTop: 32 }} />
            ) : results.length === 0 ? (
              <Empty description="未找到相关文档" style={{ marginTop: 32 }} />
            ) : (
              <Space direction="vertical" style={{ width: '100%', marginTop: 12 }} size="middle">
                {results.map((doc, idx) => (
                  <Card key={idx} size="small" style={{ borderLeft: `3px solid ${scoreColor(doc.score)}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Space>
                        <Tag color="blue">#{idx + 1}</Tag>
                        <Tooltip title="相似度越接近 1.0 越相关">
                          <Tag color={scoreColor(doc.score)}>
                            相似度: {doc.score.toFixed(2)}
                          </Tag>
                        </Tooltip>
                      </Space>
                      {doc.metadata?.source ? (
                        <Tag>{String(doc.metadata.source)}</Tag>
                      ) : null}
                    </div>
                    <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                      {doc.content}
                    </Paragraph>
                  </Card>
                ))}
              </Space>
            )}
          </Spin>
        </div>
      </Space>
    </Card>
  )
}

// Tab 3: Collection Management
function CollectionManager() {
  const [collection, setCollection] = useState('default')
  const [clearing, setClearing] = useState(false)
  const [collections, setCollections] = useState(getStoredCollections)

  const handleClear = () => {
    Modal.confirm({
      title: '确认清空集合',
      icon: <ExclamationCircleOutlined />,
      content: (
        <span>
          确定要清空集合 <Text strong>"{collection}"</Text> 吗？
          <br />
          此操作不可恢复，将删除集合中所有文档和向量。
        </span>
      ),
      okText: '确认清空',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        setClearing(true)
        try {
          await skillApi.execute('rag_skill', {
            input_data: {
              action: 'clear',
              collection_name: collection,
            },
          })
          message.success(`集合 "${collection}" 已清空`)
        } catch {
          message.error('清空失败，请检查后端服务')
        } finally {
          setClearing(false)
        }
      },
    })
  }

  const handleRemoveHistory = (name: string) => {
    const updated = collections.filter(c => c !== name)
    localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(updated))
    setCollections(updated)
    if (collection === name) {
      setCollection(updated[0] || 'default')
    }
  }

  return (
    <Card>
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        <div>
          <Text strong>集合操作</Text>
          <Space.Compact style={{ width: '100%', marginTop: 8 }}>
            <Select
              value={collection}
              onChange={setCollection}
              style={{ width: '60%' }}
              options={collections.map(c => ({ label: c, value: c }))}
            />
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={handleClear}
              loading={clearing}
              style={{ width: '40%' }}
            >
              清空此集合
            </Button>
          </Space.Compact>
          <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
            清空操作不可恢复，将删除集合中所有文档和向量数据
          </Text>
        </div>

        <div>
          <Text strong>历史使用过的集合</Text>
          {collections.length === 0 ? (
            <Empty description="暂无历史集合" style={{ marginTop: 16 }} />
          ) : (
            <div style={{ marginTop: 12 }}>
              {collections.map((name) => (
                <Tag
                  key={name}
                  closable={name !== 'default'}
                  onClose={() => handleRemoveHistory(name)}
                  icon={<DatabaseOutlined />}
                  style={{ marginBottom: 8, fontSize: 14, padding: '4px 12px' }}
                  color={name === collection ? 'blue' : undefined}
                >
                  {name}
                </Tag>
              ))}
            </div>
          )}
        </div>
      </Space>
    </Card>
  )
}

// Main Page
export default function Knowledge() {
  const tabItems = [
    {
      key: 'add',
      label: <span><PlusOutlined /> 添加文档</span>,
      children: <AddDocument />,
    },
    {
      key: 'search',
      label: <span><SearchOutlined /> 知识检索</span>,
      children: <KnowledgeSearch />,
    },
    {
      key: 'manage',
      label: <span><DatabaseOutlined /> 集合管理</span>,
      children: <CollectionManager />,
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          <DatabaseOutlined /> AI 知识库管理
        </Title>
      </Space>
      <Tabs defaultActiveKey="add" items={tabItems} />
    </div>
  )
}
