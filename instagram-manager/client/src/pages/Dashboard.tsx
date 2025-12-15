import React from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Progress, Typography } from 'antd';
import styled from 'styled-components';
import {
    UserOutlined,
    UnorderedListOutlined,
    PictureOutlined,
    HeartOutlined,
    BarChartOutlined
} from '@ant-design/icons';

const { Title, Text } = Typography;

const DashboardContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 48px; /* space-y-12 equivalent */
`;

const HeaderSection = styled.div`
  /* No specific styles needed if just a wrapper, but good for future extensibility */
`;

const ChartPlaceholder = styled.div`
  height: 256px; /* h-64 */
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f9fafb; /* bg-gray-50 */
  border-radius: 8px;
  border: 1px dashed #e5e7eb; /* border-gray-200 */
`;

const PlaceholderContent = styled.div`
  text-align: center;
  color: #9ca3af; /* text-gray-400 */
`;

const Dashboard: React.FC = () => {
    const columns = [
        {
            title: 'Job Name',
            dataIndex: 'name',
            key: 'name',
            render: (text: string) => <Text strong>{text}</Text>,
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                let color = 'default';
                if (status === 'In Progress') color = 'processing';
                if (status === 'Completed') color = 'success';
                return <Tag color={color}>{status}</Tag>;
            },
        },
        {
            title: 'Progress',
            dataIndex: 'progress',
            key: 'progress',
            render: (percent: number) => <Progress percent={percent} size="small" />,
        },
        {
            title: 'Last Updated',
            dataIndex: 'updated',
            key: 'updated',
            render: (text: string) => <Text type="secondary">{text}</Text>,
        },
    ];

    const data = [
        { key: '1', name: 'Interaction Job #1', status: 'In Progress', progress: 60, updated: '2 mins ago' },
        { key: '2', name: 'Interaction Job #2', status: 'Completed', progress: 100, updated: '1 hour ago' },
        { key: '3', name: 'Interaction Job #3', status: 'In Progress', progress: 30, updated: '3 hours ago' },
    ];

    return (
        <DashboardContainer>
            <HeaderSection>
                <Title level={2} style={{ margin: 0 }}>Dashboard</Title>
                <Text type="secondary">Welcome back, here's what's happening today.</Text>
            </HeaderSection>

            <Row gutter={[24, 32]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable>
                        <Statistic
                            title="Total Accounts"
                            value={12}
                            prefix={<UserOutlined />}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable>
                        <Statistic
                            title="Active Jobs"
                            value={5}
                            prefix={<UnorderedListOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable>
                        <Statistic
                            title="Posts Scheduled"
                            value={28}
                            prefix={<PictureOutlined />}
                            valueStyle={{ color: '#cf1322' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false} hoverable>
                        <Statistic
                            title="New Followers"
                            value={1234}
                            prefix={<HeartOutlined />}
                            valueStyle={{ color: '#722ed1' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 32]}>
                <Col xs={24} lg={16}>
                    <Card title="Recent Activity" bordered={false} className="h-full">
                        <Table
                            columns={columns}
                            dataSource={data}
                            pagination={false}
                            size="middle"
                        />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title="Performance" bordered={false} className="h-full">
                        <ChartPlaceholder>
                            <PlaceholderContent>
                                <BarChartOutlined style={{ fontSize: 48, marginBottom: 16 }} />
                                <p>Chart Placeholder</p>
                            </PlaceholderContent>
                        </ChartPlaceholder>
                    </Card>
                </Col>
            </Row>
        </DashboardContainer>
    );
};

export default Dashboard;
