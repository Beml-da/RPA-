// src/pages/Rpa/SystemSettings.tsx
import React from 'react';
import {
    Typography,
    Card,
    Empty,
    Button,
} from 'antd';
import {
    SaveOutlined,
    ReloadOutlined,
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

const SystemSettings: React.FC = () => {
    return (
        <div className="system-settings-page">
            <div className="page-header">
                <Title level={4}>系统设置</Title>
                <Text type="secondary">配置RPA系统的各项参数</Text>
            </div>

            <Card className="settings-actions-card">
                <div className="card-header">
                    <Title level={5}>系统配置</Title>
                    <Button type="primary" icon={<SaveOutlined />}>
                        保存设置
                    </Button>
                </div>
                <div className="settings-content">
                    <Empty
                        description={
                            <Paragraph>
                                <Text strong>系统设置功能开发中</Text>
                                <br />
                                <Text type="secondary">
                                    此页面将包含系统配置、用户管理、权限设置等功能
                                </Text>
                            </Paragraph>
                        }
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                </div>
            </Card>

            <Card className="system-info-card" style={{ marginTop: 16 }}>
                <Title level={5}>系统信息</Title>
                <div className="info-content">
                    <Paragraph>
                        <Text strong>系统版本：</Text>
                        <Text>1.0.0</Text>
                    </Paragraph>
                    <Paragraph>
                        <Text strong>运行环境：</Text>
                        <Text>生产环境</Text>
                    </Paragraph>
                    <Paragraph>
                        <Text strong>上次更新：</Text>
                        <Text>2024-03-31 10:00:00</Text>
                    </Paragraph>
                    <Paragraph>
                        <Text strong>服务器状态：</Text>
                        <Text type="success">正常</Text>
                    </Paragraph>
                </div>
            </Card>
        </div>
    );
};

export default SystemSettings;