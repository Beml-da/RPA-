import React, { useEffect, useState } from 'react';
import {
    Table,
    Button,
    Space,
    message,
    Typography,
    Input,
    Select,
    DatePicker,
    Form,
    Tag,
    Popconfirm,
    Card,
} from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined, SearchOutlined, ReloadOutlined, EyeOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { taskService, processService, robotService } from '@/services/system';
import TaskEditModal from './TaskEditModal';
import TaskDetailModal from './TaskDetail';

const { Title } = Typography;
const { Option } = Select;
const { RangePicker } = DatePicker;

interface Task {
    id: number;
    taskCode: string;
    taskName: string;
    processId: number;
    processCode: string;
    processName: string;
    robotId: number;
    robotCode: string;
    robotName: string;
    order: number;
    taxNo: string;
    enterpriseName: string;
    status: number;
    statusDesc: string;
    remark: string;
    startTime?: string;
    createTime: string;
    updateTime: string;
}

const TaskManagement: React.FC = () => {
    const [form] = Form.useForm();

    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [total, setTotal] = useState(0);

    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [processes, setProcesses] = useState<any[]>([]);
    const [robots, setRobots] = useState<any[]>([]);
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
    const [detailTaskId, setDetailTaskId] = useState<string | null>(null);

    // 获取任务列表
    const fetchTasks = async () => {
        setLoading(true);
        try {
            const response = await taskService.getTaskList({
                page: currentPage,
                pageSize: pageSize,
                ...form.getFieldsValue()
            });

            if (response.code === 100200 && response.data) {
                setTasks(response.data.records || []);
                setTotal(response.data.total || 0);
            } else {
                message.error('获取任务列表失败');
            }
        } catch (error) {
            console.error('Error fetching tasks:', error);
            message.error('获取任务列表失败，请稍后重试');
        } finally {
            setLoading(false);
        }
    };

    // 获取流程和机器人列表
    const fetchOptions = async () => {
        try {
            // 获取流程列表
            const processResponse = await processService.getProcessList({
                page: 1,
                pageSize: 100
            });
            if (processResponse.code === 100200 && processResponse.data) {
                const processList = processResponse.data.records || [];
                setProcesses(processList.map((process: any) => ({
                    value: process.id,
                    label: process.processName
                })));
            }

            // 获取机器人列表
            const robotResponse = await robotService.getRobotList({
                page: 1,
                pageSize: 100
            });
            if (robotResponse.code === 100200 && robotResponse.data) {
                const robotList = robotResponse.data.records || [];
                setRobots(robotList.map((robot: any) => ({
                    value: robot.id,
                    label: robot.robotName
                })));
            }
        } catch (error) {
            console.error('Error fetching options:', error);
        }
    };

    // 新建任务
    const handleCreateTask = () => {
        setSelectedTask(null);
        setIsEditModalVisible(true);
    };

    // 保存任务（实际调用API）
    const handleSaveTask = async (taskData: any) => {
        try {
            let response;

            if (selectedTask) {
                // 更新任务
                response = await taskService.updateTask(selectedTask.id.toString(), taskData);
            } else {
                // 新建任务
                response = await taskService.addTask(taskData);
            }

            if (response.code === 100200) {
                message.success(selectedTask ? '任务更新成功' : '任务创建成功');
                setIsEditModalVisible(false);
                fetchTasks();
            } else {
                message.error(response.msg || (selectedTask ? '更新任务失败' : '创建任务失败'));
            }
        } catch (error) {
            console.error('Error saving task:', error);
            message.error(selectedTask ? '更新任务失败，请稍后重试' : '创建任务失败，请稍后重试');
        }
    };

    // 删除任务
    const handleDeleteTask = async (taskId: number) => {
        try {
            const response = await taskService.deleteTask(taskId);
            if (response.code === 100200) {
                message.success('任务删除成功');
                fetchTasks();
            } else {
                message.error('删除任务失败');
            }
        } catch (error) {
            console.error('Error deleting task:', error);
            message.error('删除任务失败，请稍后重试');
        }
    };

    // 执行任务
    const handleExecuteTask = async (taskId: number) => {
        try {
            const response = await taskService.startTask(taskId.toString());
            if (response.code === 100200) {
                message.success('任务开始执行');
                fetchTasks(); // 刷新列表更新状态
            } else {
                message.error('执行任务失败');
            }
        } catch (error) {
            console.error('Error executing task:', error);
            message.error('执行任务失败，请稍后重试');
        }
    };

    // 初始化数据
    useEffect(() => {
        fetchTasks();
        fetchOptions();
    }, [currentPage, pageSize]);

    // 表格列配置
    const columns = [
        {
            title: '任务编码',
            dataIndex: 'taskCode',
            key: 'taskCode',
            width: 120,
        },
        {
            title: '任务名称',
            dataIndex: 'taskName',
            key: 'taskName',
            width: 150,
        },
        {
            title: '流程名称',
            dataIndex: 'processName',
            key: 'processName',
            width: 120,
        },
        {
            title: '机器人名称',
            dataIndex: 'robotName',
            key: 'robotName',
            width: 120,
        },
        {
            title: '任务状态',
            dataIndex: 'status',
            key: 'status',
            width: 100,
            render: (status: number, record: Task) => {
                let color = '';
                switch (status) {
                    case 0:
                    case 1:
                        color = 'blue';
                        break;
                    case 2:
                        color = 'green';
                        break;
                    case 3:
                        color = 'red';
                        break;
                    default:
                        color = 'gray';
                }
                return <Tag color={color}>{record.statusDesc || '未知'}</Tag>;
            },
        },
        {
            title: '创建时间',
            dataIndex: 'createTime',
            key: 'createTime',
            width: 160,
        },
        {
            title: '操作',
            key: 'action',
            width: 200,
            render: (_: any, record: Task) => (
                <Space size="small">
                    <Button
                        type="text"
                        size="small"
                        icon={<EyeOutlined />}
                        onClick={() => {
                            setDetailTaskId(record.id.toString());
                            setIsDetailModalVisible(true);
                        }}
                    >
                        详情
                    </Button>
                    <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => {
                            setSelectedTask(record);
                            setIsEditModalVisible(true);
                        }}
                    >
                        编辑
                    </Button>
                    <Popconfirm
                        title="确定删除这个任务吗？"
                        onConfirm={() => handleDeleteTask(record.id)}
                        okText="确定"
                        cancelText="取消"
                    >
                        <Button
                            type="text"
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                        >
                            删除
                        </Button>
                    </Popconfirm>
                    <Button
                        type="text"
                        size="small"
                        icon={<PlayCircleOutlined />}
                        onClick={() => handleExecuteTask(record.id)}
                    >
                        执行
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ padding: '16px' }}>
            <Card size="small">
                <div style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <Title level={5}>任务列表</Title>
                        <Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleCreateTask}>
                            新建任务
                        </Button>
                    </div>

                    <Form form={form} layout="inline" style={{ marginBottom: '16px' }}>
                        <Form.Item name="taskCode" label="任务编码">
                            <Input placeholder="任务编码" style={{ width: 120 }} size="small" />
                        </Form.Item>

                        <Form.Item name="status" label="任务状态">
                            <Select placeholder="请选择" style={{ width: 100 }} size="small">
                                <Option value="">全部</Option>
                                <Option value="0">待执行</Option>
                                <Option value="1">运行中</Option>
                                <Option value="2">已完成</Option>
                                <Option value="3">失败</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item>
                            <Space size="small">
                                <Button type="primary" size="small" icon={<SearchOutlined />} onClick={fetchTasks}>
                                    查询
                                </Button>
                                <Button size="small" icon={<ReloadOutlined />} onClick={() => form.resetFields()}>
                                    重置
                                </Button>
                            </Space>
                        </Form.Item>
                    </Form>
                </div>

                <Table
                    columns={columns}
                    dataSource={tasks}
                    rowKey="id"
                    loading={loading}
                    size="small"
                    pagination={{
                        current: currentPage,
                        pageSize: pageSize,
                        total: total,
                        showSizeChanger: true,
                        onChange: (page, size) => {
                            setCurrentPage(page);
                            setPageSize(size || 10);
                        }
                    }}
                />
            </Card>

            {/* 任务编辑模态框 */}
            <TaskEditModal
                visible={isEditModalVisible}
                onCancel={() => setIsEditModalVisible(false)}
                onSave={handleSaveTask}
                task={selectedTask}
                processes={processes}
                robots={robots}
            />

            {/* 任务详情模态框 */}
            <TaskDetailModal
                visible={isDetailModalVisible}
                taskId={detailTaskId}
                onClose={() => {
                    setIsDetailModalVisible(false);
                    setDetailTaskId(null);
                }}
            />
        </div>
    );
};

export default TaskManagement;