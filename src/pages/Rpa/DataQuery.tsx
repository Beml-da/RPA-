// src/pages/Rpa/DataQuery.tsx
import React, { useState, useEffect } from 'react';
import { Card, Table, Button, DatePicker, Input, Select, message, Popconfirm, Tag, Modal, Descriptions, Spin, Space } from 'antd';
import { SearchOutlined, DeleteOutlined, ReloadOutlined } from '@ant-design/icons';
import { dataService } from '@/services/system';

const { RangePicker } = DatePicker;
const { Option } = Select;
const { Search } = Input;

// 数据查询接口
export interface DataQueryVO {
    id: string;
    taskId: string;
    taxNo: string;
    enterpriseName: string;
    taxAreaId: string;
    status: string;
    statusDesc: string;
    createTime: string;
}

// 数据查询详情VO
export interface DataQueryDetailVO {
    id: number;
    taskId: string;
    taskName: string;
    taskCode: string;
    processingId: string;
    collectionId: string;
    parsingId: string;
    taxNo: string;
    enterpriseName: string;
    legalPerson: string;
    registeredCapital: string;
    establishmentDate: string;
    businessScope: string;
    contactPhone: string;
    taxAreaId: string;
    taxAreaName: string;
    status: string;
    statusDesc: string;
    rawData: string;
    queryResult: string;
    queryTime: string;
}

const DataQuery: React.FC = () => {
    // 状态管理
    const [data, setData] = useState<DataQueryVO[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [total, setTotal] = useState(0);

    // 查询参数
    const [searchParams, setSearchParams] = useState({
        key: '',
        taskId: '',
        taxAreaId: '',
        status: '',
        startFrom: '',
        startTo: '',
    });

    // 详情弹窗
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
    const [currentDetail, setCurrentDetail] = useState<DataQueryDetailVO | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);

    // 状态映射
    const statusMap: Record<string, { text: string; color: string }> = {
        'available': { text: '可用', color: 'green' },
        'unavailable': { text: '不可用', color: 'red' },
        'processing': { text: '处理中', color: 'blue' },
    };

    // 获取数据列表
    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await dataService.getDataQueryList({
                ...searchParams,
                page: currentPage,
                pageSize: pageSize,
            });

            if (response.code === 100200) {
                setData(response.data.records || []);
                setTotal(response.data.total || 0);
            } else {
                message.error('获取数据失败');
            }
        } catch (error) {
            console.error('获取数据失败:', error);
            message.error('获取数据失败');
        } finally {
            setLoading(false);
        }
    };

    // 初始加载和分页变化时获取数据
    useEffect(() => {
        fetchData();
    }, [currentPage, pageSize]);

    // 搜索
    const handleSearch = () => {
        setCurrentPage(1);
        fetchData();
    };

    // 重置
    const handleReset = () => {
        setSearchParams({
            key: '',
            taskId: '',
            taxAreaId: '',
            status: '',
            startFrom: '',
            startTo: '',
        });
        setCurrentPage(1);
        fetchData();
    };

    // 删除数据
    const handleDelete = async (record: DataQueryVO) => {
        try {
            const response = await dataService.deleteDataQuery(record.id);
            if (response.code === 100200) {
                message.success('删除成功');
                fetchData();
            } else {
                message.error('删除失败');
            }
        } catch (error) {
            console.error('删除失败:', error);
            message.error('删除失败');
        }
    };

    // 查看详情
    const handleView = async (record: DataQueryVO) => {
        setIsDetailModalVisible(true);
        setDetailLoading(true);
        try {
            const response = await dataService.getDataQueryDetail(record.id);
            if (response.code === 100200) {
                setCurrentDetail(response.data);
            } else {
                message.error(response.msg || '获取详情失败');
                setCurrentDetail(null);
            }
        } catch (error) {
            console.error('获取详情失败:', error);
            message.error('获取详情失败，请检查网络连接');
            setCurrentDetail(null);
        } finally {
            setDetailLoading(false);
        }
    };

    // 处理时间范围变化
    const handleDateChange = (dates: any) => {
        if (dates) {
            setSearchParams({
                ...searchParams,
                startFrom: dates[0].format('YYYY-MM-DD HH:mm:ss'),
                startTo: dates[1].format('YYYY-MM-DD HH:mm:ss'),
            });
        } else {
            setSearchParams({
                ...searchParams,
                startFrom: '',
                startTo: '',
            });
        }
    };

    // 表格列配置
    const columns = [
        {
            title: '序号',
            width: 80,
            render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
        },
        {
            title: '任务ID',
            dataIndex: 'taskId',
            key: 'taskId',
            width: 180,
        },
        {
            title: '纳税人识别号',
            dataIndex: 'taxNo',
            key: 'taxNo',
            width: 180,
        },
        {
            title: '企业名称',
            dataIndex: 'enterpriseName',
            key: 'enterpriseName',
            width: 200,
        },
        {
            title: '税区ID',
            dataIndex: 'taxAreaId',
            key: 'taxAreaId',
            width: 120,
        },
        {
            title: '数据状态',
            key: 'status',
            width: 100,
            render: (_, record: DataQueryVO) => {
                const status = record.status;
                const statusInfo = statusMap[status] || { text: record.statusDesc || '未知', color: 'gray' };
                return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
            },
        },
        {
            title: '创建时间',
            dataIndex: 'createTime',
            key: 'createTime',
            width: 180,
        },
        {
            title: '操作',
            key: 'action',
            width: 120,
            fixed: 'right',
            render: (_, record: DataQueryVO) => (
                <div>
                    <Button type="text" size="small" style={{ marginRight: 8 }} onClick={() => handleView(record)}>
                        查看
                    </Button>
                    <Popconfirm
                        title="确定删除这条数据吗？"
                        onConfirm={() => handleDelete(record)}
                        okText="确定"
                        cancelText="取消"
                    >
                        <Button type="text" danger size="small" icon={<DeleteOutlined />}>
                            删除
                        </Button>
                    </Popconfirm>
                </div>
            ),
        },
    ];

    return (
        <div style={{ padding: 20, backgroundColor: '#f0f2f5' }}>
            <Card title="数据查询" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>关键字:</span>
                        <Input
                            placeholder="纳税人识别号/企业名称"
                            style={{ width: 200 }}
                            value={searchParams.key}
                            onChange={(e) => setSearchParams({ ...searchParams, key: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>任务ID:</span>
                        <Input
                            placeholder="请输入"
                            style={{ width: 180 }}
                            value={searchParams.taskId}
                            onChange={(e) => setSearchParams({ ...searchParams, taskId: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>税区ID:</span>
                        <Input
                            placeholder="请输入"
                            style={{ width: 180 }}
                            value={searchParams.taxAreaId}
                            onChange={(e) => setSearchParams({ ...searchParams, taxAreaId: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>数据状态:</span>
                        <Select
                            placeholder="请选择"
                            style={{ width: 120 }}
                            value={searchParams.status}
                            onChange={(value) => setSearchParams({ ...searchParams, status: value })}
                        >
                            <Option value="">全部</Option>
                            <Option value="available">可用</Option>
                            <Option value="unavailable">不可用</Option>
                            <Option value="processing">处理中</Option>
                        </Select>
                    </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>创建时间:</span>
                        <RangePicker
                            style={{ width: 300 }}
                            onChange={handleDateChange}
                        />
                    </div>
                    <Button
                        type="primary"
                        icon={<SearchOutlined />}
                        onClick={handleSearch}
                    >
                        查询
                    </Button>
                    <Button
                        onClick={handleReset}
                    >
                        重置
                    </Button>
                    <Button
                        icon={<ReloadOutlined />}
                        onClick={fetchData}
                    >
                        刷新
                    </Button>
                </div>
            </Card>
            <Card>
                <Table
                    columns={columns}
                    dataSource={data}
                    loading={loading}
                    rowKey="id"
                    pagination={{
                        current: currentPage,
                        pageSize: pageSize,
                        total: total,
                        onChange: (page, size) => {
                            setCurrentPage(page);
                            setPageSize(size);
                        },
                        showSizeChanger: true,
                        pageSizeOptions: ['10', '20', '50', '100'],
                        showTotal: (total) => `Total ${total}`,
                    }}
                />
            </Card>

            {/* 详情弹窗 */}
            <Modal
                title="数据查询详情"
                open={isDetailModalVisible}
                onCancel={() => {
                    setIsDetailModalVisible(false);
                    setCurrentDetail(null);
                }}
                footer={[
                    <Button key="close" onClick={() => {
                        setIsDetailModalVisible(false);
                        setCurrentDetail(null);
                    }}>
                        关闭
                    </Button>
                ]}
                width={800}
            >
                {detailLoading ? (
                    <Spin tip="加载中..." style={{ display: 'flex', justifyContent: 'center', padding: 50 }} />
                ) : currentDetail ? (
                    <div>
                        {/* 基本信息 - 左右两列 */}
                        <div style={{ marginBottom: 16 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>任务名称:</span>
                                    <span>{currentDetail.taskName}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>企业名称:</span>
                                    <span>{currentDetail.enterpriseName}</span>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>任务ID:</span>
                                    <span>{currentDetail.taskId || '-'}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>税区ID:</span>
                                    <span>{currentDetail.taxAreaId || '-'}</span>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>纳税人识别号:</span>
                                    <span>{currentDetail.taxNo}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>法定代表人:</span>
                                    <span>{currentDetail.legalPerson}</span>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 20px' }}>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>联系电话:</span>
                                    <span>{currentDetail.contactPhone || '-'}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>解析ID:</span>
                                    <span>{currentDetail.parsingId || '-'}</span>
                                </div>
                            </div>
                        </div>

                        {/* 业务数据 */}
                        <div style={{ marginBottom: 16 }}>
                            <div style={{ color: '#999', marginBottom: 8 }}>业务数据:</div>
                            <div style={{
                                border: '1px solid #d9d9d9',
                                borderRadius: 4,
                                padding: 12,
                                backgroundColor: '#fafafa',
                                minHeight: 100,
                                fontSize: 12,
                                fontFamily: 'monospace'
                            }}>
                                {currentDetail.rawData || '-'}
                            </div>
                        </div>

                        {/* 查询结果 */}
                        <div>
                            <div style={{ color: '#999', marginBottom: 8 }}>查询结果:</div>
                            <div style={{
                                border: '1px solid #d9d9d9',
                                borderRadius: 4,
                                padding: 12,
                                backgroundColor: '#fafafa',
                                minHeight: 100,
                                fontSize: 12,
                                fontFamily: 'monospace'
                            }}>
                                {currentDetail.queryResult || '-'}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: 50 }}>暂无数据</div>
                )}
            </Modal>
        </div>
    );
};

export default DataQuery;