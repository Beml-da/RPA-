import React, { useState, useEffect } from 'react';
import {
    Modal,
    Button,
    Card,
    Input,
    Select,
    Space,
    message
} from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import Editor from '@monaco-editor/react';
import { processService } from '@/services/system';

// Monaco 样式：决定 token 颜色、光标、选中、滚动条等
import 'monaco-editor/min/vs/editor/editor.main.css';

// 语言贡献：把 tokenizer / 基础语言能力注册进 Monaco
import 'monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution';
import 'monaco-editor/esm/vs/basic-languages/python/python.contribution';
import 'monaco-editor/esm/vs/basic-languages/java/java.contribution';

// JS/TS 语言服务贡献：让 JavaScript 的提示/基础能力更完整
import 'monaco-editor/esm/vs/language/typescript/monaco.contribution';

const { Option } = Select;

interface Step {
    id: number;
    stepName: string;
    stepType: string;
    scriptContent: string;
}

interface ProcessDesignModalProps {
    visible: boolean;
    onCancel: () => void;
    onSave: (steps: Step[]) => void;
    initialSteps?: Step[];
    processId: string;
}

const ProcessDesignModal: React.FC<ProcessDesignModalProps> = ({
    visible,
    onCancel,
    onSave,
    initialSteps = [
        { id: 1, stepName: '采集', stepType: 'Java/爬虫代码', scriptContent: '' },
        { id: 2, stepName: '解析', stepType: 'Java/爬虫代码', scriptContent: '' },
        { id: 3, stepName: '加工', stepType: 'Java/爬虫代码', scriptContent: '' },
        { id: 4, stepName: '落库', stepType: 'Java/爬虫代码', scriptContent: '' }
    ],
    processId
}) => {
    const [steps, setSteps] = useState<Step[]>(initialSteps);
    const [activeStep, setActiveStep] = useState<Step>(initialSteps[0]);
    const [completionsReady, setCompletionsReady] = useState(false);
    const [loading, setLoading] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);

    // 当模态框打开且有processId时，获取流程详情
    useEffect(() => {
        if (visible && processId) {
            fetchProcessDetail();
        }
    }, [visible, processId]);

    const fetchProcessDetail = async () => {
        setDetailLoading(true);
        try {
            const response = await processService.getProcessDetail(processId);
            if (response.code === 100200 && response.data) {
                const processData = response.data;
                if (processData.steps && Array.isArray(processData.steps)) {
                    // 转换后端返回的步骤数据为前端格式
                    const convertedSteps = processData.steps.map((step: any, index: number) => ({
                        id: index + 1,
                        stepName: step.stepName || `步骤${index + 1}`,
                        stepType: step.stepType || 'Java/爬虫代码',
                        scriptContent: step.scriptContent || ''
                    }));
                    setSteps(convertedSteps);
                    if (convertedSteps.length > 0) {
                        setActiveStep(convertedSteps[0]);
                    }
                }
            }
        } catch (error) {
            console.error('获取流程详情失败:', error);
            message.error('获取流程详情失败，请稍后重试');
        } finally {
            setDetailLoading(false);
        }
    };

    const handleStepClick = (step: Step) => {
        setActiveStep(step);
    };

    const handleCodeChange = (scriptContent: string) => {
        const updatedSteps = steps.map(step =>
            step.id === activeStep.id ? { ...step, scriptContent } : step
        );
        setSteps(updatedSteps);
        setActiveStep({ ...activeStep, scriptContent });
    };

    const handleStepNameChange = (stepName: string) => {
        const updatedSteps = steps.map(step =>
            step.id === activeStep.id ? { ...step, stepName } : step
        );
        setSteps(updatedSteps);
        setActiveStep({ ...activeStep, stepName });
    };

    const handleStepTypeChange = (stepType: string) => {
        const updatedSteps = steps.map(step =>
            step.id === activeStep.id ? { ...step, stepType } : step
        );
        setSteps(updatedSteps);
        setActiveStep({ ...activeStep, stepType });
    };

    const handleSave = async () => {
        // 检查步骤名称是否为空
        const hasEmptyName = steps.some(step => !step.stepName.trim());
        if (hasEmptyName) {
            message.warning('请填写所有步骤的名称');
            return;
        }

        // 检查脚本类型是否为空
        const hasEmptyType = steps.some(step => !step.stepType || !step.stepType.trim());
        if (hasEmptyType) {
            message.warning('请选择所有步骤的脚本类型');
            return;
        }

        // 检查步骤代码是否为空
        const hasEmptyCode = steps.some(step => !step.scriptContent.trim());
        if (hasEmptyCode) {
            message.warning('请填写所有步骤的代码');
            return;
        }

        setLoading(true);
        try {
            // 转换步骤数据格式，移除 id 字段
            const designData = {
                steps: steps.map(step => ({
                    stepName: step.stepName,
                    stepType: step.stepType,
                    scriptContent: step.scriptContent
                }))
            };

            const response = await processService.saveDesign(processId, designData);
            if (response.code === 100200) {
                message.success('流程设计保存成功');
                onSave(steps);
            } else {
                message.error('流程设计保存失败');
            }
        } catch (error) {
            console.error('保存流程设计失败:', error);
            message.error('保存流程设计失败，请稍后重试');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteStep = (stepId: number) => {
        if (steps.length <= 1) {
            message.warning('至少保留一个步骤');
            return;
        }
        const updatedSteps = steps.filter(step => step.id !== stepId);
        setSteps(updatedSteps);
        if (activeStep.id === stepId) {
            setActiveStep(updatedSteps[0]);
        }
    };

    const handleAddStep = () => {
        const newStep: Step = {
            id: steps.length + 1,
            stepName: `步骤${steps.length + 1}`,
            stepType: 'Java/爬虫代码',
            scriptContent: ''
        };
        setSteps([...steps, newStep]);
        setActiveStep(newStep);
    };

    // 转换步骤类型为 Monaco 语言
    function toMonacoLanguage(type: string | undefined | null): 'java' | 'javascript' | 'python' {
        const t = (type || '').toLowerCase();
        if (t.includes('java')) return 'java';
        if (t.includes('javascript') || t.includes('js')) return 'javascript';
        if (t.includes('python') || t.includes('py')) return 'python';
        return 'java';
    }

    // 注册代码提示
    const registerRpaCompletions = (monaco: any) => {
        if (completionsReady) return;

        const mkItem = (label: string, insertText?: string) => ({
            label,
            kind: monaco.languages.CompletionItemKind.Variable,
            insertText: insertText ?? label,
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
        });

        const suggestions = [
            mkItem('taxNo'),
            mkItem('enterpriseName'),
            mkItem('baseUrl'),
            {
                label: 'console.log',
                kind: monaco.languages.CompletionItemKind.Function,
                insertText: 'console.log($1)',
                insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            },
            {
                label: 'return',
                kind: monaco.languages.CompletionItemKind.Keyword,
                insertText: 'return $1',
                insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            },
        ];

        const provide = () => ({ suggestions });

        ['javascript', 'typescript', 'java', 'python'].forEach((lang) => {
            monaco.languages.registerCompletionItemProvider(lang, {
                triggerCharacters: ['.', '_'],
                provideCompletionItems: provide,
            });
        });

        setCompletionsReady(true);
    };

    return (
        <Modal
            title="流程设计"
            open={visible}
            onCancel={onCancel}
            footer={null}
            width={800}
            loading={detailLoading}
        >
            <div style={{ marginBottom: 16 }}>
                <Space>
                    <Button type="primary" onClick={handleAddStep}>
                        添加步骤
                    </Button>
                    <Button onClick={handleSave} loading={loading}>
                        保存设计
                    </Button>
                </Space>
            </div>

            {/* 步骤列表 */}
            <div style={{ marginBottom: 24 }}>
                {steps.map((step, index) => (
                    <Card
                        key={step.id}
                        style={{
                            marginBottom: 12,
                            border: activeStep.id === step.id ? '2px solid #1890ff' : '1px solid #e8e8e8'
                        }}
                        onClick={() => handleStepClick(step)}
                        extra={
                            <Button
                                type="text"
                                danger
                                icon={<DeleteOutlined />}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteStep(step.id);
                                }}
                            />
                        }
                    >
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{
                                width: 24,
                                height: 24,
                                borderRadius: '50%',
                                backgroundColor: activeStep.id === step.id ? '#1890ff' : '#e8e8e8',
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: 12,
                                fontSize: 12
                            }}>
                                {index + 1}
                            </div>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 500, marginBottom: 4 }}>{step.stepName}</div>
                                <div style={{
                                    fontSize: 12,
                                    color: '#ff4d4f',
                                    marginBottom: 4
                                }}>
                                    {step.stepType}
                                </div>
                                <div style={{
                                    fontSize: 12,
                                    color: '#8c8c8c'
                                }}>
                                    {step.scriptContent ? '已填写代码' : '未填写代码'}
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            {/* 步骤配置 */}
            <Card title="步骤配置" style={{ marginTop: 24 }}>
                <div style={{ marginBottom: 16 }}>
                    <div style={{ marginBottom: 8, fontSize: 14, fontWeight: 500 }}>步骤名称</div>
                    <Input
                        value={activeStep.stepName}
                        onChange={(e) => handleStepNameChange(e.target.value)}
                    />
                </div>

                <div style={{ marginBottom: 16 }}>
                    <div style={{ marginBottom: 8, fontSize: 14, fontWeight: 500 }}>步骤类型</div>
                    <Select
                        style={{ width: '100%' }}
                        value={activeStep.stepType}
                        onChange={handleStepTypeChange}
                    >
                        <Option value="Java/爬虫代码">Java/爬虫代码</Option>
                        <Option value="数据处理">数据处理</Option>
                        <Option value="数据库操作">数据库操作</Option>
                    </Select>
                </div>

                <div style={{ marginBottom: 16 }}>
                    <div style={{ marginBottom: 8, fontSize: 14, fontWeight: 500 }}>{activeStep.stepType}</div>
                    {/* Monaco 必须有确定高度：外层定高，Editor 100% 填充最稳 */}
                    <div style={{ border: '1px solid #d9d9d9', borderRadius: 6, overflow: 'hidden', height: 320 }}>
                        <Editor
                            height="100%"
                            language={toMonacoLanguage(activeStep.stepType)}
                            theme="vs"
                            value={activeStep.scriptContent}
                            onChange={(val) => handleCodeChange(val ?? '')}
                            beforeMount={registerRpaCompletions}
                            options={{
                                minimap: { enabled: false },
                                fontSize: 13,
                                wordWrap: 'on',
                                automaticLayout: true,
                                lineNumbers: 'on',
                                quickSuggestions: true,
                                suggestOnTriggerCharacters: true,
                                tabCompletion: 'on',
                                wordBasedSuggestions: 'currentDocument',
                            }}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 24 }}>
                    <Space>
                        <Button onClick={onCancel}>取消</Button>
                        <Button type="primary" onClick={handleSave} loading={loading}>保存</Button>
                    </Space>
                </div>
            </Card>
        </Modal>
    );
};

export default ProcessDesignModal;