import React, { useState } from 'react';
import { Card, Button, Table, Modal, Form, Input, Select, message, Pagination } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const { Option } = Select;

// 指标数据类型定义
interface IndexItem {
    id: string;
    indexName: string;
    indexCode: string;
    taskId: string;
    indexLogic: string;
}

// 模拟数据（与图中一致）
const mockData: IndexItem[] = [
    { id: '1', indexName: '企业税负率', indexCode: 'TAX_RATE', taskId: '1001', indexLogic: '应纳税额/营业收入*100%' },
    { id: '2', indexName: '利润率', indexCode: 'PROFIT_RATE', taskId: '1002', indexLogic: '净利润/营业收入*100%' },
    { id: '3', indexName: '资产负债率', indexCode: 'ASSET_DEBT_RATIO', taskId: '1003', indexLogic: '负债总额/资产总额*100%' },
    { id: '4', indexName: '流动比率', indexCode: 'CURRENT_RATIO', taskId: '1001', indexLogic: '流动资产/流动负债' },
    { id: '5', indexName: '应收账款周转率', indexCode: 'AR_TURNOVER', taskId: '1004', indexLogic: '营业收入/平均应收账款' },
];

// 任务ID选项（数据来源）
const taskOptions = [
    { value: '1001', label: '任务1001' },
    { value: '1002', label: '任务1002' },
    { value: '1003', label: '任务1003' },
    { value: '1004', label: '任务1004' },
];

const IndexManagement: React.FC = () => {
    // 状态管理
    const [activeTab, setActiveTab] = useState<'calculation' | 'audit'>('calculation');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [data, setData] = useState<IndexItem[]>(mockData);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const [editingItem, setEditingItem] = useState<IndexItem | null>(null);

    // 表格列配置（与图中一致）
    const columns = [
        {
            title: '序号',
            key: 'index',
            render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
            width: 60,
        },
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 50,
        },
        {
            title: '指标名称',
            dataIndex: 'indexName',
            key: 'indexName',
            width: 120,
        },
        {
            title: '指标编码',
            dataIndex: 'indexCode',
            key: 'indexCode',
            width: 140,
        },
        {
            title: '任务ID',
            dataIndex: 'taskId',
            key: 'taskId',
            width: 80,
        },
        {
            title: '指标逻辑',
            dataIndex: 'indexLogic',
            key: 'indexLogic',
            ellipsis: true,
        },
        {
            title: '操作',
            key: 'action',
            width: 120,
            render: (_, record) => (
                <div style={{ display: 'flex', gap: '12px' }}>
                    <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                        style={{ color: '#1890ff' }}
                    >
                        编辑
                    </Button>
                    <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(record)}
                    >
                        删除
                    </Button>
                </div>
            ),
        },
    ];

    // 打开新增模态框
    const handleAdd = () => {
        setEditingItem(null);
        form.resetFields();
        setIsModalVisible(true);
    };

    // 编辑指标
    const handleEdit = (record: IndexItem) => {
        setEditingItem(record);
        form.setFieldsValue({
            indexName: record.indexName,
            indexCode: record.indexCode,
            indexLogic: record.indexLogic,
            taskId: record.taskId,
        });
        setIsModalVisible(true);
    };

    // 删除指标
    const handleDelete = (record: IndexItem) => {
        setData(data.filter(item => item.id !== record.id));
        message.success('删除成功');
    };

    // 保存指标
    const handleSave = async () => {
        try {
            const values = await form.validateFields();

            if (editingItem) {
                // 更新现有指标
                setData(data.map(item => item.id === editingItem.id ? { ...item, ...values } : item));
                message.success('更新成功');
            } else {
                // 新增指标
                const newItem: IndexItem = {
                    ...values,
                    id: String(Date.now()),
                };
                setData([...data, newItem]);
                message.success('新增成功');
            }
            setIsModalVisible(false);
        } catch (error) {
            message.error('保存失败，请检查必填项');
        }
    };

    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f0f2f5', padding: '24px' }}>
            {/* 整体布局：左侧导航 + 右侧内容 */}
            <div style={{ display: 'flex', gap: '24px' }}>

                {/* 左侧导航栏 */}
                <div style={{ width: '180px', backgroundColor: '#fff', borderRadius: '8px', padding: '8px' }}>
                    {/* 导航标题 */}
                    <div style={{
                        padding: '12px 16px',
                        fontSize: '14px',
                        fontWeight: '600',
                        color: '#1f1f1f',
                        borderBottom: '1px solid #f0f0f0'
                    }}>
                        指标管理
                    </div>
                    {/* 子菜单 */}
                    <div style={{ marginTop: '8px' }}>
                        <Button
                            type={activeTab === 'calculation' ? 'primary' : 'default'}
                            block
                            onClick={() => setActiveTab('calculation')}
                            style={{
                                marginBottom: '4px',
                                borderRadius: '4px',
                                textAlign: 'left',
                                paddingLeft: '20px'
                            }}
                        >
                            指标计算
                        </Button>
                        <Button
                            type={activeTab === 'audit' ? 'primary' : 'default'}
                            block
                            onClick={() => setActiveTab('audit')}
                            style={{
                                borderRadius: '4px',
                                textAlign: 'left',
                                paddingLeft: '20px'
                            }}
                        >
                            指标审核
                        </Button>
                    </div>
                </div>

                {/* 右侧主内容区 */}
                <div style={{ flex: 1 }}>
                    {/* 指标计算页面 */}
                    {activeTab === 'calculation' ? (
                        <Card
                            title="指标计算"
                            extra={
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={handleAdd}
                                    style={{ borderRadius: '4px' }}
                                >
                                    新增指标
                                </Button>
                            }
                            style={{ borderRadius: '8px' }}
                        >
                            {/* 数据表格 */}
                            <Table
                                columns={columns}
                                dataSource={data}
                                rowKey="id"
                                pagination={false}
                                bordered
                                size="middle"
                            />
                            {/* 分页组件 */}
                            <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: '#666', fontSize: '14px' }}>
                                    Total {data.length}
                                </span>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <span style={{ color: '#666', fontSize: '14px' }}>
                                        {pageSize}/page
                                    </span>
                                    <Pagination
                                        current={currentPage}
                                        pageSize={pageSize}
                                        total={data.length}
                                        onChange={(page) => setCurrentPage(page)}
                                        showSizeChanger={false}
                                        showQuickJumper
                                    />
                                </div>
                            </div>
                        </Card>
                    ) : (
                        /* 指标审核页面 */
                        <Card title="指标审核" style={{ borderRadius: '8px' }}>
                            <div style={{ textAlign: 'center', padding: '100px 0', color: '#999' }}>
                                暂无审核数据
                            </div>
                        </Card>
                    )}
                </div>
            </div>

            {/* 新增/编辑指标模态框（与图二一致） */}
            <Modal
                title={editingItem ? '编辑指标' : '新增指标'}
                open={isModalVisible}
                onOk={handleSave}
                onCancel={() => setIsModalVisible(false)}
                width={600}
                footer={[
                    <Button key="back" onClick={() => setIsModalVisible(false)}>
                        取消
                    </Button>,
                    <Button key="submit" type="primary" onClick={handleSave}>
                        确定
                    </Button>,
                ]}
            >
                <Form form={form} layout="vertical">
                    {/* 指标名称 */}
                    <Form.Item
                        name="indexName"
                        label={<span><span style={{ color: '#ff4d4f' }}>*</span>指标名称</span>}
                        rules={[{ required: true, message: '请输入指标名称' }]}
                    >
                        <Input placeholder="请输入指标名称" />
                    </Form.Item>
                    {/* 指标编码 */}
                    <Form.Item
                        name="indexCode"
                        label={<span><span style={{ color: '#ff4d4f' }}>*</span>指标编码</span>}
                        rules={[{ required: true, message: '请输入指标编码' }]}
                    >
                        <Input placeholder="请输入指标编码" />
                    </Form.Item>
                    {/* 指标逻辑 */}
                    <Form.Item
                        name="indexLogic"
                        label={<span><span style={{ color: '#ff4d4f' }}>*</span>指标逻辑</span>}
                        rules={[{ required: true, message: '请输入指标逻辑' }]}
                    >
                        <Input.TextArea placeholder="请输入指标逻辑" rows={4} />
                    </Form.Item>
                    {/* 数据来源（任务ID） */}
                    <Form.Item
                        name="taskId"
                        label={<span><span style={{ color: '#ff4d4f' }}>*</span>数据来源</span>}
                        rules={[{ required: true, message: '请选择任务ID' }]}
                    >
                        <Select placeholder="请选择任务ID">
                            {taskOptions.map(option => (
                                <Option key={option.value} value={option.value}>
                                    {option.label}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default IndexManagement;