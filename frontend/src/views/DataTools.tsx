import { useState } from 'react'
import {
  Typography, Tabs, Card, Form, Input, Select, Button, Space, Table, Tag,
  message, Row, Col, Statistic, Switch,
} from 'antd'
import {
  ClearOutlined, FileExcelOutlined, ImportOutlined,
} from '@ant-design/icons'
import { skillApi } from '../api/skill'
import { customerApi } from '../api/customer'
import type { ColumnsType } from 'antd/es/table'

const { Title, Text } = Typography
const { TextArea } = Input

// Tab 1: Data Cleaner
function DataCleaner() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    stats: Record<string, number>
    customers: Record<string, unknown>[]
    output_file: string
  } | null>(null)
  const [importing, setImporting] = useState(false)

  const handleClean = async (values: Record<string, unknown>) => {
    setLoading(true)
    setResult(null)
    try {
      let customers: Record<string, unknown>[] = []
      try {
        customers = JSON.parse(values.customers as string)
      } catch {
        message.error('客户数据 JSON 格式错误')
        return
      }

      const res = await skillApi.execute('data_cleaner_skill', {
        input_data: {
          customers,
          enable_deduplication: values.enable_deduplication !== false,
          enable_standardization: values.enable_standardization !== false,
          enable_tagging: values.enable_tagging !== false,
          output_format: values.output_format || 'json',
        },
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const output = (res?.output || res) as any
      setResult({
        stats: output?.stats || {},
        customers: output?.cleaned_customers || [],
        output_file: output?.output_file || '',
      })
      message.success('数据清洗完成')
    } catch {
      message.error('清洗失败')
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async () => {
    if (!result?.customers?.length) return
    setImporting(true)
    try {
      const res = await customerApi.bulkCreate(result.customers as unknown as Parameters<typeof customerApi.bulkCreate>[0])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      message.success(`导入完成: 新增 ${(res as any).created ?? res.length}, 跳过重复 ${(res as any).duplicates ?? 0}`)
    } catch {
      message.error('导入失败')
    } finally {
      setImporting(false)
    }
  }

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Card title="数据清洗">
        <Form form={form} layout="vertical" onFinish={handleClean}>
          <Form.Item name="customers" label="客户数据 (JSON数组)" rules={[{ required: true }]}>
            <TextArea
              rows={6}
              placeholder={'[{"username": "user1", "platform": "tiktok", "email": "u1@test.com"},\n ...]'}
              style={{ fontFamily: 'monospace' }}
            />
          </Form.Item>
          <Row gutter={16}>
            <Col span={6}>
              <Form.Item name="enable_deduplication" label="去重" valuePropName="checked" initialValue={true}>
                <Switch />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="enable_standardization" label="标准化" valuePropName="checked" initialValue={true}>
                <Switch />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="enable_tagging" label="自动标签" valuePropName="checked" initialValue={true}>
                <Switch />
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="output_format" label="输出格式" initialValue="json">
                <Select options={[
                  { label: 'JSON', value: 'json' },
                  { label: 'CSV', value: 'csv' },
                  { label: 'Excel', value: 'excel' },
                ]} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<ClearOutlined />} loading={loading}>
              开始清洗
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {result && (
        <Card title="清洗结果">
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col span={4}><Statistic title="原始数量" value={result.stats.total || 0} /></Col>
            <Col span={4}><Statistic title="去重移除" value={result.stats.duplicates_removed || 0} valueStyle={{ color: '#faad14' }} /></Col>
            <Col span={4}><Statistic title="无效移除" value={result.stats.invalid_removed || 0} valueStyle={{ color: '#ff4d4f' }} /></Col>
            <Col span={4}><Statistic title="有效数据" value={result.stats.valid || 0} valueStyle={{ color: '#3f8600' }} /></Col>
            <Col span={4}><Statistic title="有联系方式" value={result.stats.with_contact || 0} /></Col>
            <Col span={4}>
              <Button
                type="primary"
                icon={<ImportOutlined />}
                onClick={handleImport}
                loading={importing}
                disabled={result.customers.length === 0}
              >
                导入客户
              </Button>
            </Col>
          </Row>
          {result.output_file && (
            <Text type="secondary">输出文件: {result.output_file}</Text>
          )}
        </Card>
      )}
    </Space>
  )
}

// Tab 2: Excel Reader
function ExcelReader() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    customers: Record<string, unknown>[]
    count: number
    columns: string[]
  } | null>(null)
  const [importing, setImporting] = useState(false)

  const handleRead = async (values: Record<string, unknown>) => {
    setLoading(true)
    setResult(null)
    try {
      const inputData: Record<string, unknown> = {
        source: values.source,
      }
      if (values.file_path) inputData.file_path = values.file_path
      if (values.spreadsheet_id) inputData.spreadsheet_id = values.spreadsheet_id
      if (values.sheet_name) inputData.sheet_name = values.sheet_name
      if (values.range) inputData.range = values.range

      const res = await skillApi.execute('excel_reader_skill', {
        input_data: inputData,
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const output = (res?.output || res) as any
      setResult({
        customers: output?.customers || [],
        count: output?.count || 0,
        columns: output?.columns || [],
      })
      message.success(`读取成功，共 ${output?.count || 0} 条记录`)
    } catch {
      message.error('读取失败')
    } finally {
      setLoading(false)
    }
  }

  const handleImport = async () => {
    if (!result?.customers?.length) return
    setImporting(true)
    try {
      const res = await customerApi.bulkCreate(result.customers as unknown as Parameters<typeof customerApi.bulkCreate>[0])
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      message.success(`导入完成: 新增 ${(res as any).created ?? res.length}, 跳过重复 ${(res as any).duplicates ?? 0}`)
    } catch {
      message.error('导入失败')
    } finally {
      setImporting(false)
    }
  }

  const previewColumns: ColumnsType<Record<string, unknown>> = (result?.columns || []).map((col) => ({
    title: col,
    dataIndex: col,
    key: col,
    ellipsis: true,
    width: 150,
  }))

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Card title="Excel/表格读取">
        <Form form={form} layout="vertical" onFinish={handleRead}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="source" label="数据源" rules={[{ required: true }]}>
                <Select options={[
                  { label: '本地文件', value: 'local' },
                  { label: 'Google Sheets', value: 'google_sheets' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item noStyle shouldUpdate={(prev, cur) => prev.source !== cur.source}>
                {({ getFieldValue }) =>
                  getFieldValue('source') === 'local' ? (
                    <Form.Item name="file_path" label="文件路径" rules={[{ required: true }]}>
                      <Input placeholder="/path/to/file.xlsx" />
                    </Form.Item>
                  ) : (
                    <Form.Item name="spreadsheet_id" label="表格ID" rules={[{ required: true }]}>
                      <Input placeholder="Google Sheets ID" />
                    </Form.Item>
                  )
                }
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item name="sheet_name" label="工作表">
                <Input placeholder="Sheet1" />
              </Form.Item>
            </Col>
            <Col span={4}>
              <Form.Item name="range" label="范围">
                <Input placeholder="A1:Z100" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Button type="primary" htmlType="submit" icon={<FileExcelOutlined />} loading={loading}>
              读取数据
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {result && (
        <Card title={`读取结果 (${result.count} 条)`}>
          <div style={{ marginBottom: 12 }}>
            <Space>
              <Text strong>列: </Text>
              {result.columns.map((c) => <Tag key={c}>{c}</Tag>)}
            </Space>
            <Button
              type="primary"
              icon={<ImportOutlined />}
              onClick={handleImport}
              loading={importing}
              disabled={result.customers.length === 0}
              style={{ float: 'right' }}
            >
              批量导入客户
            </Button>
          </div>
          <Table
            columns={previewColumns}
            dataSource={result.customers.map((c, i) => ({ ...c, _key: i }))}
            rowKey="_key"
            scroll={{ x: 'max-content' }}
            pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
            size="small"
          />
        </Card>
      )}
    </Space>
  )
}

// Main Page
export default function DataTools() {
  const tabItems = [
    {
      key: 'cleaner',
      label: <span><ClearOutlined /> 数据清洗</span>,
      children: <DataCleaner />,
    },
    {
      key: 'reader',
      label: <span><FileExcelOutlined /> Excel读取</span>,
      children: <ExcelReader />,
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          <ClearOutlined /> 数据清洗/导出
        </Title>
      </Space>
      <Tabs defaultActiveKey="cleaner" items={tabItems} />
    </div>
  )
}
