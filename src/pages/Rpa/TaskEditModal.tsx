import React from 'react';
import { Modal, Form, Input, Select, InputNumber } from 'antd';

const { Option } = Select;
const { TextArea } = Input;

interface TaskEditModalProps {
    visible: boolean;
    onCancel: () => void;
    onSave: (taskData: any) => void;
    task: any;
    processes: any[];
    robots: any[];
}

const TaskEditModal: React.FC<TaskEditModalProps> = ({
    visible,
    onCancel,
    onSave,
    task,
    processes,
    robots
}) => {
    const [form] = Form.useForm();

    return (
        <Modal
            title={task?.id ? '编辑任务' : '新建任务'}
            open={visible}
            onCancel={onCancel}
            onOk={() => {
                form.validateFields().then((values) => {
                    onSave(values);
                });
            }}
            width={600}
        >
            <Form
                form={form}
                layout="vertical"
                initialValues={task || {}}
            >
                <Form.Item
                    name="taskCode"
                    label="任务编码"
                    rules={[{ required: true, message: '请输入任务编码' }]}
                >
                    <Input placeholder="请输入任务编码" />
                </Form.Item>

                <Form.Item
                    name="taskName"
                    label="任务名称"
                    rules={[{ required: true, message: '请输入任务名称' }]}
                >
                    <Input placeholder="请输入任务名称" />
                </Form.Item>

                <Form.Item
                    name="processId"
                    label="流程"
                    rules={[{ required: true, message: '请选择流程' }]}
                >
                    <Select placeholder="请选择流程">
                        {processes.map(process => (
                            <Option key={process.value} value={process.value}>
                                {process.label}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    name="robotId"
                    label="机器人"
                    rules={[{ required: true, message: '请选择机器人' }]}
                >
                    <Select placeholder="请选择机器人">
                        {robots.map(robot => (
                            <Option key={robot.value} value={robot.value}>
                                {robot.label}
                            </Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item name="remark" label="备注">
                    <TextArea placeholder="请输入备注" rows={4} />
                </Form.Item>
            </Form>
        </Modal>
    );
};

export default TaskEditModal;