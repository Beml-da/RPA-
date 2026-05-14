// src/pages/Rpa/ProcessList.tsx
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'umi';
import {
    Card,
    Button,
    Input,
    Table,
    Tag,
    Space,
    message,
    Select,
    Pagination,
    Typography,
    Modal,
    Form,
    Radio,
} from 'antd';
import { PlusOutlined, SearchOutlined } from '@ant-design/icons';
import { processService } from '@/services/system';
import ProcessDesignModal from './ProcessDesign';

const { Text, Title } = Typography;
const { Option } = Select;

interface Process {
    id: string;
    processCode: string;
    processName: string;
    description: string;
    steps: number;
    status: number;
    createTime: string;
}

const ProcessList: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [editForm] = Form.useForm();

    const [processes, setProcesses] = useState<Process[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [total, setTotal] = useState(0);
    const [searchParams, setSearchParams] = useState({
        processName: '',
        processCode: '',
        status: '',
    });

    const [isAddModalVisible, setIsAddModalVisible] = useState(false);
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [isDesignModalVisible, setIsDesignModalVisible] = useState(false);
    const [selectedProcess, setSelectedProcess] = useState<Process | null>(null);

    // 监听URL参数，自动打开新增流程弹窗
    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const addProcessParam = searchParams.get('addProcess');

        if (addProcessParam === 'true') {
            // 自动打开新增流程弹窗
            handleAddProcess();

            // 清除URL参数，避免重复触发
            const newSearchParams = new URLSearchParams(searchParams);
            newSearchParams.delete('addProcess');
            navigate({
                pathname: location.pathname,
                search: newSearchParams.toString()
            }, { replace: true });
        }
    }, [location.search, navigate, location.pathname]);

    // 获取流程列表
    const fetchProcesses = async () => {
        setLoading(true);
        try {
            const response = await processService.getProcessList({
                page: currentPage,
                pageSize: pageSize,
                ...searchParams
            });

            if (response.code === 100200 && response.data) {
                // 处理流程数据
                const formattedProcesses = response.data.records.map((process: any) => ({
                    id: process.id.toString(),
                    processCode: process.processCode,
                    processName: process.processName,
                    description: process.description || '',
                    steps: process.stepCount || 0,
                    status: process.status,
                    createTime: process.createTime,
                }));
                setProcesses(formattedProcesses);
                setTotal(response.data.total || 0);
            } else {
                message.error('获取流程列表失败');
            }
        } catch (error) {
            console.error('Error fetching processes:', error);
            message.error('获取流程列表失败，请稍后重试');
        } finally {
            setLoading(false);
        }
    };

    // 搜索流程
    const handleSearch = () => {
        setCurrentPage(1);
        fetchProcesses();
    };

    // 重置搜索
    const handleReset = () => {
        setSearchParams({
            processName: '',
            processCode: '',
            status: '',
        });
        setCurrentPage(1);
        fetchProcesses();
    };

    // 分页变化
    const handlePageChange = (page: number, pageSize: number) => {
        setCurrentPage(page);
        setPageSize(pageSize);
    };

    // 打开新增流程Modal
    const handleAddProcess = () => {
        form.resetFields();
        setIsAddModalVisible(true);
    };

    // 关闭新增流程Modal
    const handleCancelAdd = () => {
        form.resetFields();
        setIsAddModalVisible(false);
    };

    // 打开编辑流程Modal
    const handleEditProcess = (process: Process) => {
        setSelectedProcess(process);
        editForm.setFieldsValue({
            processName: process.processName,
            description: process.description,
            status: process.status,
        });
        setIsEditModalVisible(true);
    };

    // 关闭编辑流程Modal
    const handleCancelEdit = () => {
        editForm.resetFields();
        setIsEditModalVisible(false);
        setSelectedProcess(null);
    };

    // 提交编辑流程
    const handleSubmitEdit = async (values: any) => {
        try {
            const response = await processService.updateProcess(selectedProcess!.id, {
                processName: values.processName,
                description: values.description,
                status: values.status,
            });
            console.log('Edit Process Response:', response);

            if (response.code === 100200) {
                message.success('编辑流程成功');
                setIsEditModalVisible(false);
                fetchProcesses();
            } else {
                message.error('编辑流程失败');
            }
        } catch (error) {
            console.error('Error editing process:', error);
            message.error('编辑流程失败，请稍后重试');
        }
    };

    // 提交新增流程
    const handleSubmitAdd = async (values: any) => {
        try {
            const response = await processService.addProcess({
                processCode: values.processCode,
                processName: values.processName,
                description: values.description,
                status: values.status,
            });
            console.log('Add Process Response:', response);

            if (response.code === 100200) {
                message.success('新增流程成功');
                setIsAddModalVisible(false);
                fetchProcesses(); // 重新获取流程列表
            } else {
                message.error('新增流程失败');
            }
        } catch (error) {
            console.error('Error adding process:', error);
            message.error('新增流程失败，请稍后重试');
        }
    };

    // 初始加载
    useEffect(() => {
        fetchProcesses();
    }, [currentPage, pageSize, searchParams]);

    // 打开流程设计Modal
    const handleDesignProcess = (process: Process) => {
        setSelectedProcess(process);
        setIsDesignModalVisible(true);
    };

    // 保存流程设计
    const handleSaveDesign = async (steps: any[]) => {
        try {
            // 这里可以调用API保存流程设计
            console.log('保存流程设计:', steps);
            message.success('流程设计保存成功');
            setIsDesignModalVisible(false);
            // 可以选择重新获取流程列表
            // fetchProcesses();
        } catch (error) {
            console.error('保存流程设计失败:', error);
            message.error('保存流程设计失败，请稍后重试');
        }
    };

    // 表格列配置
    const columns = [
        {
            title: '序号',
            key: 'index',
            render: (_: any, __: any, index: number) => (currentPage - 1) * pageSize + index + 1,
        },
        {
            title: '流程编码',
            dataIndex: 'processCode',
            key: 'processCode',
        },
        {
            title: '流程名称',
            dataIndex: 'processName',
            key: 'processName',
        },
        {
            title: '描述',
            dataIndex: 'description',
            key: 'description',
        },
        {
            title: '步骤数',
            dataIndex: 'steps',
            key: 'steps',
        },
        {
            title: '状态',
            dataIndex: 'status',
            key: 'status',
            render: (status: number) => (
                <Tag color={status === 1 ? 'green' : 'red'}>
                    {status === 1 ? '启用' : '禁用'}
                </Tag>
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
            render: (_: any, record: Process) => (
                <Space size="middle">
                    <a style={{ color: '#1890ff' }}>查看</a>
                    <a style={{ color: '#1890ff' }} onClick={() => handleEditProcess(record)}>编辑</a>
                    <a style={{ color: '#1890ff' }} onClick={() => handleDesignProcess(record)}>设计</a>
                    <a style={{ color: '#ff4d4f' }}>删除</a>
                </Space>
            ),
        },
    ];

    return (
        <div className="process-list-page" style={{ padding: '20px', fontSize: '14px', lineHeight: '1.5' }}>
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <Title level={4} style={{ margin: 0, color: '#333' }}>流程列表</Title>
                <Button type="primary" icon={<PlusOutlined />} style={{ fontSize: '14px', borderRadius: '4px' }} onClick={handleAddProcess}>新增流程</Button>
            </div>

            <div className="search-bar" style={{ marginBottom: 20, padding: '16px', backgroundColor: '#f5f5f5', borderRadius: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Text style={{ marginRight: '8px', color: '#666' }}>流程名称:</Text>
                        <Input
                            placeholder="请输入"
                            style={{ width: 200, fontSize: '14px', borderRadius: '4px' }}
                            value={searchParams.processName}
                            onChange={(e) => setSearchParams({ ...searchParams, processName: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Text style={{ marginRight: '8px', color: '#666' }}>流程编码:</Text>
                        <Input
                            placeholder="请输入"
                            style={{ width: 200, fontSize: '14px', borderRadius: '4px' }}
                            value={searchParams.processCode}
                            onChange={(e) => setSearchParams({ ...searchParams, processCode: e.target.value })}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Text style={{ marginRight: '8px', color: '#666' }}>状态:</Text>
                        <Select
                            placeholder="请选择"
                            style={{ width: 120, fontSize: '14px', borderRadius: '4px' }}
                            value={searchParams.status}
                            onChange={(value) => setSearchParams({ ...searchParams, status: value })}
                        >
                            <Option value="">请选择</Option>
                            <Option value="1">启用</Option>
                            <Option value="0">禁用</Option>
                        </Select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Button type="primary" onClick={handleSearch} style={{ fontSize: '14px', borderRadius: '4px' }}>
                            查询
                        </Button>
                        <Button onClick={handleReset} style={{ fontSize: '14px', borderRadius: '4px' }}>
                            重置
                        </Button>
                    </div>
                </div>
            </div>

            <Table
                columns={columns}
                dataSource={processes}
                rowKey="id"
                loading={loading}
                size="middle"
                style={{ fontSize: '14px', border: '1px solid #f0f0f0', borderRadius: '4px' }}
                pagination={{
                    current: currentPage,
                    pageSize: pageSize,
                    total: total,
                    onChange: handlePageChange,
                    showTotal: (total) => `Total ${total}/${pageSize}/page`,
                    showQuickJumper: true,
                    showSizeChanger: true,
                    pageSizeOptions: ['10', '20', '50'],
                    style: { fontSize: '14px', marginTop: '16px', textAlign: 'right' }
                }}
                rowClassName={() => 'table-row'}
            />

            {/* 新增流程Modal */}
            <Modal
                title="新增流程"
                open={isAddModalVisible}
                onCancel={handleCancelAdd}
                footer={null}
                width={500}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmitAdd}
                >
                    <Form.Item
                        name="processCode"
                        label="流程编码"
                        rules={[{ required: true, message: '请输入流程编码' }]}
                    >
                        <Input placeholder="如 PROCESS_001" style={{ fontSize: '14px' }} />
                    </Form.Item>
                    <Form.Item
                        name="processName"
                        label="流程名称"
                        rules={[{ required: true, message: '请输入流程名称' }]}
                    >
                        <Input placeholder="请输入流程名称" style={{ fontSize: '14px' }} />
                    </Form.Item>
                    <Form.Item
                        name="description"
                        label="描述"
                    >
                        <Input.TextArea placeholder="请输入流程描述" style={{ fontSize: '14px' }} rows={4} />
                    </Form.Item>
                    <Form.Item
                        name="status"
                        label="状态"
                        rules={[{ required: true, message: '请选择状态' }]}
                    >
                        <Radio.Group>
                            <Radio value={1}>启用</Radio>
                            <Radio value={0}>禁用</Radio>
                        </Radio.Group>
                    </Form.Item>
                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit">
                                保存
                            </Button>
                            <Button onClick={handleCancelAdd}>
                                取消
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* 编辑流程Modal */}
            <Modal
                title="编辑流程"
                open={isEditModalVisible}
                onCancel={handleCancelEdit}
                footer={null}
                width={500}
            >
                <Form
                    form={editForm}
                    layout="vertical"
                    onFinish={handleSubmitEdit}
                >
                    <Form.Item
                        name="processName"
                        label="流程名称"
                        rules={[{ required: true, message: '请输入流程名称' }]}
                    >
                        <Input placeholder="请输入流程名称" style={{ fontSize: '14px' }} />
                    </Form.Item>
                    <Form.Item
                        name="description"
                        label="描述"
                    >
                        <Input.TextArea placeholder="请输入流程描述" style={{ fontSize: '14px' }} rows={4} />
                    </Form.Item>
                    <Form.Item
                        name="status"
                        label="状态"
                        rules={[{ required: true, message: '请选择状态' }]}
                    >
                        <Radio.Group>
                            <Radio value={1}>启用</Radio>
                            <Radio value={0}>禁用</Radio>
                        </Radio.Group>
                    </Form.Item>
                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit">
                                保存
                            </Button>
                            <Button onClick={handleCancelEdit}>
                                取消
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>

            {/* 流程设计Modal */}
            <ProcessDesignModal
                visible={isDesignModalVisible}
                onCancel={() => setIsDesignModalVisible(false)}
                onSave={handleSaveDesign}
                initialSteps={[
                    { id: 1, stepName: '采集', stepType: 'Java/爬虫代码', scriptContent: '' },
                    { id: 2, stepName: '解析', stepType: 'Java/爬虫代码', scriptContent: '' },
                    { id: 3, stepName: '加工', stepType: 'Java/爬虫代码', scriptContent: '' },
                    { id: 4, stepName: '落库', stepType: 'Java/爬虫代码', scriptContent: '' }
                ]}
                processId={selectedProcess?.id || ''}
            />
        </div>
    );
};

export default ProcessList;