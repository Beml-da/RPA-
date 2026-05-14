// src/pages/Rpa/TaskDetail.tsx
import React, { useState, useEffect } from 'react';
import { Card, Descriptions, Tag, message, Spin, Modal } from 'antd';
import { taskService } from '@/services/system';

// 任务详情接口
export interface TaskDetailVO {
    id: string;
    taskCode: string;
    taskName: string;
    taxNo: string;
    enterpriseName: string;
    processCode: string;
    robotCode: string;
    status: number;
    statusDesc: string;
    createTime: string;
    startTime: string;
    endTime: string;
    remark: string;
    executionRecords?: Array<{
        startTime: string;
        endTime: string;
        duration: string;
        errorMessage: string;
    }>;
}

interface TaskDetailModalProps {
    visible: boolean;
    taskId: string | null;
    onClose: () => void;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ visible, taskId, onClose }) => {
    const [taskDetail, setTaskDetail] = useState<TaskDetailVO | null>(null);
    const [loading, setLoading] = useState(false);

    // 状态映射
    const statusMap: Record<number, { text: string; color: string }> = {
        0: { text: '待执行', color: 'blue' },
        1: { text: '执行中', color: 'blue' },
        2: { text: '成功', color: 'green' },
        3: { text: '失败', color: 'red' },
    };

    // 获取任务详情
    const fetchTaskDetail = async () => {
        if (!taskId) return;

        setLoading(true);
        try {
            const response = await taskService.getTaskDetail(taskId);
            if (response.code === 100200) {
                setTaskDetail(response.data);
            } else {
                message.error('获取任务详情失败');
            }
        } catch (error) {
            console.error('获取任务详情失败:', error);
            message.error('获取任务详情失败');
        } finally {
            setLoading(false);
        }
    };

    // 监听 taskId 变化，加载详情
    useEffect(() => {
        if (visible && taskId) {
            fetchTaskDetail();
        } else if (!visible) {
            setTaskDetail(null);
        }
    }, [visible, taskId]);

    // 处理模态框关闭
    const handleClose = () => {
        setTaskDetail(null);
        onClose();
    };

    return (
        <Modal
            title="任务详情"
            open={visible}
            onCancel={handleClose}
            footer={null}
            width={800}
            destroyOnClose
        >
            {loading ? (
                <div style={{ padding: 60, textAlign: 'center' }}>
                    <Spin size="large" tip="加载中..." />
                </div>
            ) : !taskDetail ? (
                <p style={{ padding: 20, textAlign: 'center' }}>任务不存在或已被删除</p>
            ) : (
                <>
                    {/* 基本信息 */}
                    <Card title="基本信息" style={{ marginBottom: 16 }}>
                        <Descriptions bordered column={2}>
                            <Descriptions.Item label="任务编码">{taskDetail.taskCode}</Descriptions.Item>
                            <Descriptions.Item label="任务名称">{taskDetail.taskName}</Descriptions.Item>
                            <Descriptions.Item label="纳税人识别号">{taskDetail.taxNo}</Descriptions.Item>
                            <Descriptions.Item label="企业名称">{taskDetail.enterpriseName}</Descriptions.Item>
                            <Descriptions.Item label="流程编码">{taskDetail.processCode}</Descriptions.Item>
                            <Descriptions.Item label="机器人编码">{taskDetail.robotCode}</Descriptions.Item>
                            <Descriptions.Item label="任务状态">
                                <Tag color={statusMap[taskDetail.status]?.color || 'gray'}>
                                    {taskDetail.statusDesc || statusMap[taskDetail.status]?.text || '未知'}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="创建时间">{taskDetail.createTime}</Descriptions.Item>
                            <Descriptions.Item label="开始时间">{taskDetail.startTime || '-'}</Descriptions.Item>
                            <Descriptions.Item label="结束时间">{taskDetail.endTime || '-'}</Descriptions.Item>
                        </Descriptions>
                    </Card>

                    {/* 执行记录 */}
                    <Card title="执行记录" style={{ marginBottom: 16 }}>
                        <Descriptions bordered column={2}>
                            <Descriptions.Item label="开始时间">
                                {taskDetail.executionRecords?.[0]?.startTime || taskDetail.startTime || '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="结束时间">
                                {taskDetail.executionRecords?.[0]?.endTime || taskDetail.endTime || '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="执行时长">
                                {taskDetail.executionRecords?.[0]?.duration || '-'}
                            </Descriptions.Item>
                            <Descriptions.Item label="错误信息">
                                {taskDetail.executionRecords?.[0]?.errorMessage || '-'}
                            </Descriptions.Item>
                        </Descriptions>
                    </Card>

                    {/* 备注 */}
                    <Card title="备注">
                        <p>{taskDetail.remark || '-'}</p>
                    </Card>
                </>
            )}
        </Modal>
    );
};

export default TaskDetailModal;
