import React, { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getIPSettings, updateIPSettings, IPSettings } from '../api/settings';
import { Card, Tabs, Form, Select, Input, Button, message, Typography, Space, Divider } from 'antd';
import styled from 'styled-components';
import { SaveOutlined, ApiOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const Settings: React.FC = () => {
    const queryClient = useQueryClient();
    const [form] = Form.useForm();

    const { data: settings, isLoading } = useQuery({
        queryKey: ['settings', 'ip_rotation'],
        queryFn: getIPSettings,
    });

    const mutation = useMutation({
        mutationFn: updateIPSettings,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['settings', 'ip_rotation'] });
            message.success('Settings saved successfully');
        },
        onError: () => {
            message.error('Failed to save settings');
        }
    });

    useEffect(() => {
        if (settings) {
            form.setFieldsValue(settings);
        }
    }, [settings, form]);

    const handleFinish = (values: any) => {
        mutation.mutate(values);
    };

    const method = Form.useWatch('method', form);

    const renderConfigFields = () => {
        switch (method) {
            case 'DCOM':
                return (
                    <>
                        <Form.Item name={['config', 'profileName']} label="Dcom Profile Name">
                            <Input placeholder="e.g. Viettel" />
                        </Form.Item>
                    </>
                );
            case 'HMA':
                return (
                    <Text type="secondary">HMA VPN will be controlled via CLI or API.</Text>
                );
            case 'PROXY':
                return (
                    <>
                        <Form.Item name={['config', 'host']} label="Proxy Host" rules={[{ required: true }]}>
                            <Input placeholder="127.0.0.1" />
                        </Form.Item>
                        <Form.Item name={['config', 'port']} label="Proxy Port" rules={[{ required: true }]}>
                            <Input placeholder="8080" />
                        </Form.Item>
                        <Form.Item name={['config', 'username']} label="Username">
                            <Input />
                        </Form.Item>
                        <Form.Item name={['config', 'password']} label="Password">
                            <Input.Password />
                        </Form.Item>
                    </>
                );
            case '4G_PROXY':
                return (
                    <>
                        <Form.Item name={['config', 'provider']} label="Provider">
                            <Select>
                                <Option value="XPROXY">XProxy</Option>
                                <Option value="MOBI">MobiProxy</Option>
                                <Option value="OBC">OBC Proxy</Option>
                                <Option value="EAGER">Eager Proxy</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name={['config', 'apiUrl']} label="API URL" rules={[{ required: true }]}>
                            <Input placeholder="http://proxy-provider.com/api/rotate" />
                        </Form.Item>
                    </>
                );
            case 'KEY_PROXY':
                return (
                    <>
                        <Form.Item name={['config', 'provider']} label="Provider">
                            <Select>
                                <Option value="TMPROXY">TMProxy</Option>
                                <Option value="TINSOFT">Tinsoft</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name={['config', 'apiKey']} label="API Key" rules={[{ required: true }]}>
                            <Input.Password placeholder="Enter API Key" />
                        </Form.Item>
                    </>
                );
            default:
                return null;
        }
    };

    return (
        <PageContainer>
            <Title level={2}>Settings</Title>
            <Card>
                <Tabs
                    items={[
                        {
                            key: 'general',
                            label: 'General',
                            children: <Text>General settings coming soon...</Text>,
                        },
                        {
                            key: 'ip_rotation',
                            label: 'IP Rotation',
                            children: (
                                <Form
                                    form={form}
                                    layout="vertical"
                                    onFinish={handleFinish}
                                    initialValues={{ method: 'NONE', config: {} }}
                                >
                                    <Form.Item
                                        name="method"
                                        label="IP Change Method"
                                        rules={[{ required: true }]}
                                    >
                                        <Select>
                                            <Option value="NONE">None</Option>
                                            <Option value="DCOM">Dcom (3G/4G)</Option>
                                            <Option value="HMA">HMA VPN</Option>
                                            <Option value="PROXY">Proxy (HTTP/SOCKS)</Option>
                                            <Option value="4G_PROXY">4G Proxy (XProxy, Mobi, OBC, Eager)</Option>
                                            <Option value="KEY_PROXY">Key Proxy (TMProxy, Tinsoft)</Option>
                                        </Select>
                                    </Form.Item>

                                    <Divider />

                                    {renderConfigFields()}

                                    <Form.Item>
                                        <Space>
                                            <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={mutation.isPending}>
                                                Save Settings
                                            </Button>
                                            {method !== 'NONE' && (
                                                <Button icon={<ApiOutlined />}>Test Connection</Button>
                                            )}
                                        </Space>
                                    </Form.Item>
                                </Form>
                            ),
                        },
                    ]}
                />
            </Card>
        </PageContainer>
    );
};

export default Settings;
