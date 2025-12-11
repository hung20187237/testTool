import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getJobs, createJob, updateJobStatus } from '../api/jobs';
import { getAccounts } from '../api/accounts';
import { Card, Table, Button, Modal, Form, Input, Select, Tag, Progress, Space, Typography, message, Row, Col } from 'antd';
import { PlusOutlined, PlayCircleOutlined, PauseCircleOutlined, StopOutlined, UploadOutlined, SearchOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;

const Jobs: React.FC = () => {
    const queryClient = useQueryClient();
    const [isCreating, setIsCreating] = useState(false);
    const [form] = Form.useForm();

    const { data: jobs, isLoading } = useQuery({
        queryKey: ['jobs'],
        queryFn: getJobs,
        refetchInterval: 2000,
    });

    const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: getAccounts });

    const createMutation = useMutation({
        mutationFn: (values: any) => {
            const taskList = values.targets.split('\n').filter((t: string) => t.trim()).map((t: string) => ({ type: values.taskType, target: t.trim() }));
            return createJob({ name: values.jobName, source: 'MANUAL', tasks: taskList });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['jobs'] });
            setIsCreating(false);
            form.resetFields();
            message.success('Job created successfully');
        },
        onError: () => {
            message.error('Failed to create job');
        }
    });

    const statusMutation = useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) => updateJobStatus(id, status),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['jobs'] }),
    });

    const handleCreate = (values: any) => {
        createMutation.mutate(values);
    };

    const columns = [
        {
            title: 'Job Name',
            dataIndex: 'name',
            key: 'name',
            render: (text: string) => <Text strong>{text}</Text>,
        },
        {
            title: 'Source',
            dataIndex: 'source',
            key: 'source',
            render: (source: string) => <Tag>{source}</Tag>,
        },
        {
            title: 'Progress',
            key: 'progress',
            render: (_: any, record: any) => {
                const totalTasks = record.tasks?.length || 0;
                const completedTasks = record.tasks?.filter((t: any) => t.status === 'SUCCESS').length || 0;
                const failedTasks = record.tasks?.filter((t: any) => t.status === 'FAILED').length || 0;
                const progress = totalTasks > 0 ? Math.round(((completedTasks + failedTasks) / totalTasks) * 100) : 0;
                return (
                    <div style={{ width: 150 }}>
                        <Progress percent={progress} size="small" status={failedTasks > 0 ? 'exception' : 'active'} />
                        <Text type="secondary" style={{ fontSize: 12 }}>{completedTasks}/{totalTasks} completed</Text>
                    </div>
                );
            },
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                let color = 'default';
                if (status === 'COMPLETED') color = 'success';
                if (status === 'IN_PROGRESS') color = 'processing';
                if (status === 'PAUSED') color = 'warning';
                if (status === 'STOPPED') color = 'error';
                return <Tag color={color}>{status}</Tag>;
            },
        },
        {
            title: 'Created At',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date: string) => new Date(date).toLocaleDateString(),
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_: any, record: any) => (
                <Space>
                    {(record.status === 'NEW' || record.status === 'PAUSED') && (
                        <Button
                            type="text"
                            icon={<PlayCircleOutlined className="text-green-600" />}
                            onClick={() => statusMutation.mutate({ id: record.id, status: 'IN_PROGRESS' })}
                        />
                    )}
                    {record.status === 'IN_PROGRESS' && (
                        <Button
                            type="text"
                            icon={<PauseCircleOutlined className="text-yellow-600" />}
                            onClick={() => statusMutation.mutate({ id: record.id, status: 'PAUSED' })}
                        />
                    )}
                    {record.status !== 'STOPPED' && record.status !== 'COMPLETED' && (
                        <Button
                            type="text"
                            icon={<StopOutlined className="text-red-600" />}
                            onClick={() => statusMutation.mutate({ id: record.id, status: 'STOPPED' })}
                        />
                    )}
                </Space>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <Title level={2} style={{ margin: 0 }}>Interaction Jobs</Title>
                    <Text type="secondary">Manage automated tasks and interactions.</Text>
                </div>
                <Space>
                    <Button icon={<UploadOutlined />}>Import CSV</Button>
                    <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreating(true)}>
                        New Manual Job
                    </Button>
                </Space>
            </div>

            <Card bordered={false} className="mb-6">
                <Row gutter={16} align="middle">
                    <Col span={6}>
                        <Select placeholder="Filter by Account" style={{ width: '100%' }} allowClear>
                            {accounts?.map(acc => <Select.Option key={acc.id} value={acc.id}>{acc.username}</Select.Option>)}
                        </Select>
                    </Col>
                    <Col span={6}>
                        <Select placeholder="Filter by Status" style={{ width: '100%' }} allowClear>
                            <Select.Option value="NEW">New</Select.Option>
                            <Select.Option value="IN_PROGRESS">In Progress</Select.Option>
                            <Select.Option value="COMPLETED">Completed</Select.Option>
                        </Select>
                    </Col>
                    <Col span={6}>
                        <Select placeholder="Filter by Source" style={{ width: '100%' }} allowClear>
                            <Select.Option value="MANUAL">Manual</Select.Option>
                            <Select.Option value="FILE">File</Select.Option>
                            <Select.Option value="API">API</Select.Option>
                        </Select>
                    </Col>
                    <Col span={6}>
                        <Input prefix={<SearchOutlined />} placeholder="Search jobs..." />
                    </Col>
                </Row>
            </Card>

            <Card bordered={false}>
                <Table
                    columns={columns}
                    dataSource={jobs}
                    rowKey="id"
                    loading={isLoading}
                />
            </Card>

            <Modal
                title="Create New Job"
                open={isCreating}
                onCancel={() => setIsCreating(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleCreate}>
                    <Form.Item
                        name="jobName"
                        label="Job Name"
                        rules={[{ required: true, message: 'Please enter job name' }]}
                    >
                        <Input placeholder="e.g. Like Competitor Posts" />
                    </Form.Item>
                    <Form.Item
                        name="taskType"
                        label="Task Type"
                        initialValue="LIKE_POST"
                    >
                        <Select>
                            <Select.Option value="LIKE_POST">Like Post</Select.Option>
                            <Select.Option value="FOLLOW_USER">Follow User</Select.Option>
                            <Select.Option value="SHARE_POST">Share Post</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item
                        name="targets"
                        label="Targets (one per line)"
                        rules={[{ required: true, message: 'Please enter targets' }]}
                    >
                        <TextArea rows={6} placeholder="https://instagram.com/p/...\nusername" />
                    </Form.Item>
                    <Form.Item className="mb-0 text-right">
                        <Button onClick={() => setIsCreating(false)} style={{ marginRight: 8 }}>
                            Cancel
                        </Button>
                        <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
                            Create Job
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Jobs;
