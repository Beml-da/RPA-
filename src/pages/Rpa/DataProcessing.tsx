// src/pages/Rpa/DataProcessing.tsx
import React, { useState, useEffect } from 'react';
import {
    Button,
    Input,
    Table,
    Tag,
    Space,
    message,
    Select,
    Spin,
    Typography,
    Card,
    Row,
    Col,
    Statistic,
    Popconfirm,
    Pagination,
    DatePicker,
    Modal,
    Descriptions
} from 'antd';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';
import { dataService } from '../../services/system';
import './RobotList.css';

const { Text } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

// ==================== 类型定义 ====================
// 状态映射
const statusMap = {
    'processed': { text: '已加工', color: 'green' },
    'exported': { text: '已导出', color: 'blue' },
    'failed': { text: '失败', color: 'red' }
};

// 验证结果映射
const validationMap = {
    'passed': { text: '通过', color: 'green' },
    'failed': { text: '未通过', color: 'red' }
};

// 数据加工VO
export interface DataProcessingVO {
    id: number;
    taskId: string;
    parsingId: string;
    status: string;
    validationResult: string;
    processingTime: string;
}

// 数据加工详情VO
export interface DataProcessingDetailVO {
    id: number;
    taskId: string;
    taskName: string;
    taskCode: string;
    parsingId: string;
    collectionId: string;
    taxNo: string;
    enterpriseName: string;
    legalPerson: string;
    registeredCapital: string;
    establishmentDate: string;
    businessScope: string;
    contactPhone: string;
    validationResult: string;
    validationRule: string;
    rawData: string;
    status: string;
    processingTime: string;
}

// ==================== 主组件 ====================
const DataProcessing: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [dataList, setDataList] = useState<DataProcessingVO[]>([]);
    const [total, setTotal] = useState(0);

    // 查询条件
    const [taskId, setTaskId] = useState('');
    const [status, setStatus] = useState<string>('');
    const [timeRange, setTimeRange] = useState<[string, string] | null>(null);

    // 分页
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // 详情弹窗
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
    const [currentDetail, setCurrentDetail] = useState<DataProcessingDetailVO | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);

    // ==================== 获取数据加工列表 ====================
    const fetchDataProcessingList = async () => {
        setLoading(true);
        try {
            const res = await dataService.getDataProcessingList({
                taskId: taskId.trim() || undefined,
                status: status || undefined,
                startFrom: timeRange?.[0] || undefined,
                startTo: timeRange?.[1] || undefined,
                page: currentPage,
                pageSize: pageSize
            });

            if (res.code === 100200) {
                setDataList(res.data?.records || []);
                setTotal(res.data?.total || 0);
            } else {
                message.error(res.msg || '获取失败');
                setDataList([]);
                setTotal(0);
            }
        } catch (err) {
            message.error('请求异常，请检查网络连接');
            setDataList([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };

    // 初始化加载
    useEffect(() => {
        fetchDataProcessingList();
    }, []);

    // 分页/条件变化刷新
    useEffect(() => {
        fetchDataProcessingList();
    }, [currentPage, pageSize, taskId, status, timeRange]);

    // ==================== 搜索 & 重置 ====================
    const handleSearch = () => {
        setCurrentPage(1);
        fetchDataProcessingList();
    };

    const handleReset = () => {
        setTaskId('');
        setStatus('');
        setTimeRange(null);
        setCurrentPage(1);
    };

    // ==================== 新增数据加工 ====================
    const handleAdd = () => {
        message.info('新增数据加工');
        // 实现新增功能
    };

    // ==================== 查看详情 ====================
    const handleView = async (record: DataProcessingVO) => {
        setIsDetailModalVisible(true);
        setDetailLoading(true);
        try {
            const res = await dataService.getDataProcessingDetail(record.id);
            if (res.code === 100200) {
                setCurrentDetail(res.data);
            } else {
                message.error(res.msg || '获取详情失败');
                setCurrentDetail(null);
            }
        } catch (err) {
            message.error('获取详情失败，请检查网络连接');
            setCurrentDetail(null);
        } finally {
            setDetailLoading(false);
        }
    };

    // ==================== 删除数据加工 ====================
    const handleDelete = async (record: DataProcessingVO) => {
        try {
            const res = await dataService.deleteDataProcessing(record.id.toString());
            if (res.code === 100200) {
                message.success('删除成功');
                fetchDataProcessingList();
            } else {
                message.error(res.msg || '删除失败');
            }
        } catch (err) {
            message.error('删除失败，请检查网络连接');
        }
    };

    // ==================== 统计 ====================
    const totalCount = total;
    const successCount = dataList.filter((i) => i.status === 'processed' || i.status === 'exported').length;
    const processingCount = 0; // 没有加工中的状态
    const failedCount = dataList.filter((i) => i.status === 'failed').length;

    // ==================== 表格列 ====================
    const columns = [
        {
            title: '序号',
            key: 'index',
            align: 'center',
            width: 60,
            render: (_: any, __: any, index: number) =>
                (currentPage - 1) * pageSize + index + 1,
        },
        {
            title: '任务ID',
            dataIndex: 'taskId',
            key: 'taskId',
            width: 150,
            render: (id: string) => <a href="#">{id}</a>,
        },
        {
            title: '解析ID',
            dataIndex: 'parsingId',
            key: 'parsingId',
            width: 80,
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            align: 'center',
            width: 90,
            render: (s: string) => {
                const item = statusMap[s] || { text: s, color: 'gray' };
                return <Tag color={item.color}>{item.text}</Tag>;
            },
        },
        {
            title: '验证结果',
            dataIndex: 'validationResult',
            key: 'validationResult',
            align: 'center',
            width: 90,
            render: (r: string) => {
                const item = validationMap[r] || { text: r, color: 'gray' };
                return <Tag color={item.color}>{item.text}</Tag>;
            },
        },
        {
            title: '加工时间',
            dataIndex: 'processingTime',
            key: 'processingTime',
            width: 160,
        },
        {
            title: '操作',
            key: 'action',
            width: 120,
            align: 'center',
            render: (_: any, record: DataProcessingVO) => (
                <Space size="small">
                    <Button type="text" size="small" onClick={() => handleView(record)}>
                        查看
                    </Button>
                    <Popconfirm
                        title="确定删除吗？"
                        onConfirm={() => handleDelete(record)}
                    >
                        <Button type="text" danger size="small">
                            删除
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    // ==================== 渲染 ====================
    return (
        <div className="robot-page-wrapper">
            {/* 顶部：统计卡片 + 新增按钮 */}
            <div className="top-row">
                <Row gutter={8} className="stats-row" flex="1">
                    <Col span={6}>
                        <Card size="small" className="stat-card">
                            <Statistic title="总加工数" value={totalCount} />
                        </Card>
                    </Col>
                    <Col span={6}>
                        <Card size="small" className="stat-card">
                            <Statistic
                                title="成功"
                                value={successCount}
                                valueStyle={{ color: '#389e0d' }}
                            />
                        </Card>
                    </Col>
                    <Col span={6}>
                        <Card size="small" className="stat-card">
                            <Statistic
                                title="加工中"
                                value={processingCount}
                                valueStyle={{ color: '#faad14' }}
                            />
                        </Card>
                    </Col>
                    <Col span={6}>
                        <Card size="small" className="stat-card">
                            <Statistic
                                title="失败"
                                value={failedCount}
                                valueStyle={{ color: '#f5222d' }}
                            />
                        </Card>
                    </Col>
                </Row>

                {/* 新增按钮 */}
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    size="small"
                    className="add-btn"
                    onClick={handleAdd}
                >
                    新增
                </Button>
            </div>

            {/* 查询区域 */}
            <Card size="small" className="query-card">
                <Space wrap size={10}>
                    <Space size={4}>
                        <Text>任务ID:</Text>
                        <Input
                            value={taskId}
                            onChange={(e) => setTaskId(e.target.value)}
                            placeholder="请输入"
                            style={{ width: 140 }}
                            size="small"
                        />
                    </Space>

                    <Space size={4}>
                        <Text>状态:</Text>
                        <Select
                            value={status}
                            onChange={setStatus}
                            placeholder="请选择"
                            style={{ width: 100 }}
                            size="small"
                        >
                            <Option value="">全部</Option>
                            <Option value="processed">已加工</Option>
                            <Option value="exported">已导出</Option>
                            <Option value="failed">失败</Option>
                        </Select>
                    </Space>

                    <Space size={4}>
                        <Text>加工时间:</Text>
                        <RangePicker
                            size="small"
                            onChange={(dates) => {
                                if (dates) {
                                    setTimeRange([
                                        dates[0].format('YYYY-MM-DD HH:mm:ss'),
                                        dates[1].format('YYYY-MM-DD HH:mm:ss')
                                    ]);
                                } else {
                                    setTimeRange(null);
                                }
                            }}
                        />
                    </Space>

                    <Space size="small">
                        <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch} size="small">
                            查询
                        </Button>
                        <Button onClick={handleReset} size="small">重置</Button>
                    </Space>
                </Space>
            </Card>

            {/* 表格区域 */}
            <Card size="small" className="table-card">
                <Spin spinning={loading} wrapperClassName="table-spin">
                    <Table
                        columns={columns}
                        dataSource={dataList}
                        rowKey="id"
                        bordered
                        pagination={false}
                        size="small"
                        scroll={{ x: 'max-content' }}
                    />

                    {/* 分页器 */}
                    <div className="pagination-box">
                        <Pagination
                            current={currentPage}
                            pageSize={pageSize}
                            total={total}
                            onChange={(page, size) => {
                                setCurrentPage(page);
                                setPageSize(size);
                            }}
                            showSizeChanger
                            showQuickJumper
                            showTotal={(t) => `Total ${t}`}
                            size="small"
                        />
                    </div>
                </Spin>
            </Card>

            {/* 详情弹窗 */}
            <Modal
                title="数据加工详情"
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
                                    <span style={{ color: '#999', marginRight: 8 }}>任务编码:</span>
                                    <span>{currentDetail.taskCode}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>纳税人识别号:</span>
                                    <span>{currentDetail.taxNo}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>企业名称:</span>
                                    <span>{currentDetail.enterpriseName}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>法定代表人:</span>
                                    <span>{currentDetail.legalPerson}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>注册资本:</span>
                                    <span>{currentDetail.registeredCapital}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>成立日期:</span>
                                    <span>{currentDetail.establishmentDate}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>经营范围:</span>
                                    <span>{currentDetail.businessScope}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>联系电话:</span>
                                    <span>{currentDetail.contactPhone}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>采集ID:</span>
                                    <span>{currentDetail.collectionId}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>解析ID:</span>
                                    <span>{currentDetail.parsingId}</span>
                                </div>
                                <div style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                                    <span style={{ color: '#999', marginRight: 8 }}>验证规则:</span>
                                    <span>{currentDetail.validationRule}</span>
                                </div>
                            </div>
                        </div>

                        {/* 原始数据 */}
                        <div style={{ marginBottom: 16 }}>
                            <div style={{ color: '#999', marginBottom: 8 }}>原始数据:</div>
                            <div style={{
                                border: '1px solid #d9d9d9',
                                borderRadius: 4,
                                padding: 12,
                                backgroundColor: '#fafafa',
                                maxHeight: 150,
                                overflow: 'auto',
                                fontSize: 12,
                                fontFamily: 'monospace'
                            }}>
                                {currentDetail.rawData}
                            </div>
                        </div>

                        {/* 验证结果 */}
                        <div>
                            <div style={{ color: '#999', marginBottom: 8 }}>验证结果:</div>
                            <div style={{
                                border: '1px solid #d9d9d9',
                                borderRadius: 4,
                                padding: 12,
                                backgroundColor: '#fafafa',
                                maxHeight: 150,
                                overflow: 'auto',
                                fontSize: 12,
                                fontFamily: 'monospace'
                            }}>
                                {currentDetail.validationResult}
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

export default DataProcessing;