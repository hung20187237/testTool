import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getJobs, createJob, updateJobStatus } from '../api/jobs';
import { getAccounts } from '../api/accounts';
import { Card, Table, Button, Modal, Form, Input, Select, Tag, Progress, Space, Typography, message, Row, Col } from 'antd';
import styled from 'styled-components';
import { PlusOutlined, PlayCircleOutlined, PauseCircleOutlined, StopOutlined, UploadOutlined, SearchOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px; /* space-y-6 */
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const FilterCard = styled(Card)`
  margin-bottom: 24px;
`;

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
                            icon={<PlayCircleOutlined style={{ color: '#16a34a' }} />} /* text-green-600 */
                            onClick={() => statusMutation.mutate({ id: record.id, status: 'IN_PROGRESS' })}
                        />
                    )}
                    {record.status === 'IN_PROGRESS' && (
                        <Button
                            type="text"
                            icon={<PauseCircleOutlined style={{ color: '#ca8a04' }} />} /* text-yellow-600 */
                            onClick={() => statusMutation.mutate({ id: record.id, status: 'PAUSED' })}
                        />
                    )}
                    {record.status !== 'STOPPED' && record.status !== 'COMPLETED' && (
                        <Button
                            type="text"
                            icon={<StopOutlined style={{ color: '#dc2626' }} />} /* text-red-600 */
                            onClick={() => statusMutation.mutate({ id: record.id, status: 'STOPPED' })}
                        />
                    )}
                </Space>
            ),
        },
    ];

    return (
        <PageContainer>
            <Header>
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
            </Header>

            <FilterCard bordered={false}>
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
            </FilterCard>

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
                            <Select.OptGroup label="Interaction - Messaging">
                                <Select.Option value="INTERACT_NEWSFEED">Interact with Newsfeed</Select.Option>
                                <Select.Option value="INTERACT_FOLLOWERS">Interact with Followers</Select.Option>
                                <Select.Option value="INTERACT_FOLLOWING">Interact with Following</Select.Option>
                                <Select.Option value="INTERACT_LOCATION">Interact by Location</Select.Option>
                                <Select.Option value="INTERACT_HASHTAG">Interact by Hashtag</Select.Option>
                                <Select.Option value="MESSAGE_USER">Message User</Select.Option>
                                <Select.Option value="MESSAGE_FOLLOWERS">Message Followers</Select.Option>
                                <Select.Option value="MESSAGE_FOLLOWING">Message Following</Select.Option>
                                <Select.Option value="VIEW_STORY">View Story</Select.Option>
                                <Select.Option value="SHARE_POST">Share Post</Select.Option>
                            </Select.OptGroup>
                            <Select.OptGroup label="Spam - Seeding - Follow">
                                <Select.Option value="SPAM_POSTS">Spam Posts</Select.Option>
                                <Select.Option value="INTERACT_SPECIFIC_POST">Interact Specific Post</Select.Option>
                                <Select.Option value="FOLLOW_SUGGESTED">Follow Suggested</Select.Option>
                                <Select.Option value="FOLLOW_KEYWORD">Follow by Keyword</Select.Option>
                                <Select.Option value="FOLLOW_USER">Follow User</Select.Option>
                                <Select.Option value="FOLLOW_BACK">Follow Back</Select.Option>
                                <Select.Option value="FOLLOW_LIKED_POST">Follow User Liked Post</Select.Option>
                                <Select.Option value="FOLLOW_USER_FOLLOWERS">Follow User's Followers</Select.Option>
                                <Select.Option value="FOLLOW_USER_FOLLOWING">Follow User's Following</Select.Option>
                                <Select.Option value="FOLLOW_LOCATION">Follow by Location</Select.Option>
                                <Select.Option value="UNFOLLOW">Unfollow</Select.Option>
                            </Select.OptGroup>
                            <Select.OptGroup label="Other Functions">
                                <Select.Option value="BREAK">Break</Select.Option>
                                <Select.Option value="POST_LDPLAYER">Post (LDPlayer)</Select.Option>
                                <Select.Option value="POST_CHROME">Post (Chrome)</Select.Option>
                                <Select.Option value="UP_AVATAR">Upload Avatar</Select.Option>
                                <Select.Option value="VIEW_DISCOVER">View Discover</Select.Option>
                                <Select.Option value="CHANGE_PROFILE">Change Profile</Select.Option>
                                <Select.Option value="REPLY_COMMENT">Reply Comment</Select.Option>
                            </Select.OptGroup>
                        </Select>
                    </Form.Item>
                    <Form.Item
                        name="targets"
                        label="Targets (one per line)"
                        rules={[{ required: true, message: 'Please enter targets' }]}
                    >
                        <TextArea rows={6} placeholder="https://instagram.com/p/...\nusername" />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Button onClick={() => setIsCreating(false)} style={{ marginRight: 8 }}>
                            Cancel
                        </Button>
                        <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
                            Create Job
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </PageContainer>
    );
};

export default Jobs;
