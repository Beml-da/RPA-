// src/pages/Rpa/ExecutionRecord.tsx
import React, { useState, useEffect } from 'react';
import { Card, Table, Button, DatePicker, Input, Select, message, Modal, Descriptions, Tag, Spin } from 'antd';
import { SearchOutlined, ReloadOutlined, EyeOutlined } from '@ant-design/icons';
import { executionService } from '@/services/system';

const { RangePicker } = DatePicker;
const { Option } = Select;

// 执行记录接口
export interface ExecutionRecordVO {
    id: string;
    executionId: string;
    taskCode: string;
    processCode: string;
    robotCode: string;
    status: number;
    statusDesc: string;
    startTime: string;
    endTime: string;
    duration: string;
}

// 执行详情接口
export interface ExecutionDetailVO {
    id: string;
    executionId: string;
    taskCode: string;
    processCode: string;
    robotCode: string;
    status: number;
    statusDesc: string;
    startTime: string;
    endTime: string;
    duration: string;
    steps: Array<{
        stepName: string;
        status: number;
        statusDesc: string;
        startTime: string;
        errorMessage?: string;
    }>;
    errorMessage?: string;
}

const ExecutionRecord: React.FC = () => {
    // 状态管理
    const [data, setData] = useState<ExecutionRecordVO[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [total, setTotal] = useState(0);
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
    const [currentExecutionDetail, setCurrentExecutionDetail] = useState<ExecutionDetailVO | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);

    // 查询参数
    const [searchParams, setSearchParams] = useState({
        executionCode: '',
        status: '',
        startFrom: '',
        startTo: '',
    });

    // 状态映射
    const statusMap: Record<number, { text: string; color: string }> = {
        1: { text: '成功', color: 'green' },
        2: { text: '失败', color: 'red' },
        3: { text: '执行中', color: 'blue' },
    };

    // 获取数据列表
    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await executionService.getExecutionList({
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
            executionCode: '',
            status: '',
            startFrom: '',
            startTo: '',
        });
        setCurrentPage(1);
        fetchData();
    };

    // 查看详情
    const handleViewDetail = async (record: ExecutionRecordVO) => {
        setDetailLoading(true);
        try {
            const response = await executionService.getExecutionDetail(record.id);
            if (response.code === 100200) {
                setCurrentExecutionDetail(response.data);
                setIsDetailModalVisible(true);
            } else {
                message.error('获取详情失败');
            }
        } catch (error) {
            console.error('获取详情失败:', error);
            message.error('获取详情失败');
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
            title: '执行ID',
            dataIndex: 'executionId',
            key: 'executionId',
            width: 180,
        },
        {
            title: '任务编码',
            dataIndex: 'taskCode',
            key: 'taskCode',
            width: 180,
        },
        {
            title: '流程编码',
            dataIndex: 'processCode',
            key: 'processCode',
            width: 150,
        },
        {
            title: '机器人编码',
            dataIndex: 'robotCode',
            key: 'robotCode',
            width: 120,
        },
        {
            title: '执行状态',
            key: 'status',
            width: 100,
            render: (_, record: ExecutionRecordVO) => {
                const status = record.status;
                const statusInfo = statusMap[status] || { text: record.statusDesc || '未知', color: 'gray' };
                return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
            },
        },
        {
            title: '开始时间',
            dataIndex: 'startTime',
            key: 'startTime',
            width: 180,
        },
        {
            title: '结束时间',
            dataIndex: 'endTime',
            key: 'endTime',
            width: 180,
        },
        {
            title: '执行时长',
            dataIndex: 'duration',
            key: 'duration',
            width: 100,
        },
        {
            title: '操作',
            key: 'action',
            width: 120,
            fixed: 'right',
            render: (_, record: ExecutionRecordVO) => (
                <Button
                    type="text"
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewDetail(record)}
                >
                    查看详情
                </Button>
            ),
        },
    ];

    return (
        <div style={{ padding: 20, backgroundColor: '#f0f2f5' }}>
            <Card title="执行记录" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>任务ID:</span>
                        <Input
                            placeholder="任务ID"
                            style={{ width: 180 }}
                            value={searchParams.executionCode}
                            onChange={(e) => setSearchParams({ ...searchParams, executionCode: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>执行状态:</span>
                        <Select
                            placeholder="请选择"
                            style={{ width: 120 }}
                            value={searchParams.status}
                            onChange={(value) => setSearchParams({ ...searchParams, status: value })}
                        >
                            <Option value="">全部</Option>
                            <Option value="1">成功</Option>
                            <Option value="2">失败</Option>
                            <Option value="3">执行中</Option>
                        </Select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span>执行时间:</span>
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

            {/* 执行详情模态框 */}
            <Modal
                title="执行记录详情"
                open={isDetailModalVisible}
                onCancel={() => setIsDetailModalVisible(false)}
                footer={[
                    <Button key="close" onClick={() => setIsDetailModalVisible(false)}>
                        关闭
                    </Button>
                ]}
                width={800}
            >
                {detailLoading ? (
                    <Spin tip="加载中..." />
                ) : currentExecutionDetail ? (
                    <div>
                        <Descriptions bordered column={2}>
                            <Descriptions.Item label="执行ID">{currentExecutionDetail.executionId}</Descriptions.Item>
                            <Descriptions.Item label="任务编码">{currentExecutionDetail.taskCode}</Descriptions.Item>
                            <Descriptions.Item label="流程编码">{currentExecutionDetail.processCode}</Descriptions.Item>
                            <Descriptions.Item label="机器人编码">{currentExecutionDetail.robotCode}</Descriptions.Item>
                            <Descriptions.Item label="执行状态">
                                <Tag color={
                                    currentExecutionDetail.status === 1 ? 'green' :
                                        currentExecutionDetail.status === 2 ? 'red' :
                                            currentExecutionDetail.status === 3 ? 'blue' : 'gray'
                                }>
                                    {currentExecutionDetail.statusDesc || '未知'}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="执行时长">{currentExecutionDetail.duration}</Descriptions.Item>
                            <Descriptions.Item label="开始时间">{currentExecutionDetail.startTime}</Descriptions.Item>
                            <Descriptions.Item label="结束时间">{currentExecutionDetail.endTime}</Descriptions.Item>
                        </Descriptions>

                        {/* 执行步骤 */}
                        <div style={{ marginTop: 20 }}>
                            <h4>执行步骤</h4>
                            {currentExecutionDetail.steps && currentExecutionDetail.steps.map((step, index) => (
                                <div key={index} style={{ marginBottom: 10, padding: 10, border: '1px solid #f0f0f0', borderRadius: 4 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <span style={{ fontWeight: 'bold' }}>{step.stepName}</span>
                                            <Tag color={step.status === 1 ? 'green' : 'red'} style={{ marginLeft: 10 }}>
                                                {step.statusDesc || (step.status === 1 ? '成功' : '失败')}
                                            </Tag>
                                        </div>
                                        <span>{step.startTime}</span>
                                    </div>
                                    {step.errorMessage && (
                                        <div style={{ marginTop: 5, padding: 5, backgroundColor: '#fff1f0', borderRadius: 4, color: '#f5222d' }}>
                                            {step.errorMessage}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* 错误信息 */}
                        {currentExecutionDetail.errorMessage && (
                            <div style={{ marginTop: 20, padding: 10, backgroundColor: '#fff1f0', borderRadius: 4, color: '#f5222d' }}>
                                <h4>错误信息</h4>
                                <p>{currentExecutionDetail.errorMessage}</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <div>执行记录详情不存在</div>
                )}
            </Modal>
        </div>
    );
};

export default ExecutionRecord;