import React from 'react';
import { Card, Row, Col, Statistic, Table, Select, Tag, Progress, Typography, Avatar } from 'antd';
import { UserOutlined, ShoppingOutlined, CheckCircleOutlined, RiseOutlined, ArrowUpOutlined } from '@ant-design/icons';

const { Title } = Typography;

const Dashboard: React.FC = () => {
    const columns = [
        {
            title: 'Job Name',
            dataIndex: 'name',
            key: 'name',
            render: (text: string) => <span className="font-medium">{text}</span>,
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
            render: (text: string) => <span className="text-gray-500">{text}</span>,
        },
    ];

    const data = [
        { key: '1', name: 'Interaction Job #1', status: 'In Progress', progress: 60, updated: '2 mins ago' },
        { key: '2', name: 'Interaction Job #2', status: 'Completed', progress: 100, updated: '1 hour ago' },
        { key: '3', name: 'Interaction Job #3', status: 'In Progress', progress: 30, updated: '3 hours ago' },
    ];

    return (
        <div className="space-y-6">
            <Title level={2}>Dashboard</Title>

            <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Total Accounts"
                            value={12}
                            prefix={<UserOutlined />}
                            valueStyle={{ color: '#3f8600' }}
                            suffix={<span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded ml-2">+2 this week</span>}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Jobs Today"
                            value={5}
                            prefix={<ShoppingOutlined />}
                            valueStyle={{ color: '#cf1322' }}
                            suffix={<span className="text-xs text-gray-500 ml-2">3 active</span>}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Tasks Completed"
                            value={1234}
                            prefix={<CheckCircleOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                            suffix={<span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded ml-2">+15%</span>}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                    <Card bordered={false}>
                        <Statistic
                            title="Follower Growth"
                            value={450}
                            prefix={<RiseOutlined />}
                            valueStyle={{ color: '#722ed1' }}
                            suffix={<ArrowUpOutlined className="text-green-500 ml-2" />}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                    <Card title="Follower Growth" extra={
                        <Select defaultValue="7days" style={{ width: 120 }} bordered={false}>
                            <Select.Option value="7days">Last 7 Days</Select.Option>
                            <Select.Option value="30days">Last 30 Days</Select.Option>
                        </Select>
                    }>
                        <div className="h-64 flex items-center justify-center bg-gray-50 rounded border border-dashed border-gray-200">
                            <span className="text-gray-400">Chart Placeholder</span>
                        </div>
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title="Top Active Accounts">
                        <div className="space-y-4">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <Avatar size="small" icon={<UserOutlined />} />
                                        <div>
                                            <p className="text-sm font-medium m-0">user_account_{i}</p>
                                            <p className="text-xs text-gray-500 m-0">12 jobs this week</p>
                                        </div>
                                    </div>
                                    <Tag color="green">Active</Tag>
                                </div>
                            ))}
                        </div>
                    </Card>
                </Col>
            </Row>

            <Card title="Recent Jobs" bordered={false}>
                <Table columns={columns} dataSource={data} pagination={false} />
            </Card>
        </div>
    );
};

export default Dashboard;
