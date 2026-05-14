// src/pages/Rpa/RobotList.tsx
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
    Modal,
    Form,
    Radio,
    RadioGroupProps,
} from 'antd';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';
import { robotService } from '../../services/system';
import './RobotList.css';

const { Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// ==================== 类型定义 ====================
// 状态映射 1-在线 2-工作中 3-离线
const statusMap = {
    1: { text: '在线', color: 'green' },
    2: { text: '工作中', color: 'gold' },
    3: { text: '离线', color: 'red' },
};

// 机器人列表VO
export interface RpaRobotVO {
    id: number;
    robotCode: string;
    robotName: string;
    robotType: string;
    status: 1 | 2 | 3;
    currentTaskId: number | null;
    remark: string;
    lastHeartbeat: string;
    createTime: string;
    updateTime: string;
}

// 新增机器人DTO
interface RpaRobotCreateDTO {
    robotCode: string;
    robotName: string;
    robotType?: string;
    status: 1 | 3; // 新增时仅支持 1-在线 / 3-离线
    remark?: string;
}

// ==================== 主组件 ====================
const RobotList: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [dataList, setDataList] = useState<RpaRobotVO[]>([]);
    const [total, setTotal] = useState(0);

    // 查询条件
    const [robotName, setRobotName] = useState('');
    const [robotCode, setRobotCode] = useState('');
    const [status, setStatus] = useState<string>('');

    // 分页
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    // 新增弹窗相关
    const [addModalVisible, setAddModalVisible] = useState(false);
    const [addForm] = Form.useForm<RpaRobotCreateDTO>();
    const [addLoading, setAddLoading] = useState(false);

    // 编辑弹窗相关
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editForm] = Form.useForm();
    const [editLoading, setEditLoading] = useState(false);
    const [currentRobot, setCurrentRobot] = useState<RpaRobotVO | null>(null);

    // ==================== 获取机器人列表 ====================
    const fetchRobotList = async () => {
        setLoading(true);
        try {
            const res = await robotService.getRobotList({
                robotCode: robotCode.trim(),
                robotName: robotName.trim(),
                status: status || undefined,
                page: currentPage,
                pageSize: pageSize,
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
        fetchRobotList();
    }, []);

    // 分页/条件变化刷新
    useEffect(() => {
        fetchRobotList();
    }, [currentPage, pageSize, robotName, robotCode, status]);

    // ==================== 搜索 & 重置 ====================
    const handleSearch = () => {
        setCurrentPage(1);
        fetchRobotList();
    };

    const handleReset = () => {
        setRobotName('');
        setRobotCode('');
        setStatus('');
        setCurrentPage(1);
    };

    // ==================== 新增机器人 ====================
    // 打开新增弹窗
    const handleOpenAddModal = () => {
        addForm.resetFields();
        // 默认选中 离线(3)，和截图一致
        addForm.setFieldValue('status', 3);
        setAddModalVisible(true);
    };

    // 提交新增
    const handleAddSubmit = async () => {
        try {
            const values = await addForm.validateFields();
            setAddLoading(true);

            const res = await robotService.addRobot(values);
            if (res.code === 100200) {
                message.success('新增成功');
                setAddModalVisible(false);
                // 新增成功后刷新列表
                fetchRobotList();
            } else {
                message.error(res.msg || '新增失败');
            }
        } catch (err) {
            console.error('提交错误:', err);
            message.error('表单校验失败或接口异常');
        } finally {
            setAddLoading(false);
        }
    };

    // ==================== 编辑机器人 ====================
    // 打开编辑弹窗
    const handleOpenEditModal = (robot: RpaRobotVO) => {
        setCurrentRobot(robot);
        editForm.resetFields();
        // 设置表单初始值
        editForm.setFieldsValue({
            robotName: robot.robotName,
            robotType: robot.robotType,
            status: robot.status,
            remark: robot.remark
        });
        setEditModalVisible(true);
    };

    // 提交编辑
    const handleEditSubmit = async () => {
        try {
            if (!currentRobot) return;

            const values = await editForm.validateFields();
            setEditLoading(true);

            const res = await robotService.updateRobot(currentRobot.id.toString(), values);
            if (res.code === 100200) {
                message.success('编辑成功');
                setEditModalVisible(false);
                // 编辑成功后刷新列表
                fetchRobotList();
            } else {
                message.error(res.msg || '编辑失败');
            }
        } catch (err) {
            console.error('提交错误:', err);
            message.error('表单校验失败或接口异常');
        } finally {
            setEditLoading(false);
        }
    };

    // ==================== 统计 ====================
    const onlineCount = dataList.filter((i) => i.status === 1).length;
    const workingCount = dataList.filter((i) => i.status === 2).length;
    const offlineCount = dataList.filter((i) => i.status === 3).length;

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
            title: '机器人编码',
            dataIndex: 'robotCode',
            key: 'robotCode',
            width: 130,
        },
        {
            title: '机器人名称',
            dataIndex: 'robotName',
            key: 'robotName',
            width: 130,
        },
        {
            title: '类型',
            dataIndex: 'robotType',
            key: 'robotType',
            width: 110,
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            align: 'center',
            width: 90,
            render: (s: 1 | 2 | 3) => {
                const item = statusMap[s];
                return <Tag color={item.color}>{item.text}</Tag>;
            },
        },
        {
            title: '当前任务ID',
            dataIndex: 'currentTaskId',
            key: 'currentTaskId',
            width: 120,
            align: 'center',
            render: (id: any) => id || '空闲',
        },
        {
            title: '最后心跳',
            dataIndex: 'lastHeartbeat',
            key: 'lastHeartbeat',
            width: 160,
        },
        {
            title: '更新时间',
            dataIndex: 'updateTime',
            key: 'updateTime',
            width: 160,
        },
        {
            title: '操作',
            key: 'action',
            width: 180,
            align: 'center',
            render: (_: any, record: RpaRobotVO) => (
                <Space size="small">
                    <Button type="text" size="small" onClick={() => message.info('查看')}>
                        查看
                    </Button>
                    <Button type="text" size="small" onClick={() => handleOpenEditModal(record)}>
                        编辑
                    </Button>
                    <Popconfirm
                        title="确定删除吗？"
                        onConfirm={async () => {
                            try {
                                const res = await robotService.deleteRobot(record.id.toString());
                                if (res.code === 100200) {
                                    message.success('删除成功');
                                    // 删除成功后刷新列表
                                    fetchRobotList();
                                } else {
                                    message.error(res.msg || '删除失败');
                                }
                            } catch (err) {
                                console.error('删除错误:', err);
                                message.error('删除失败，请检查网络连接');
                            }
                        }}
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
                            <Statistic title="总机器人数" value={total} />
                        </Card>
                    </Col>
                    <Col span={6}>
                        <Card size="small" className="stat-card">
                            <Statistic
                                title="在线"
                                value={onlineCount}
                                valueStyle={{ color: '#389e0d' }}
                            />
                        </Card>
                    </Col>
                    <Col span={6}>
                        <Card size="small" className="stat-card">
                            <Statistic
                                title="工作中"
                                value={workingCount}
                                valueStyle={{ color: '#faad14' }}
                            />
                        </Card>
                    </Col>
                    <Col span={6}>
                        <Card size="small" className="stat-card">
                            <Statistic
                                title="离线"
                                value={offlineCount}
                                valueStyle={{ color: '#f5222d' }}
                            />
                        </Card>
                    </Col>
                </Row>

                {/* 新增机器人按钮 */}
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    size="small"
                    className="add-btn"
                    onClick={handleOpenAddModal}
                >
                    新增机器人
                </Button>
            </div>

            {/* 查询区域 */}
            <Card size="small" className="query-card">
                <Space wrap size={10}>
                    <Space size={4}>
                        <Text>机器人名称:</Text>
                        <Input
                            value={robotName}
                            onChange={(e) => setRobotName(e.target.value)}
                            placeholder="请输入"
                            style={{ width: 140 }}
                            size="small"
                        />
                    </Space>

                    <Space size={4}>
                        <Text>机器人编码:</Text>
                        <Input
                            value={robotCode}
                            onChange={(e) => setRobotCode(e.target.value)}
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
                            <Option value="1">在线</Option>
                            <Option value="2">工作中</Option>
                            <Option value="3">离线</Option>
                        </Select>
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

            {/* ==================== 新增机器人弹窗 ==================== */}
            <Modal
                title="新增机器人"
                open={addModalVisible}
                onOk={handleAddSubmit}
                onCancel={() => setAddModalVisible(false)}
                confirmLoading={addLoading}
                okText="确定"
                cancelText="取消"
                width={600}
                destroyOnClose
            >
                <Form
                    form={addForm}
                    layout="vertical"
                    initialValues={{ status: 3 }}
                >
                    <Form.Item
                        label="机器人编码"
                        name="robotCode"
                        rules={[{ required: true, message: '请输入机器人编码' }]}
                    >
                        <Input placeholder="请输入" />
                    </Form.Item>

                    <Form.Item
                        label="机器人名称"
                        name="robotName"
                        rules={[{ required: true, message: '请输入机器人名称' }]}
                    >
                        <Input placeholder="请输入" />
                    </Form.Item>

                    <Form.Item
                        label="类型"
                        name="robotType"
                    >
                        <Input placeholder="可选：用于区分不同用途的机器人" />
                    </Form.Item>

                    <Form.Item
                        label="描述"
                        name="remark"
                    >
                        <TextArea rows={4} placeholder="请输入描述" />
                    </Form.Item>

                    <Form.Item
                        label="状态"
                        name="status"
                        rules={[{ required: true, message: '请选择状态' }]}
                    >
                        <Radio.Group>
                            <Radio value={1}>在线</Radio>
                            <Radio value={3}>离线</Radio>
                        </Radio.Group>
                    </Form.Item>
                </Form>
            </Modal>

            {/* ==================== 编辑机器人弹窗 ==================== */}
            <Modal
                title="编辑机器人"
                open={editModalVisible}
                onOk={handleEditSubmit}
                onCancel={() => setEditModalVisible(false)}
                confirmLoading={editLoading}
                okText="确定"
                cancelText="取消"
                width={600}
                destroyOnClose
            >
                <Form
                    form={editForm}
                    layout="vertical"
                >
                    <Form.Item
                        label="机器人编码"
                        name="robotCode"
                    >
                        <Input placeholder="请输入" disabled />
                    </Form.Item>

                    <Form.Item
                        label="机器人名称"
                        name="robotName"
                        rules={[{ required: true, message: '请输入机器人名称' }]}
                    >
                        <Input placeholder="请输入" />
                    </Form.Item>

                    <Form.Item
                        label="类型"
                        name="robotType"
                    >
                        <Input placeholder="可选：用于区分不同用途的机器人" />
                    </Form.Item>

                    <Form.Item
                        label="描述"
                        name="remark"
                    >
                        <TextArea rows={4} placeholder="请输入描述" />
                    </Form.Item>

                    <Form.Item
                        label="状态"
                        name="status"
                        rules={[{ required: true, message: '请选择状态' }]}
                    >
                        <Radio.Group>
                            <Radio value={1}>在线</Radio>
                            <Radio value={3}>离线</Radio>
                        </Radio.Group>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default RobotList;