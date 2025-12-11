import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPosts, createPost, Post } from '../api/posts';
import { getAccounts } from '../api/accounts';
import { Card, Form, Input, Select, DatePicker, Button, Table, Tabs, Tag, message, Typography, Row, Col, Avatar } from 'antd';
import { SendOutlined, PictureOutlined, HeartOutlined, MessageOutlined, ShareAltOutlined, BookOutlined, MoreOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { TextArea } = Input;

const Posts: React.FC = () => {
    const queryClient = useQueryClient();
    const [form] = Form.useForm();
    const [activeTab, setActiveTab] = useState('create');

    // Preview state
    const [previewAccount, setPreviewAccount] = useState<string>('');
    const [previewCaption, setPreviewCaption] = useState<string>('');
    const [previewMedia, setPreviewMedia] = useState<string>('');

    const { data: accounts } = useQuery({ queryKey: ['accounts'], queryFn: getAccounts });
    const { data: posts, isLoading } = useQuery({ queryKey: ['posts'], queryFn: getPosts });

    const createMutation = useMutation({
        mutationFn: (values: any) => createPost({
            accountId: values.accountId,
            caption: values.caption,
            mediaUrl: values.mediaUrl,
            scheduledAt: values.scheduledAt ? values.scheduledAt.toISOString() : undefined
        }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['posts'] });
            form.resetFields();
            setPreviewAccount('');
            setPreviewCaption('');
            setPreviewMedia('');
            message.success('Post created successfully');
            setActiveTab('list');
        },
        onError: () => {
            message.error('Failed to create post');
        }
    });

    const handleFinish = (values: any) => {
        createMutation.mutate(values);
    };

    const handleFormChange = (_: any, allValues: any) => {
        setPreviewAccount(allValues.accountId);
        setPreviewCaption(allValues.caption);
        setPreviewMedia(allValues.mediaUrl);
    };

    const selectedAccount = accounts?.find(a => a.id === previewAccount);

    const columns = [
        {
            title: 'Media',
            dataIndex: 'mediaUrl',
            key: 'mediaUrl',
            render: (url: string) => <Avatar shape="square" size={64} src={url} icon={<PictureOutlined />} />,
        },
        {
            title: 'Caption',
            dataIndex: 'caption',
            key: 'caption',
            ellipsis: true,
        },
        {
            title: 'Account',
            dataIndex: ['account', 'username'],
            key: 'account',
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => {
                let color = 'default';
                if (status === 'PUBLISHED') color = 'success';
                if (status === 'SCHEDULED') color = 'processing';
                if (status === 'FAILED') color = 'error';
                return <Tag color={color}>{status}</Tag>;
            },
        },
        {
            title: 'Date',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (date: string, record: Post) => (
                <span>
                    {record.scheduledAt ? `Scheduled: ${new Date(record.scheduledAt).toLocaleString()}` : new Date(date).toLocaleDateString()}
                </span>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <Tabs
                activeKey={activeTab}
                onChange={setActiveTab}
                type="card"
                items={[
                    {
                        key: 'create',
                        label: 'Create Post',
                        children: (
                            <Row gutter={24}>
                                <Col xs={24} lg={16}>
                                    <Card title="Compose Post" bordered={false}>
                                        <Form
                                            form={form}
                                            layout="vertical"
                                            onFinish={handleFinish}
                                            onValuesChange={handleFormChange}
                                        >
                                            <Form.Item
                                                name="accountId"
                                                label="Select Account"
                                                rules={[{ required: true, message: 'Please select an account' }]}
                                            >
                                                <Select placeholder="Choose Account">
                                                    {accounts?.map((acc) => (
                                                        <Select.Option key={acc.id} value={acc.id}>{acc.username}</Select.Option>
                                                    ))}
                                                </Select>
                                            </Form.Item>

                                            <Form.Item
                                                name="mediaUrl"
                                                label="Media URL"
                                                rules={[{ required: true, message: 'Please enter media URL' }]}
                                            >
                                                <Input prefix={<PictureOutlined />} placeholder="https://..." />
                                            </Form.Item>

                                            <Form.Item
                                                name="caption"
                                                label="Caption"
                                            >
                                                <TextArea rows={4} placeholder="Write a caption..." showCount maxLength={2200} />
                                            </Form.Item>

                                            <Form.Item
                                                name="scheduledAt"
                                                label="Schedule (Optional)"
                                            >
                                                <DatePicker showTime style={{ width: '100%' }} />
                                            </Form.Item>

                                            <Form.Item>
                                                <Button type="primary" htmlType="submit" loading={createMutation.isPending} icon={<SendOutlined />}>
                                                    {form.getFieldValue('scheduledAt') ? 'Schedule Post' : 'Post Now'}
                                                </Button>
                                            </Form.Item>
                                        </Form>
                                    </Card>
                                </Col>
                                <Col xs={24} lg={8}>
                                    <div className="sticky top-6">
                                        <Text type="secondary" strong className="uppercase text-xs mb-3 block">Preview</Text>
                                        <Card
                                            cover={
                                                previewMedia ? (
                                                    <img alt="preview" src={previewMedia} className="aspect-square object-cover" />
                                                ) : (
                                                    <div className="aspect-square bg-gray-100 flex items-center justify-center text-gray-400">
                                                        <PictureOutlined style={{ fontSize: 48 }} />
                                                    </div>
                                                )
                                            }
                                            bordered={false}
                                            className="shadow-lg max-w-[350px] mx-auto"
                                            bodyStyle={{ padding: 12 }}
                                        >
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center gap-2">
                                                    <Avatar
                                                        src={selectedAccount ? `https://ui-avatars.com/api/?name=${selectedAccount.username}&background=random` : undefined}
                                                        size="small"
                                                    />
                                                    <Text strong className="text-sm">{selectedAccount?.username || 'username'}</Text>
                                                </div>
                                                <MoreOutlined />
                                            </div>

                                            <div className="flex justify-between mb-2 text-xl">
                                                <div className="flex gap-3">
                                                    <HeartOutlined />
                                                    <MessageOutlined />
                                                    <ShareAltOutlined />
                                                </div>
                                                <BookOutlined />
                                            </div>

                                            <div className="text-sm">
                                                <Text strong className="mr-2">{selectedAccount?.username || 'username'}</Text>
                                                <Text>{previewCaption || 'Your caption here...'}</Text>
                                            </div>
                                        </Card>
                                    </div>
                                </Col>
                            </Row>
                        ),
                    },
                    {
                        key: 'list',
                        label: 'Posts List',
                        children: (
                            <Card bordered={false}>
                                <Table
                                    columns={columns}
                                    dataSource={posts}
                                    rowKey="id"
                                    loading={isLoading}
                                />
                            </Card>
                        ),
                    },
                ]}
            />
        </div>
    );
};

export default Posts;
