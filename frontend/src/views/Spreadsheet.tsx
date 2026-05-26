import { useState } from 'react'
import {
  Typography, Tabs, Card, Form, Input, Button, Space, Table, message,
  Row, Col, Tag,
} from 'antd'
import {
  ReadOutlined, EditOutlined, PlusOutlined, ExportOutlined,
} from '@ant-design/icons'
import { spreadsheetApi } from '../api/spreadsheet'
import type { ColumnsType } from 'antd/es/table'

const { Title, Text } = Typography
const { TextArea } = Input

// Tab 1: Read Sheet
function ReadSheet() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<string[][]>([])
  const [columns, setColumns] = useState<ColumnsType<Record<string, string>>>([])

  const handleRead = async (values: Record<string, unknown>) => {
    setLoading(true)
    try {
      const res = await spreadsheetApi.read({
        spreadsheet_id: values.spreadsheet_id as string,
        sheet_name: values.sheet_name as string | undefined,
        range: values.range as string | undefined,
      })
      const rows: string[][] = res.values || []
      setData(rows)

      if (rows.length > 0) {
        const headerRow = rows[0]
        const cols = headerRow.map((h, i) => ({
          title: h || `列${i + 1}`,
          dataIndex: `col${i}`,
          key: `col${i}`,
          ellipsis: true,
        }))
        setColumns(cols)
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      message.success(`读取成功，共 ${(res as any).row_count ?? res.values?.length ?? 0} 行`)
    } catch {
      message.error('读取失败，请检查表格ID和权限')
    } finally {
      setLoading(false)
    }
  }

  const tableData = data.slice(1).map((row, idx) => {
    const obj: Record<string, string> = { _key: String(idx) }
    row.forEach((cell, i) => { obj[`col${i}`] = cell })
    return obj
  })

  return (
    <Card>
      <Form form={form} layout="vertical" onFinish={handleRead}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="spreadsheet_id" label="表格ID" rules={[{ required: true }]}>
              <Input placeholder="Google Sheets ID" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="sheet_name" label="工作表名称">
              <Input placeholder="Sheet1（可选）" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="range" label="读取范围">
              <Input placeholder="A1:Z100（可选）" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item>
          <Button type="primary" htmlType="submit" icon={<ReadOutlined />} loading={loading}>
            读取
          </Button>
        </Form.Item>
      </Form>

      {data.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <Text strong>数据预览（{data.length - 1} 行）</Text>
          <Table
            columns={columns}
            dataSource={tableData}
            rowKey="_key"
            scroll={{ x: 'max-content' }}
            pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 行` }}
            size="small"
            style={{ marginTop: 8 }}
          />
        </div>
      )}
    </Card>
  )
}

// Tab 2: Write Sheet
function WriteSheet() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const handleWrite = async (values: Record<string, unknown>) => {
    setLoading(true)
    try {
      const rows = (values.values as string)
        .split('\n')
        .filter(Boolean)
        .map((line) => line.split('\t'))

      await spreadsheetApi.write({
        spreadsheet_id: values.spreadsheet_id as string,
        sheet_name: values.sheet_name as string,
        range: values.range as string,
        values: rows,
      })
      message.success('写入成功')
    } catch {
      message.error('写入失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <Form form={form} layout="vertical" onFinish={handleWrite}>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="spreadsheet_id" label="表格ID" rules={[{ required: true }]}>
              <Input placeholder="Google Sheets ID" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="sheet_name" label="工作表名称" rules={[{ required: true }]}>
              <Input placeholder="Sheet1" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="range" label="写入范围" rules={[{ required: true }]}>
              <Input placeholder="A1" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="values" label="数据（Tab分隔列，换行分隔行）" rules={[{ required: true }]}>
          <TextArea rows={8} placeholder={"姓名\t邮箱\t电话\n张三\tzhang@test.com\t13800138000"} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" icon={<EditOutlined />} loading={loading}>
            写入
          </Button>
        </Form.Item>
      </Form>
    </Card>
  )
}

// Tab 3: Append Rows
function AppendRows() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const handleAppend = async (values: Record<string, unknown>) => {
    setLoading(true)
    try {
      const rows = (values.values as string)
        .split('\n')
        .filter(Boolean)
        .map((line) => line.split('\t'))

      await spreadsheetApi.append({
        spreadsheet_id: values.spreadsheet_id as string,
        sheet_name: values.sheet_name as string,
        values: rows,
      })
      message.success('追加成功')
    } catch {
      message.error('追加失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <Form form={form} layout="vertical" onFinish={handleAppend}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="spreadsheet_id" label="表格ID" rules={[{ required: true }]}>
              <Input placeholder="Google Sheets ID" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="sheet_name" label="工作表名称" rules={[{ required: true }]}>
              <Input placeholder="Sheet1" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="values" label="追加数据（Tab分隔列，换行分隔行）" rules={[{ required: true }]}>
          <TextArea rows={6} placeholder={"数据行1\t值2\t值3\n数据行4\t值5\t值6"} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" icon={<PlusOutlined />} loading={loading}>
            追加
          </Button>
        </Form.Item>
      </Form>
    </Card>
  )
}

// Tab 4: Export Data
function ExportData() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const handleExport = async (values: Record<string, unknown>) => {
    setLoading(true)
    try {
      const jsonData = JSON.parse(values.data as string)
      const res = await spreadsheetApi.export({
        spreadsheet_id: values.spreadsheet_id as string,
        sheet_name: values.sheet_name as string,
        data: jsonData,
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      message.success(`导出成功，共 ${(res as any).rows ?? '未知'} 行`)
    } catch {
      message.error('导出失败，请检查表格ID和JSON格式')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <Form form={form} layout="vertical" onFinish={handleExport}>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="spreadsheet_id" label="表格ID" rules={[{ required: true }]}>
              <Input placeholder="Google Sheets ID" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="sheet_name" label="工作表名称" rules={[{ required: true }]}>
              <Input placeholder="Sheet1" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="data" label="数据 (JSON数组)" rules={[{ required: true }]}>
          <TextArea
            rows={8}
            placeholder={'[{"name": "张三", "email": "zhang@test.com"},\n {"name": "李四", "email": "li@test.com"}]'}
            style={{ fontFamily: 'monospace' }}
          />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" icon={<ExportOutlined />} loading={loading}>
            导出
          </Button>
        </Form.Item>
      </Form>
    </Card>
  )
}

// Main Page
export default function Spreadsheet() {
  const tabItems = [
    {
      key: 'read',
      label: <span><ReadOutlined /> 读取</span>,
      children: <ReadSheet />,
    },
    {
      key: 'write',
      label: <span><EditOutlined /> 写入</span>,
      children: <WriteSheet />,
    },
    {
      key: 'append',
      label: <span><PlusOutlined /> 追加</span>,
      children: <AppendRows />,
    },
    {
      key: 'export',
      label: <span><ExportOutlined /> 导出</span>,
      children: <ExportData />,
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>
          <ReadOutlined /> 表格数据管理
        </Title>
        <Tag color="blue">Google Sheets</Tag>
      </Space>
      <Tabs defaultActiveKey="read" items={tabItems} />
    </div>
  )
}
