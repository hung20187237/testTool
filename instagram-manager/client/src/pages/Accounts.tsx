import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAccounts, addAccountManual, Account } from '../api/accounts';
import { Card, Button, Modal, Form, Input, Avatar, Badge, Dropdown, Typography, Empty, message } from 'antd';
import styled from 'styled-components';
import { PlusOutlined, MoreOutlined, ReloadOutlined, DeleteOutlined, InstagramOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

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

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
`;

const EmptyContainer = styled.div`
  grid-column: 1 / -1;
`;

const AvatarWrapper = styled.div`
  padding: 2px;
  border-radius: 50%;
  background: linear-gradient(to top right, #fbbf24, #ef4444, #a855f7); /* yellow-400, red-500, purple-500 */
  display: inline-block;
`;

const CardTitle = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const CardDescription = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Accounts: React.FC = () => {
    const queryClient = useQueryClient();
    const [isAdding, setIsAdding] = useState(false);
    const [form] = Form.useForm();

    const { data: accounts, isLoading } = useQuery({ queryKey: ['accounts'], queryFn: getAccounts });

    const addMutation = useMutation({
        mutationFn: (values: { username: string; accessToken: string }) => addAccountManual(values.username, values.accessToken),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['accounts'] });
            setIsAdding(false);
            form.resetFields();
            message.success('Account added successfully');
        },
        onError: () => {
            message.error('Failed to add account');
        }
    });

    const handleAdd = (values: any) => {
        addMutation.mutate(values);
    };

    return (
        <PageContainer>
            <Header>
                <div>
                    <Title level={2} style={{ margin: 0 }}>Instagram Accounts</Title>
                    <Text type="secondary">Manage your connected Instagram accounts.</Text>
                </div>
                <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setIsAdding(true)}
                    size="large"
                >
                    Add Account
                </Button>
            </Header>

            <Modal
                title="Connect Instagram Account"
                open={isAdding}
                onCancel={() => setIsAdding(false)}
                footer={null}
            >
                <Form form={form} layout="vertical" onFinish={handleAdd}>
                    <Form.Item
                        name="username"
                        label="Username"
                        rules={[{ required: true, message: 'Please input the username!' }]}
                    >
                        <Input prefix={<InstagramOutlined />} placeholder="instagram_user" />
                    </Form.Item>
                    <Form.Item
                        name="accessToken"
                        label="Access Token"
                        rules={[{ required: true, message: 'Please input the access token!' }]}
                    >
                        <Input.Password placeholder="IG_..." />
                    </Form.Item>
                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Button onClick={() => setIsAdding(false)} style={{ marginRight: 8 }}>
                            Cancel
                        </Button>
                        <Button type="primary" htmlType="submit" loading={addMutation.isPending}>
                            Connect Account
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>

            {isLoading ? (
                <Grid>
                    {[1, 2, 3].map((i) => (
                        <Card key={i} loading bordered={false} />
                    ))}
                </Grid>
            ) : (
                <Grid>
                    {accounts?.map((account) => (
                        <AccountCard key={account.id} account={account} />
                    ))}

                    {accounts?.length === 0 && (
                        <EmptyContainer>
                            <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description="No accounts connected"
                            >
                                <Button type="primary" onClick={() => setIsAdding(true)}>Connect Now</Button>
                            </Empty>
                        </EmptyContainer>
                    )}
                </Grid>
            )}
        </PageContainer>
    );
};

const AccountCard: React.FC<{ account: Account }> = ({ account }) => {
    const statusColor = account.status === 'ACTIVE' ? 'success' : account.status === 'EXPIRED' ? 'warning' : 'default';

    const menuItems = [
        { key: 'refresh', label: 'Refresh', icon: <ReloadOutlined /> },
        { key: 'disconnect', label: 'Disconnect', icon: <DeleteOutlined />, danger: true },
    ];

    return (
        <Card
            bordered={false}
            hoverable
            actions={[
                <Button type="text" icon={<ReloadOutlined />} key="refresh">Refresh</Button>,
                <Button type="text" danger icon={<DeleteOutlined />} key="disconnect">Disconnect</Button>
            ]}
        >
            <Card.Meta
                avatar={
                    <AvatarWrapper>
                        <Avatar
                            src={`https://ui-avatars.com/api/?name=${account.username}&background=random`}
                            size={48}
                            style={{ border: '2px solid white' }}
                        />
                    </AvatarWrapper>
                }
                title={
                    <CardTitle>
                        <span>{account.username}</span>
                        <Dropdown menu={{ items: menuItems }} placement="bottomRight">
                            <Button type="text" shape="circle" icon={<MoreOutlined />} />
                        </Dropdown>
                    </CardTitle>
                }
                description={
                    <CardDescription>
                        <InfoRow>
                            <Text type="secondary" style={{ fontSize: 12 }}>Connected</Text>
                            <Text strong style={{ fontSize: 12 }}>{new Date(account.createdAt).toLocaleDateString()}</Text>
                        </InfoRow>
                        <InfoRow>
                            <div>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Followers</Text>
                                <Text strong>{account.followersCount.toLocaleString()}</Text>
                            </div>
                            <Badge status={statusColor} text={account.status} />
                        </InfoRow>
                    </CardDescription>
                }
            />
        </Card>
    );
};

export default Accounts;
