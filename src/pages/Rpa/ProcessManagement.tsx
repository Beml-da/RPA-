import React, { useState, useEffect } from 'react';
import {
    Table,
    Button,
    Space,
    message,
    Typography
} from 'antd';
import { EditOutlined, DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { taskService, processService, robotService } from '@/services/system';
import TaskEditModal from './TaskEditModal';

const { Title } = Typography;

interface Task {
    id: string;
    taskCode: string;
    taskName: string;
    processId: string;
    processName: string;
    robotId: string;
    robotName: string;
    taxNo: string;
    enterpriseName: string;
    priority: number;
    status: number;
    createTime: string;
    remark: string;
}

const TaskManagement: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [processes, setProcesses] = useState<{ value: string; label: string }[]>([]);
    const [robots, setRobots] = useState<{ value: string; label: string }[]>([]);

    // 获取任务列表
    const fetchTasks = async () => {
        setLoading(true);
        try {
            const response = await taskService.getTaskList({});
            if (response.code === 100200 && response.data) {
                setTasks(response.data.records || []);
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
            const processResponse = await processService.getProcessList({});
            if (processResponse.code === 100200 && processResponse.data) {
                const processList = processResponse.data.records || [];
                setProcesses(processList.map((process: any) => ({
                    value: process.id,
                    label: process.processName
                })));
            }

            // 获取机器人列表
            const robotResponse = await robotService.getRobotList({});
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

    // 编辑任务
    const handleEditTask = (task: Task) => {
        setSelectedTask(task);
        setIsEditModalVisible(true);
    };

    // 保存任务
    const handleSaveTask = async (task: Task) => {
        try {
            const response = await taskService.updateTask(task.id, task);
            if (response.code === 100200) {
                message.success('任务更新成功');
                setIsEditModalVisible(false);
                fetchTasks();
            } else {
                message.error('任务更新失败');
            }
        } catch (error) {
            console.error('Error updating task:', error);
            message.error('任务更新失败，请稍后重试');
        }
    };

    // 初始加载
    useEffect(() => {
        fetchTasks();
        fetchOptions();
    }, []);

    // 表格列配置
    const columns = [
        {
            title: '任务编码',
            dataIndex: 'taskCode',
            key: 'taskCode',
        },
        {
            title: '任务名称',
            dataIndex: 'taskName',
            key: 'taskName',
        },
        {
            title: '绑定流程',
            dataIndex: 'processName',
            key: 'processName',
        },
        {
            title: '绑定机器人',
            dataIndex: 'robotName',
            key: 'robotName',
        },
        {
            title: '纳税人识别号',
            dataIndex: 'taxNo',
            key: 'taxNo',
        },
        {
            title: '企业名称',
            dataIndex: 'enterpriseName',
            key: 'enterpriseName',
        },
        {
            title: '优先级',
            dataIndex: 'priority',
            key: 'priority',
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: number) => (
                <span>{status === 1 ? '运行中' : status === 2 ? '已完成' : '未开始'}</span>
            ),
        },
        {
            title: '创建时间',
            dataIndex: 'createTime',
            key: 'createTime',
        },
        {
            title: '操作',
            key: 'action',
            render: (_: any, record: Task) => (
                <Space size="middle">
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => handleEditTask(record)}
                    >
                        编辑
                    </Button>
                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                    >
                        删除
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <Title level={4}>任务管理</Title>
                <Button type="primary" icon={<PlusOutlined />}>
                    新增任务
                </Button>
            </div>

            <Table
                columns={columns}
                dataSource={tasks}
                rowKey="id"
                loading={loading}
                pagination={{
                    showTotal: (total) => `共 ${total} 条记录`,
                    showSizeChanger: true,
                    pageSizeOptions: ['10', '20', '50']
                }}
            />

            {/* 编辑任务模态框 */}
            {selectedTask && (
                <TaskEditModal
                    visible={isEditModalVisible}
                    onCancel={() => setIsEditModalVisible(false)}
                    onSave={handleSaveTask}
                    task={selectedTask}
                    processes={processes}
                    robots={robots}
                />
            )}
        </div>
    );
};

export default TaskManagement;