import React, { useState, useEffect, useCallback } from 'react'
import { Table, Pagination, Select, Input, Button, message, Spin, Alert } from 'antd'

import { fetchUserList, fetchUserDepttList } from '@apis/manage'
import './AdvancedTable.less'

const { Option } = Select
const { Search } = Input

const AdvancedTable = () => {
  // 状态管理
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [dataSource, setDataSource] = useState([])
  const [total, setTotal] = useState(0)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [deptOptions, setDeptOptions] = useState([])
  const [statusOptions] = useState([
    { value: '', label: '全部状态' },
    { value: 0, label: '启用' },
    { value: 1, label: '禁用' },
    { value: 2, label: '离职' }
  ])

  // 筛选条件
  const [filters, setFilters] = useState({
    deptCode: '',
    status: '',
    keyword: '',
    pageNo: 1,
    pageSize: 10
  })

  // 获取部门列表
  useEffect(() => {
    fetchUserDepttList({}, (res) => {
      if (res.data && res.data.list) {
        const options = res.data.list.map(dept => ({
          value: dept.deptCode,
          label: dept.deptName
        }))
        setDeptOptions([{ value: '', label: '全部部门' }, ...options])
      }
    }, (err) => {
      console.error('获取部门列表失败:', err)
    })
  }, [])

  // 获取用户列表
  const fetchData = useCallback(() => {
    setLoading(true)
    setError(false)

    fetchUserList(filters, (res) => {
      setLoading(false)
      if (res.data && res.data.list) {
        setDataSource(res.data.list.map(item => ({
          ...item,
          key: item.id
        })))
        setTotal(res.data.totalCount || 0)
      } else {
        setDataSource([])
        setTotal(0)
      }
    }, (err) => {
      setLoading(false)
      setError(true)
      message.error('加载数据失败，请稍后重试')
      console.error('获取用户列表失败:', err)
    })
  }, [filters])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // 筛选条件变化
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      pageNo: 1 // 筛选条件变化时回到第一页
    }))
  }

  // 分页变化
  const handlePageChange = (page, pageSize) => {
    setFilters(prev => ({
      ...prev,
      pageNo: page,
      pageSize: pageSize || prev.pageSize
    }))
  }

  // 批量选择
  const onSelectChange = (newSelectedRowKeys) => {
    setSelectedRowKeys(newSelectedRowKeys)
  }

  // 批量导出
  const handleBatchExport = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要导出的数据')
      return
    }
    message.success('导出功能已触发，正在处理...')
    // 这里可以添加实际的导出逻辑
  }

  // 批量修改状态
  const handleBatchUpdateStatus = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要修改的数据')
      return
    }
    message.success('批量修改状态功能已触发，正在处理...')
    // 这里可以添加实际的修改状态逻辑
  }

  // 重试加载
  const handleRetry = () => {
    fetchData()
  }

  // 表格列配置
  const columns = [
    {
      title: '全选',
      dataIndex: 'checkbox',
      key: 'checkbox',
      width: 60,
      fixed: 'left',
      align: 'center',
      render: (text, record) => (
        <input
          type="checkbox"
          checked={selectedRowKeys.includes(record.key)}
          onChange={() => {
            const index = selectedRowKeys.indexOf(record.key)
            let newSelectedRowKeys
            if (index > -1) {
              newSelectedRowKeys = [...selectedRowKeys.slice(0, index), ...selectedRowKeys.slice(index + 1)]
            } else {
              newSelectedRowKeys = [...selectedRowKeys, record.key]
            }
            setSelectedRowKeys(newSelectedRowKeys)
          }}
        />
      )
    },
    {
      title: '姓名',
      dataIndex: 'chineseName',
      key: 'chineseName',
      width: 120,
      align: 'center'
    },
    
    {
      title: '部门',
      dataIndex: 'deptName',
      key: 'deptName',
      width: 180,
      align: 'center'
    },
    
    {
      title: '入职日期',
      dataIndex: 'hireDate',
      key: 'hireDate',
      width: 150,
      align: 'center'
    },
    
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      align: 'center',
      render: (status) => {
        let statusText, statusClass
        switch (status) {
          case 0:
            statusText = '启用'
            statusClass = 'status-enabled'
            break
          case 1:
            statusText = '禁用'
            statusClass = 'status-disabled'
            break
          case 2:
            statusText = '离职'
            statusClass = 'status-leave'
            break
          default:
            statusText = '未知'
            statusClass = 'status-unknown'
        }
        return <span className={`status-tag ${statusClass}`}>{statusText}</span>
      }
    }
  ]

  // 批量操作按钮状态
  const hasSelected = selectedRowKeys.length > 0

  return (
    <div className="advanced-table-container">
      {/* 筛选栏 */}
      <div className="table-filter-bar">
        <div className="filter-item">
          <Select
            placeholder="选择部门"
            style={{ width: 200 }}
            value={filters.deptCode}
            onChange={(value) => handleFilterChange('deptCode', value)}
          >
            {deptOptions.map(option => (
              <Option key={option.value} value={option.value}>{option.label}</Option>
            ))}
          </Select>
        </div>

        <div className="filter-item">
          <Select
            placeholder="选择状态"
            style={{ width: 150 }}
            value={filters.status}
            onChange={(value) => handleFilterChange('status', value)}
          >
            {statusOptions.map(option => (
              <Option key={option.value} value={option.value}>{option.label}</Option>
            ))}
          </Select>
        </div>

        <div className="filter-item">
          <Search
            placeholder="姓名模糊搜索"
            allowClear
            style={{ width: 250 }}
            value={filters.keyword}
            onChange={(e) => handleFilterChange('keyword', e.target.value)}
          />
        </div>

        <div className="filter-item filter-actions">
          <Button
            type="primary"
            disabled={!hasSelected}
            onClick={handleBatchExport}
            className="batch-btn"
          >
            批量导出Excel
          </Button>

          <Button
            type="primary"
            disabled={!hasSelected}
            onClick={handleBatchUpdateStatus}
            className="batch-btn"
          >
            批量修改状态
          </Button>
        </div>
      </div>

      {/* 表格主体 */}
      <div className="table-body">
        {error ? (
          <Alert
            message="加载失败"
            description="数据加载遇到错误，请稍后重试"
            type="error"
            showIcon
            action={
              <Button size="small" type="primary" onClick={handleRetry}>
                重试
              </Button>
            }
            className="error-alert"
          />
        ) : (
          <Spin spinning={loading} tip="加载中...">
            {dataSource.length > 0 ? (
              <Table
                columns={columns}
                dataSource={dataSource}
                pagination={false}
                bordered
                scroll={{ y: 500, x: 'max-content' }}
                rowKey="id"
                rowClassName={(record, index) => index % 2 === 0 ? 'even-row' : 'odd-row'}
                onRow={(record) => ({
                  onMouseEnter: () => {},
                  onMouseLeave: () => {}
                })}
              />
            ) : (
              <div className="empty-data">
                <p>暂无数据</p>
              </div>
            )}
          </Spin>
        )}
      </div>

      {/* 分页器 */}
      {total > 0 && (
        <div className="table-pagination">
          <Pagination
            total={total}
            current={filters.pageNo}
            pageSize={filters.pageSize}
            pageSizeOptions={['10', '20', '50']}
            showSizeChanger
            showQuickJumper
            showTotal={(total) => `共 ${total} 条`}
            onChange={handlePageChange}
            onShowSizeChange={handlePageChange}
          />
        </div>
      )}
    </div>
  )
}

export default AdvancedTable