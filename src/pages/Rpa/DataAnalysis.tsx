// src/pages/Rpa/DataAnalysis.tsx
import React from 'react';
import {
    Typography,
    Card,
    Empty,
    Button,
} from 'antd';
import {
    LineChartOutlined,
    DownloadOutlined,
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;

const DataAnalysis: React.FC = () => {
    return (
        <div className="data-analysis-page">
            <div className="page-header">
                <Title level={4}>数据分析</Title>
                <Text type="secondary">分析RPA运行数据和性能指标</Text>
            </div>

            <Card className="analysis-actions-card">
                <div className="card-header">
                    <Title level={5}>数据分析</Title>
                    <Button icon={<DownloadOutlined />}>
                        导出报告
                    </Button>
                </div>
                <div className="analysis-content">
                    <Empty
                        description={
                            <Paragraph>
                                <Text strong>数据分析功能开发中</Text>
                                <br />
                                <Text type="secondary">
                                    此页面将包含运行统计、性能分析、趋势图表等功能
                                </Text>
                            </Paragraph>
                        }
                        image={Empty.PRESENTED_IMAGE_SIMPLE}
                    />
                </div>
            </Card>

            <Card className="analysis-stats-card" style={{ marginTop: 16 }}>
                <Title level={5}>关键指标</Title>
                <div className="stats-content">
                    <Paragraph>
                        <Text strong>总体成功率：</Text>
                        <Text>98.7%</Text>
                    </Paragraph>
                    <Paragraph>
                        <Text strong>平均执行时间：</Text>
                        <Text>32秒</Text>
                    </Paragraph>
                    <Paragraph>
                        <Text strong>每日执行量：</Text>
                        <Text>12,547</Text>
                    </Paragraph>
                    <Paragraph>
                        <Text strong>资源利用率：</Text>
                        <Text>78%</Text>
                    </Paragraph>
                </div>
            </Card>
        </div>
    );
};

export default DataAnalysis;