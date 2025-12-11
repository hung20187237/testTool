import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAccounts, addAccountManual, Account } from '../api/accounts';
import { Card, Button, Modal, Form, Input, List, Avatar, Badge, Dropdown, Typography, Empty, Skeleton, message } from 'antd';
import { PlusOutlined, MoreOutlined, ReloadOutlined, DeleteOutlined, InstagramOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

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
        <div className="space-y-6">
            <div className="flex justify-between items-center">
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
            </div>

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
                    <Form.Item className="mb-0 text-right">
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <Card key={i} loading bordered={false} />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {accounts?.map((account) => (
                        <AccountCard key={account.id} account={account} />
                    ))}

                    {accounts?.length === 0 && (
                        <div className="col-span-full">
                            <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description="No accounts connected"
                            >
                                <Button type="primary" onClick={() => setIsAdding(true)}>Connect Now</Button>
                            </Empty>
                        </div>
                    )}
                </div>
            )}
        </div>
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
                    <div className="p-[2px] rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500">
                        <Avatar
                            src={`https://ui-avatars.com/api/?name=${account.username}&background=random`}
                            size={48}
                            style={{ border: '2px solid white' }}
                        />
                    </div>
                }
                title={
                    <div className="flex justify-between items-center">
                        <span>{account.username}</span>
                        <Dropdown menu={{ items: menuItems }} placement="bottomRight">
                            <Button type="text" shape="circle" icon={<MoreOutlined />} />
                        </Dropdown>
                    </div>
                }
                description={
                    <div className="space-y-2 mt-2">
                        <div className="flex justify-between text-xs">
                            <Text type="secondary">Connected</Text>
                            <Text strong>{new Date(account.createdAt).toLocaleDateString()}</Text>
                        </div>
                        <div className="flex justify-between items-center">
                            <div>
                                <Text type="secondary" className="text-xs block">Followers</Text>
                                <Text strong>{account.followersCount.toLocaleString()}</Text>
                            </div>
                            <Badge status={statusColor} text={account.status} />
                        </div>
                    </div>
                }
            />
        </Card>
    );
};

export default Accounts;
