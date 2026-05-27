import { useState } from 'react'
import {
  Typography, Card, Form, Select, Button, Space, Table, Tag,
  message, Row, Col, InputNumber, Alert, Spin, Tooltip,
} from 'antd'
import {
  SearchOutlined, ImportOutlined, CheckCircleOutlined, CloseCircleOutlined,
} from '@ant-design/icons'
import { scrapingApi } from '../api/scraping'
import { customerApi } from '../api/customer'
import type { ScrapedCustomer } from '../types/scraping'
import type { ColumnsType } from 'antd/es/table'

const { Title, Text } = Typography

function isSafeUrl(url: string | undefined): boolean {
  if (!url) return false
  try {
    const { protocol } = new URL(url)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

const platformColors: Record<string, string> = {
  tiktok: '#000',
  instagram: '#e1306c',
  youtube: '#ff0000',
  facebook: '#1877f2',
}

const platformOptions = [
  { label: 'TikTok', value: 'tiktok' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'Facebook', value: 'facebook' },
]

const accountTypeOptions = [
  { label: '创作者', value: 'creator' },
  { label: '品牌', value: 'brand' },
  { label: 'MCN', value: 'mcn' },
  { label: '零售商', value: 'retailer' },
]

export default function Scraping() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<ScrapedCustomer[]>([])
  const [summary, setSummary] = useState<{ total: number; duplicates: number; filtered: number } | null>(null)
  const [error, setError] = useState<string>('')
  const [importing, setImporting] = useState(false)
  const [selectedRows, setSelectedRows] = useState<ScrapedCustomer[]>([])

  const handleScrape = async (values: Record<string, unknown>) => {
    setLoading(true)
    setError('')
    setResults([])
    setSummary(null)
    try {
      const res = await scrapingApi.execute({
        keywords: values.keywords as string[],
        platforms: values.platforms as ('tiktok' | 'instagram' | 'youtube' | 'facebook')[],
        countries: (values.countries as string[] | undefined) || [],
        min_followers: (values.min_followers as number) || 10000,
        limit: (values.limit as number) || 100,
        account_types: values.account_types as ('creator' | 'brand' | 'mcn' | 'retailer')[] | undefined,
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const output = (res?.output || res) as any
      const customers = output?.customers || []
      setResults(customers)
      setSummary({
        total: output?.total || customers.length,
        duplicates: output?.duplicates_removed || 0,
        filtered: output?.filtered || 0,
      })
      if (customers.length === 0) {
        message.info('未找到符合条件的客户')
      }
    } catch {
      setError('抓取失败，请检查后端服务和 Skill 配置')
    } finally {
      setLoading(false)
    }
  }

  const handleImportSingle = async (record: ScrapedCustomer) => {
    try {
      await customerApi.create({
        username: record.username.replace(/^@/, ''),
        platform: record.platform,
        follower_count: record.follower_count,
        country: record.country || '',
        email: record.email,
        source_data_json: { bio: record.bio, source: 'scraping' },
      })
      message.success(`已导入 ${record.username}`)
    } catch {
      message.error(`导入 ${record.username} 失败`)
    }
  }

  const handleBulkImport = async () => {
    if (selectedRows.length === 0) {
      message.warning('请先选择要导入的客户')
      return
    }
    setImporting(true)
    try {
      const customers = selectedRows.map((r) => ({
        username: r.username.replace(/^@/, ''),
        platform: r.platform,
        follower_count: r.follower_count,
        country: r.country || '',
        email: r.email,
        source_data_json: { bio: r.bio, source: 'scraping' },
      }))
      const result = await customerApi.bulkCreate(customers)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      message.success(`导入完成: 新增 ${(result as any).created ?? result.length}, 跳过重复 ${(result as any).duplicates ?? 0}`)
      setSelectedRows([])
    } catch {
      message.error('批量导入失败')
    } finally {
      setImporting(false)
    }
  }

  const columns: ColumnsType<ScrapedCustomer> = [
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
      render: (v: string, record) => (
        <Space>
          {isSafeUrl(record.avatar) && <img src={record.avatar} alt="" style={{ width: 24, height: 24, borderRadius: '50%' }} />}
          <Text strong>{v}</Text>
        </Space>
      ),
    },
    {
      title: '平台',
      dataIndex: 'platform',
      key: 'platform',
      width: 110,
      render: (v: string) => <Tag color={platformColors[v] || 'default'}>{v}</Tag>,
    },
    {
      title: '粉丝数',
      dataIndex: 'follower_count',
      key: 'follower_count',
      width: 110,
      sorter: (a, b) => a.follower_count - b.follower_count,
      render: (v: number) => v?.toLocaleString(),
    },
    {
      title: '认证',
      dataIndex: 'verified',
      key: 'verified',
      width: 70,
      render: (v: boolean) => v
        ? <CheckCircleOutlined style={{ color: '#52c41a' }} />
        : <CloseCircleOutlined style={{ color: '#d9d9d9' }} />,
    },
    { title: '国家', dataIndex: 'country', key: 'country', width: 100 },
    {
      title: '类型',
      dataIndex: 'account_type',
      key: 'account_type',
      width: 90,
      render: (v: string) => v ? <Tag>{v}</Tag> : '-',
    },
    {
      title: '简介',
      dataIndex: 'bio',
      key: 'bio',
      ellipsis: true,
      render: (v: string) => v ? <Tooltip title={v}>{v}</Tooltip> : '-',
    },
    { title: '邮箱', dataIndex: 'email', key: 'email', width: 160, ellipsis: true },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Button size="small" icon={<ImportOutlined />} onClick={() => handleImportSingle(record)}>
          导入
        </Button>
      ),
    },
  ]

  return (
    <div>
      <Title level={4} style={{ marginBottom: 16 }}>
        <SearchOutlined /> 社媒抓取
      </Title>

      <Card style={{ marginBottom: 16 }}>
        <Form form={form} layout="vertical" onFinish={handleScrape}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="keywords" label="关键词" rules={[{ required: true, message: '请输入关键词' }]}>
                <Select mode="tags" placeholder="输入关键词后回车" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="platforms" label="平台" rules={[{ required: true, message: '请选择平台' }]}>
                <Select mode="multiple" options={platformOptions} placeholder="选择平台" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="countries" label="国家/地区">
                <Select mode="tags" placeholder="输入国家代码后回车" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item name="min_followers" label="最低粉丝数" initialValue={10000}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="limit" label="抓取数量" initialValue={100}>
                <InputNumber min={1} max={1000} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="account_types" label="账号类型">
                <Select mode="multiple" options={accountTypeOptions} placeholder="全部类型" allowClear />
              </Form.Item>
            </Col>
            <Col span={6} style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 24 }}>
              <Button type="primary" htmlType="submit" icon={<SearchOutlined />} loading={loading} block>
                开始抓取
              </Button>
            </Col>
          </Row>
        </Form>
      </Card>

      {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} showIcon />}

      {summary && (
        <Card style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={6}><Text type="secondary">找到客户</Text><br /><Text strong style={{ fontSize: 24 }}>{summary.total}</Text></Col>
            <Col span={6}><Text type="secondary">去重</Text><br /><Text strong style={{ fontSize: 24 }}>{summary.duplicates}</Text></Col>
            <Col span={6}><Text type="secondary">过滤</Text><br /><Text strong style={{ fontSize: 24 }}>{summary.filtered}</Text></Col>
            <Col span={6}>
              <Button
                type="primary"
                icon={<ImportOutlined />}
                onClick={handleBulkImport}
                loading={importing}
                disabled={selectedRows.length === 0}
              >
                批量导入 ({selectedRows.length})
              </Button>
            </Col>
          </Row>
        </Card>
      )}

      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={results}
          rowKey={(r) => `${r.platform}-${r.username}`}
          rowSelection={{
            selectedRowKeys: selectedRows.map((r) => `${r.platform}-${r.username}`),
            onChange: (_, rows) => setSelectedRows(rows),
          }}
          pagination={{
            showSizeChanger: true,
            showTotal: (t) => `共 ${t} 条`,
          }}
        />
      </Spin>
    </div>
  )
}
