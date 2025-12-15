import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getPosts, createPost, Post } from '../api/posts';
import { getAccounts } from '../api/accounts';
import { Card, Form, Input, Select, DatePicker, Button, Table, Tabs, Tag, message, Typography, Row, Col, Avatar } from 'antd';
import styled from 'styled-components';
import { SendOutlined, PictureOutlined, HeartOutlined, MessageOutlined, ShareAltOutlined, BookOutlined, MoreOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { TextArea } = Input;

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px; /* space-y-6 */
`;

const StickyContainer = styled.div`
  position: sticky;
  top: 24px;
`;

const PreviewLabel = styled(Text)`
  text-transform: uppercase;
  font-size: 12px;
  margin-bottom: 12px;
  display: block;
`;

const PreviewCard = styled(Card)`
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05); /* shadow-lg */
  max-width: 350px;
  margin-left: auto;
  margin-right: auto;
  
  .ant-card-body {
    padding: 12px;
  }
`;

const PreviewImage = styled.img`
  aspect-ratio: 1 / 1;
  object-fit: cover;
  width: 100%;
`;

const PreviewPlaceholder = styled.div`
  aspect-ratio: 1 / 1;
  background-color: #f3f4f6; /* bg-gray-100 */
  display: flex;
  align-items: center;
  justify-content: center;
  color: #9ca3af; /* text-gray-400 */
`;

const PreviewHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const PreviewActions = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 20px;
`;

const ActionIcons = styled.div`
  display: flex;
  gap: 12px;
`;

const PreviewCaption = styled.div`
  font-size: 14px;
`;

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
        <PageContainer>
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
                                    <StickyContainer>
                                        <PreviewLabel type="secondary" strong>Preview</PreviewLabel>
                                        <PreviewCard
                                            cover={
                                                previewMedia ? (
                                                    <PreviewImage alt="preview" src={previewMedia} />
                                                ) : (
                                                    <PreviewPlaceholder>
                                                        <PictureOutlined style={{ fontSize: 48 }} />
                                                    </PreviewPlaceholder>
                                                )
                                            }
                                            bordered={false}
                                        >
                                            <PreviewHeader>
                                                <UserInfo>
                                                    <Avatar
                                                        src={selectedAccount ? `https://ui-avatars.com/api/?name=${selectedAccount.username}&background=random` : undefined}
                                                        size="small"
                                                    />
                                                    <Text strong style={{ fontSize: 14 }}>{selectedAccount?.username || 'username'}</Text>
                                                </UserInfo>
                                                <MoreOutlined />
                                            </PreviewHeader>

                                            <PreviewActions>
                                                <ActionIcons>
                                                    <HeartOutlined />
                                                    <MessageOutlined />
                                                    <ShareAltOutlined />
                                                </ActionIcons>
                                                <BookOutlined />
                                            </PreviewActions>

                                            <PreviewCaption>
                                                <Text strong style={{ marginRight: 8 }}>{selectedAccount?.username || 'username'}</Text>
                                                <Text>{previewCaption || 'Your caption here...'}</Text>
                                            </PreviewCaption>
                                        </PreviewCard>
                                    </StickyContainer>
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
        </PageContainer>
    );
};

export default Posts;
