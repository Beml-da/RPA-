import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button, Table, Modal, Form, Input, Select, message, Pagination, Spin, Divider, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, PlusCircleOutlined, MinusCircleOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { indicatorService, taskService, quotaRuleService } from '@/services/system';
import './index.less';

const { Option } = Select;
const { TextArea } = Input;

// ==================== 指标计算部分 ====================

// 指标数据类型定义（匹配接口返回）
interface IndexItem {
    id: number;
    indicatorName: string;
    indicatorCode: string;
    indicatorLogic: string;
    taskId: number;
    taskName?: string;
    status?: number;
    createTime?: string;
    updateTime?: string;
}

// 任务选项类型
interface TaskOption {
    value: number;
    label: string;
}

// 任务列表接口返回类型
interface TaskListItem {
    id: number;
    taskCode: string;
    taskName: string;
    [key: string]: any;
}

// ==================== 指标审核部分 ====================

// 审核项数据类型
interface AuditItem {
    id: number;
    quotaName: string;
    indicatorCodes: string[];
    conditions?: string;
    quotaCalculation: string;
    resultVarName: string;
    calculatedResult?: string;
    outputTemplate: string;
    createTime?: string;
    updateTime?: string;
}

// 判断分支类型
interface LogicBranch {
    key: string;
    condition: string;
    comparator: string;
    value: string;
    operator?: string;
}

// ==================== 额度执行相关 ====================

// 任务选项类型（供执行时选择）
interface ExecuteTaskOption {
    value: number;
    label: string;
}


// ==================== 主组件 ====================

const IndexManagement: React.FC = () => {
    // ==================== 指标计算状态 ====================
    const [activeTab, setActiveTab] = useState<'calculation' | 'audit'>('calculation');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [form] = Form.useForm();
    const [data, setData] = useState<IndexItem[]>([]);
    const [total, setTotal] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);
    const [editingItem, setEditingItem] = useState<IndexItem | null>(null);
    const [loading, setLoading] = useState(false);
    const [taskOptions, setTaskOptions] = useState<TaskOption[]>([]);
    const [taskLoading, setTaskLoading] = useState(false);

    // ==================== 指标审核状态 ====================
    const [auditData, setAuditData] = useState<AuditItem[]>([]);
    const [auditTotal, setAuditTotal] = useState(0);
    const [auditCurrentPage, setAuditCurrentPage] = useState(1);
    const [auditLoading, setAuditLoading] = useState(false);
    const [isAuditModalVisible, setIsAuditModalVisible] = useState(false);
    const [auditForm] = Form.useForm();
    const [editingAuditItem, setEditingAuditItem] = useState<AuditItem | null>(null);
    const [indicatorOptions, setIndicatorOptions] = useState<{ value: string; label: string }[]>([]);
    const [logicBranches, setLogicBranches] = useState<LogicBranch[]>([]);

    // ==================== 额度执行状态 ====================
    const [isExecuteModalVisible, setIsExecuteModalVisible] = useState(false);
    const [executeTaskOptions, setExecuteTaskOptions] = useState<ExecuteTaskOption[]>([]);
    const [executeTaskLoading, setExecuteTaskLoading] = useState(false);
    const [executeLoading, setExecuteLoading] = useState(false);
    const [selectedAuditItem, setSelectedAuditItem] = useState<AuditItem | null>(null);

    // ==================== 指标计算方法 ====================

    // 加载指标列表
    const loadIndicatorList = useCallback(async () => {
        setLoading(true);
        try {
            const res: any = await indicatorService.getIndicatorList({
                page: currentPage,
                pageSize: pageSize,
            });
            if (res.code === 100200) {
                setData(res.data.records || []);
                setTotal(res.data.total || 0);
            } else {
                message.error(res.msg || '获取列表失败');
            }
        } catch (error) {
            console.error('加载指标列表失败:', error);
            message.error('加载数据失败');
        } finally {
            setLoading(false);
        }
    }, [currentPage, pageSize]);

    // 加载任务列表（用于数据来源下拉框）
    const loadTaskOptions = useCallback(async () => {
        setTaskLoading(true);
        try {
            const res: any = await taskService.getTaskList({
                page: 1,
                pageSize: 999,
            });
            if (res.code === 100200) {
                const tasks = res.data.records || [];
                const options: TaskOption[] = tasks.map((task: TaskListItem) => ({
                    value: task.id,
                    label: `${task.id}`,
                }));
                setTaskOptions(options);
            } else {
                console.error('获取任务列表失败:', res.msg);
            }
        } catch (error) {
            console.error('加载任务列表失败:', error);
        } finally {
            setTaskLoading(false);
        }
    }, []);

    // 初始加载
    useEffect(() => {
        if (activeTab === 'calculation') {
            loadIndicatorList();
        } else if (activeTab === 'audit') {
            loadAuditList();
        }
    }, [activeTab, loadIndicatorList]);

    // 表格列配置
    const columns = [
        {
            title: '序号',
            key: 'index',
            render: (_: any, __: any, index: number) => (currentPage - 1) * pageSize + index + 1,
            width: 60,
            align: 'center' as const,
        },
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 60,
            align: 'center' as const,
        },
        {
            title: '指标名称',
            dataIndex: 'indicatorName',
            key: 'indicatorName',
        },
        {
            title: '指标编码',
            dataIndex: 'indicatorCode',
            key: 'indicatorCode',
        },
        {
            title: '数据来源',
            dataIndex: 'taskId',
            key: 'taskId',
            align: 'center' as const,
            render: (text: number) => text,
        },
        {
            title: '指标逻辑',
            dataIndex: 'indicatorLogic',
            key: 'indicatorLogic',
            ellipsis: true,
        },
        {
            title: '操作',
            key: 'action',
            width: 120,
            align: 'center' as const,
            render: (_: any, record: IndexItem) => (
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <Button
                        type="link"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(record)}
                        style={{ padding: '0 4px', height: 'auto' }}
                    >
                        编辑
                    </Button>
                    <Button
                        type="link"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(record)}
                        style={{ padding: '0 4px', height: 'auto' }}
                    >
                        删除
                    </Button>
                </div>
            ),
        },
    ];

    // 打开新增模态框
    const handleAdd = async () => {
        setEditingItem(null);
        form.resetFields();
        await loadTaskOptions();
        setIsModalVisible(true);
    };

    // 编辑指标
    const handleEdit = async (record: IndexItem) => {
        setEditingItem(record);
        form.resetFields();
        await loadTaskOptions();
        form.setFieldsValue({
            indicatorName: record.indicatorName,
            indicatorCode: record.indicatorCode,
            indicatorLogic: record.indicatorLogic,
            taskId: record.taskId,
        });
        setIsModalVisible(true);
    };

    // 删除指标
    const handleDelete = (record: IndexItem) => {
        Modal.confirm({
            title: '确认删除',
            content: `确定要删除指标「${record.indicatorName}」吗？`,
            okText: '确定',
            cancelText: '取消',
            onOk: async () => {
                try {
                    const res: any = await indicatorService.deleteIndicator(record.id);
                    if (res.code === 100200) {
                        message.success('删除成功');
                        loadIndicatorList();
                    } else {
                        message.error(res.msg || '删除失败');
                    }
                } catch (error) {
                    console.error('删除指标失败:', error);
                    message.error('删除失败');
                }
            },
        });
    };

    // 保存指标
    const handleSave = async () => {
        try {
            const values = await form.validateFields();

            if (editingItem) {
                try {
                    const res: any = await indicatorService.updateIndicator(editingItem.id, {
                        indicatorName: values.indicatorName,
                        indicatorCode: values.indicatorCode,
                        indicatorLogic: values.indicatorLogic,
                        taskId: values.taskId,
                    });
                    if (res.code === 100200) {
                        message.success('更新成功');
                        setIsModalVisible(false);
                        loadIndicatorList();
                    } else {
                        message.error(res.msg || '更新失败');
                    }
                } catch (error) {
                    console.error('更新指标失败:', error);
                    message.error('更新失败');
                }
            } else {
                try {
                    const res: any = await indicatorService.addIndicator({
                        indicatorName: values.indicatorName,
                        indicatorCode: values.indicatorCode,
                        indicatorLogic: values.indicatorLogic,
                        taskId: values.taskId,
                    });
                    if (res.code === 100200) {
                        message.success('新增成功');
                        setIsModalVisible(false);
                        loadIndicatorList();
                    } else {
                        message.error(res.msg || '新增失败');
                    }
                } catch (error) {
                    console.error('新增指标失败:', error);
                    message.error('新增失败');
                }
            }
        } catch (error) {
            message.error('保存失败，请检查必填项');
        }
    };

    // 分页变化
    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    // ==================== 指标审核方法 ====================

    // 加载审核列表
    const loadAuditList = useCallback(async () => {
        setAuditLoading(true);
        try {
            const res: any = await quotaRuleService.getQuotaRuleList({
                page: auditCurrentPage,
                pageSize: pageSize,
            });
            if (res.code === 100200) {
                setAuditData(res.data.records || []);
                setAuditTotal(res.data.total || 0);
            }
            setAuditLoading(false);
        } catch (error) {
            console.error('加载审核列表失败:', error);
            message.error('加载数据失败');
            setAuditLoading(false);
        }
    }, [auditCurrentPage]);

    // 加载指标编码选项
    const loadIndicatorOptions = useCallback(async () => {
        try {
            const res: any = await indicatorService.getIndicatorList({ page: 1, pageSize: 999 });
            if (res.code === 100200) {
                const indicators = res.data.records || [];
                const options = indicators.map((item: IndexItem) => ({
                    value: item.indicatorCode,
                    label: `${item.indicatorCode} - ${item.indicatorName}`,
                }));
                setIndicatorOptions(options);
            }
        } catch (error) {
            console.error('加载指标编码失败:', error);
        }
    }, []);

    // 审核表格列配置
    const auditColumns = [
        {
            title: '序号',
            key: 'index',
            render: (_: any, __: any, index: number) => (auditCurrentPage - 1) * pageSize + index + 1,
            width: 60,
            align: 'center' as const,
        },
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 60,
            align: 'center' as const,
        },
        {
            title: '额度名称',
            dataIndex: 'quotaName',
            key: 'quotaName',
        },
        {
            title: '指标编码',
            dataIndex: 'indicatorCodes',
            key: 'indicatorCodes',
            render: (codes: string[]) => codes?.join(', ') || '-',
        },
        {
            title: '结果变量名称',
            dataIndex: 'resultVarName',
            key: 'resultVarName',
        },
        {
            title: '额度计算结果',
            dataIndex: 'calculatedResult',
            key: 'calculatedResult',
            render: (value: string) => (
                <span style={{ backgroundColor: '#52c41a', color: '#fff', padding: '2px 12px', borderRadius: '4px', display: 'inline-block' }}>
                    {value}
                </span>
            ),
        },
        {
            title: '输出数据模板',
            dataIndex: 'outputTemplate',
            key: 'outputTemplate',
            ellipsis: true,
        },
        {
            title: '操作',
            key: 'action',
            width: 180,
            align: 'center' as const,
            render: (_: any, record: AuditItem) => (
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <Button
                        type="link"
                        size="small"
                        icon={<PlayCircleOutlined />}
                        onClick={() => handleOpenExecuteModal(record)}
                        style={{ padding: '0 4px', height: 'auto' }}
                    >
                        执行
                    </Button>
                    <Button
                        type="link"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => handleEditAudit(record)}
                        style={{ padding: '0 4px', height: 'auto' }}
                    >
                        编辑
                    </Button>
                    <Popconfirm
                        title="确认删除"
                        description="确定要删除这条审核配置吗？"
                        onConfirm={() => handleDeleteAudit(record)}
                        okText="确定"
                        cancelText="取消"
                    >
                        <Button
                            type="link"
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                            style={{ padding: '0 4px', height: 'auto' }}
                        >
                            删除
                        </Button>
                    </Popconfirm>
                </div>
            ),
        },
    ];

    // 打开新增审核模态框
    const handleAddAudit = async () => {
        setEditingAuditItem(null);
        setLogicBranches([{ key: '1', condition: '', comparator: '>', value: '' }]);
        auditForm.resetFields();
        await loadIndicatorOptions();
        setIsAuditModalVisible(true);
    };

    // 编辑审核
    const handleEditAudit = async (record: AuditItem) => {
        setEditingAuditItem(record);
        // 解析判断逻辑为分支
        const branches = parseLogicToBranches(record.conditions || '');
        setLogicBranches(branches.length > 0 ? branches : [{ key: '1', condition: '', comparator: '>', value: '' }]);
        await loadIndicatorOptions();
        auditForm.setFieldsValue({
            quotaName: record.quotaName,
            indicatorCodes: record.indicatorCodes,
            calculationFormula: record.quotaCalculation,
            resultVarName: record.resultVarName,
            outputTemplate: record.outputTemplate,
        });
        setIsAuditModalVisible(true);
    };

    // 解析判断逻辑为分支数组
    const parseLogicToBranches = (logic: string): LogicBranch[] => {
        if (!logic) return [{ key: '1', condition: '', comparator: '>', value: '' }];
        // 解析：提取运算符、指标和阈值
        const operators = logic.match(/(&&|\|\|)/g) || [];
        const conditions = logic.split(/&&|\|\|/);
        return conditions.map((cond, idx) => ({
            key: String(idx + 1),
            condition: cond.trim(),
            comparator: '>',
            value: '',
            operator: idx > 0 ? operators[idx - 1] : undefined,
        }));
    };

    // 添加分支
    const addBranch = () => {
        const newBranch: LogicBranch = {
            key: String(Date.now()),
            condition: '',
            comparator: '>',
            value: '',
        };
        setLogicBranches([...logicBranches, newBranch]);
    };

    // 删除分支
    const removeBranch = (key: string) => {
        setLogicBranches(logicBranches.filter(b => b.key !== key));
    };

    // 更新分支
    const updateBranch = (key: string, field: keyof LogicBranch, val: string) => {
        setLogicBranches(logicBranches.map(b =>
            b.key === key ? { ...b, [field]: val } : b
        ));
    };

    // 构建判断逻辑
    const buildJudgeLogic = () => {
        const logic = logicBranches
            .filter(b => b.condition)
            .map(b => b.condition)
            .join(' && ');
        auditForm.setFieldsValue({ judgeLogic: logic });
        return logic;
    };

    // 保存审核配置
    const handleSaveAudit = async () => {
        try {
            const values = await auditForm.validateFields();
            const judgeLogic = buildJudgeLogic();

            const submitData = {
                quotaName: values.quotaName,
                indicatorCodes: values.indicatorCodes || [],
                conditions: judgeLogic,
                quotaCalculation: values.calculationFormula,
                resultVarName: values.resultVarName,
                outputTemplate: values.outputTemplate,
            };

            let res: any;
            if (editingAuditItem) {
                res = await quotaRuleService.updateQuotaRule(editingAuditItem.id, submitData);
            } else {
                res = await quotaRuleService.addQuotaRule(submitData);
            }

            if (res.code === 100200) {
                message.success(editingAuditItem ? '更新成功' : '新增成功');
                setIsAuditModalVisible(false);
                loadAuditList();
            } else {
                message.error(res.msg || '保存失败');
            }
        } catch (error) {
            console.error('保存审核配置失败:', error);
            message.error('保存失败，请检查必填项');
        }
    };

    // 删除审核
    const handleDeleteAudit = async (record: AuditItem) => {
        try {
            const res: any = await quotaRuleService.deleteQuotaRule(record.id);
            if (res.code === 100200) {
                message.success('删除成功');
                loadAuditList();
            } else {
                message.error(res.msg || '删除失败');
            }
        } catch (error) {
            console.error('删除审核配置失败:', error);
            message.error('删除失败');
        }
    };

    // 打开额度执行弹窗（选择任务）
    const handleOpenExecuteModal = async (record: AuditItem) => {
        setSelectedAuditItem(record);
        setExecuteTaskLoading(true);
        setIsExecuteModalVisible(true);
        try {
            const res: any = await taskService.getTaskList({ page: 1, pageSize: 999 });
            if (res.code === 100200) {
                const tasks = res.data.records || [];
                const options: ExecuteTaskOption[] = tasks.map((task: TaskListItem) => ({
                    value: task.id,
                    label: `${task.id}`,
                }));
                setExecuteTaskOptions(options);
            }
        } catch (error) {
            console.error('加载任务列表失败:', error);
        } finally {
            setExecuteTaskLoading(false);
        }
    };

    // 确认执行额度计算
    const handleConfirmExecute = async (taskId: number) => {
        if (!selectedAuditItem) return;
        setExecuteLoading(true);
        try {
            const res: any = await quotaRuleService.executeQuotaRule(selectedAuditItem.id, taskId);
            if (res.code === 100200) {
                message.success('执行成功');
                setIsExecuteModalVisible(false);
                loadAuditList();
            } else {
                message.error(res.msg || '执行失败');
            }
        } catch (error) {
            console.error('执行额度计算失败:', error);
            message.error('执行失败');
        } finally {
            setExecuteLoading(false);
        }
    };

    // 审核分页变化
    const handleAuditPageChange = (page: number) => {
        setAuditCurrentPage(page);
    };

    // ==================== 渲染 ====================

    return (
        <div className="indexManagementContainer">
            <div style={{ display: 'flex', gap: '20px', height: '100%' }}>
                {/* 左侧菜单 */}
                <div className="leftMenuContainer">
                    <div className="menuHeader">指标管理</div>
                    <button
                        className={`menuItem ${activeTab === 'calculation' ? 'active' : ''}`}
                        onClick={() => setActiveTab('calculation')}
                    >
                        指标计算
                    </button>
                    <button
                        className={`menuItem ${activeTab === 'audit' ? 'active' : ''}`}
                        onClick={() => setActiveTab('audit')}
                    >
                        指标审核
                    </button>
                </div>

                {/* 右侧主内容区 */}
                <div className="mainContent" style={{ flex: 1 }}>
                    <Card
                        title={
                            <span style={{ fontSize: '16px', fontWeight: 500 }}>
                                {activeTab === 'calculation' ? '指标计算' : '指标审核'}
                            </span>
                        }
                        extra={
                            activeTab === 'calculation' ? (
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={handleAdd}
                                    style={{ borderRadius: '4px' }}
                                >
                                    新增指标
                                </Button>
                            ) : (
                                <Button
                                    type="primary"
                                    icon={<PlusOutlined />}
                                    onClick={handleAddAudit}
                                    style={{ borderRadius: '4px' }}
                                >
                                    新增审核
                                </Button>
                            )
                        }
                        style={{ borderRadius: '8px', height: '100%' }}
                        styles={{ body: { padding: 0, display: 'flex', flexDirection: 'column', height: 'calc(100% - 57px)' } }}
                    >
                        {activeTab === 'calculation' ? (
                            <>
                                {/* 数据表格 */}
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <Spin spinning={loading}>
                                        <Table
                                            columns={columns}
                                            dataSource={data}
                                            rowKey="id"
                                            pagination={false}
                                            bordered
                                            size="middle"
                                            className="indexTable"
                                            style={{ width: '100%' }}
                                        />
                                    </Spin>
                                </div>
                                {/* 分页组件 */}
                                <div className="paginationArea">
                                    <span className="totalText">
                                        共 {total} 条
                                    </span>
                                    <Pagination
                                        current={currentPage}
                                        pageSize={pageSize}
                                        total={total}
                                        onChange={handlePageChange}
                                        showSizeChanger={false}
                                        showQuickJumper
                                        showTotal={(t) => `共 ${t} 条`}
                                    />
                                </div>
                            </>
                        ) : (
                            <>
                                {/* 审核数据表格 */}
                                <div style={{ flex: 1, overflow: 'hidden' }}>
                                    <Spin spinning={auditLoading}>
                                        <Table
                                            columns={auditColumns}
                                            dataSource={auditData}
                                            rowKey="id"
                                            pagination={false}
                                            bordered
                                            size="middle"
                                            className="indexTable"
                                            style={{ width: '100%' }}
                                        />
                                    </Spin>
                                </div>
                                {/* 分页组件 */}
                                <div className="paginationArea">
                                    <span className="totalText">
                                        共 {auditTotal} 条
                                    </span>
                                    <Pagination
                                        current={auditCurrentPage}
                                        pageSize={pageSize}
                                        total={auditTotal}
                                        onChange={handleAuditPageChange}
                                        showSizeChanger={false}
                                        showQuickJumper
                                        showTotal={(t) => `共 ${t} 条`}
                                    />
                                </div>
                            </>
                        )}
                    </Card>
                </div>
            </div>

            {/* 新增/编辑指标模态框 */}
            <Modal
                title={editingItem ? '编辑指标' : '新增指标'}
                open={isModalVisible}
                onOk={handleSave}
                onCancel={() => setIsModalVisible(false)}
                width={560}
                destroyOnClose
                maskClosable={false}
                okText="确定"
                cancelText="取消"
            >
                <Spin spinning={taskLoading} tip="加载任务中...">
                    <Form form={form} layout="vertical" preserve={false}>
                        <Form.Item
                            name="indicatorName"
                            label="指标名称"
                            rules={[{ required: true, message: '请输入指标名称' }]}
                        >
                            <Input placeholder="请输入指标名称" maxLength={50} />
                        </Form.Item>
                        <Form.Item
                            name="indicatorCode"
                            label="指标编码"
                            rules={[{ required: true, message: '请输入指标编码' }]}
                        >
                            <Input placeholder="请输入指标编码" maxLength={50} disabled={!!editingItem} />
                        </Form.Item>
                        <Form.Item
                            name="indicatorLogic"
                            label="指标逻辑"
                            rules={[{ required: true, message: '请输入指标逻辑' }]}
                        >
                            <TextArea
                                placeholder="请输入指标逻辑"
                                rows={4}
                                maxLength={200}
                                showCount
                            />
                        </Form.Item>
                        <Form.Item
                            name="taskId"
                            label="数据来源"
                            rules={[{ required: true, message: '请选择数据来源' }]}
                        >
                            <Select placeholder="请选择数据来源" loading={taskLoading}>
                                {taskOptions.map(option => (
                                    <Option key={option.value} value={option.value}>
                                        {option.label}
                                    </Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </Form>
                </Spin>
            </Modal>

            {/* 新增/编辑审核模态框 */}
            <Modal
                title={editingAuditItem ? '编辑审核配置' : '新增审核配置'}
                open={isAuditModalVisible}
                onOk={handleSaveAudit}
                onCancel={() => setIsAuditModalVisible(false)}
                width={600}
                destroyOnClose
                maskClosable={false}
                okText="确定"
                cancelText="取消"
            >
                <Form form={auditForm} layout="vertical" preserve={false}>
                    <Form.Item
                        name="quotaName"
                        label="额度名称"
                        rules={[{ required: true, message: '请输入额度名称' }]}
                    >
                        <Input placeholder="请输入额度名称" maxLength={100} />
                    </Form.Item>

                    <Form.Item
                        name="indicatorCodes"
                        label="指标编码"
                        rules={[{ required: true, message: '请选择指标编码' }]}
                    >
                        <Select
                            mode="multiple"
                            placeholder="请选择指标编码"
                            allowClear
                        >
                            {indicatorOptions.map(opt => (
                                <Option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <div style={{ marginBottom: 24 }}>
                        <div style={{ marginBottom: 8, color: 'rgba(0,0,0,0.85)', fontWeight: 400 }}>
                            判断逻辑
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {logicBranches.map((branch, index) => (
                                <div key={branch.key} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                    {index > 0 && (
                                        <Select
                                            value={branch.operator}
                                            onChange={(val) => updateBranch(branch.key, 'operator', val)}
                                            style={{ width: 60 }}
                                        >
                                            <Option value="&&">且</Option>
                                            <Option value="||">或</Option>
                                        </Select>
                                    )}
                                    <Input
                                        placeholder=""
                                        value={branch.condition}
                                        onChange={(e) => updateBranch(branch.key, 'condition', e.target.value)}
                                        style={{ flex: 1 }}
                                    />
                                    {logicBranches.length > 1 && (
                                        <Button
                                            type="text"
                                            danger
                                            size="small"
                                            onClick={() => removeBranch(branch.key)}
                                            icon={<MinusCircleOutlined />}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                        <Button
                            type="link"
                            icon={<PlusCircleOutlined />}
                            onClick={addBranch}
                            size="small"
                            style={{ marginTop: 8, padding: 0 }}
                        >
                            添加条件
                        </Button>
                    </div>

                    <Form.Item
                        name="calculationFormula"
                        label="额度计算"
                        rules={[{ required: true, message: '请输入额度计算公式' }]}
                    >
                        <TextArea
                            placeholder="请输入额度计算公式"
                            rows={2}
                            maxLength={500}
                        />
                    </Form.Item>

                    <Form.Item
                        name="resultVarName"
                        label="结果变量名称"
                        rules={[{ required: true, message: '请输入结果变量名称' }]}
                    >
                        <Input placeholder="请输入结果变量名称" />
                    </Form.Item>

                    <Form.Item
                        name="outputTemplate"
                        label="输出数据模板"
                        rules={[{ required: true, message: '请输入输出数据模板' }]}
                    >
                        <TextArea
                            placeholder='请输入输出数据模板，使用 ${变量名} 引用变量'
                            rows={2}
                            maxLength={1000}
                        />
                    </Form.Item>
                </Form>
            </Modal>

            {/* 选择任务并执行额度计算 */}
            <Modal
                title="选择数据来源"
                open={isExecuteModalVisible}
                onCancel={() => setIsExecuteModalVisible(false)}
                footer={null}
                width={400}
                destroyOnClose
                maskClosable={false}
            >
                <Spin spinning={executeTaskLoading} tip="加载任务中...">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div style={{ color: 'rgba(0,0,0,0.65)', fontSize: 14 }}>
                            请选择执行额度计算的数据来源任务：
                        </div>
                        <Select
                            placeholder="请选择数据来源"
                            style={{ width: '100%' }}
                            loading={executeTaskLoading}
                            onChange={(val) => {
                                if (val !== undefined) {
                                    handleConfirmExecute(val);
                                }
                            }}
                        >
                            {executeTaskOptions.map(opt => (
                                <Option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </Option>
                            ))}
                        </Select>
                    </div>
                </Spin>
            </Modal>
        </div>
    );
};

export default IndexManagement;
