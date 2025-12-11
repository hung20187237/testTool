import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout as AntLayout, Menu, Avatar, Badge, Dropdown, Input, Button, theme } from 'antd';
import {
    DashboardOutlined,
    UserOutlined,
    PictureOutlined,
    UnorderedListOutlined,
    MessageOutlined,
    ContactsOutlined,
    BarChartOutlined,
    SettingOutlined,
    BellOutlined,
    SearchOutlined,
    MenuFoldOutlined,
    MenuUnfoldOutlined
} from '@ant-design/icons';

const { Header, Sider, Content } = AntLayout;

const Layout: React.FC = () => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    const menuItems = [
        { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
        { key: '/accounts', icon: <UserOutlined />, label: 'Accounts' },
        { key: '/posts', icon: <PictureOutlined />, label: 'Posts & Stories' },
        { key: '/jobs', icon: <UnorderedListOutlined />, label: 'Jobs & Tasks' },
        { key: '/inbox', icon: <MessageOutlined />, label: 'Inbox & Comments' },
        { key: '/contacts', icon: <ContactsOutlined />, label: 'Contacts (CRM)' },
        { key: '/reports', icon: <BarChartOutlined />, label: 'Reports' },
        { key: '/settings', icon: <SettingOutlined />, label: 'Settings' },
    ];

    const userMenu = {
        items: [
            { key: 'profile', label: 'Profile' },
            { key: 'settings', label: 'Settings' },
            { type: 'divider' as const },
            { key: 'logout', label: 'Logout', danger: true },
        ],
    };

    return (
        <AntLayout style={{ minHeight: '100vh' }}>
            <Sider trigger={null} collapsible collapsed={collapsed} theme="dark" width={240}>
                <div className="h-16 flex items-center justify-center bg-gray-900/50 m-2 rounded-lg">
                    <div className={`font-bold text-white transition-all ${collapsed ? 'text-lg' : 'text-xl'}`}>
                        {collapsed ? 'IG' : 'IG Manager'}
                    </div>
                </div>
                <Menu
                    theme="dark"
                    mode="inline"
                    selectedKeys={[location.pathname]}
                    items={menuItems}
                    onClick={({ key }) => navigate(key)}
                    style={{ borderRight: 0 }}
                />
            </Sider>
            <AntLayout>
                <Header style={{ padding: '0 24px', background: colorBgContainer, display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.03)', zIndex: 1 }}>
                    <div className="flex items-center gap-4">
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{ fontSize: '16px', width: 64, height: 64 }}
                        />
                        <Input
                            prefix={<SearchOutlined className="text-gray-400" />}
                            placeholder="Search..."
                            className="w-64 hidden md:flex"
                            variant="filled"
                        />
                    </div>

                    <div className="flex items-center gap-6">
                        <Badge count={5} size="small">
                            <Button type="text" shape="circle" icon={<BellOutlined />} />
                        </Badge>
                        <Dropdown menu={userMenu} placement="bottomRight" arrow>
                            <div className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors">
                                <Avatar src="https://ui-avatars.com/api/?name=Admin+User&background=random" />
                                <div className="hidden md:block leading-tight">
                                    <div className="font-medium text-sm">Admin User</div>
                                    <div className="text-xs text-gray-500">Administrator</div>
                                </div>
                            </div>
                        </Dropdown>
                    </div>
                </Header>
                <Content style={{ margin: '24px 16px', padding: 24, minHeight: 280, background: 'transparent', borderRadius: borderRadiusLG }}>
                    <Outlet />
                </Content>
            </AntLayout>
        </AntLayout>
    );
};

export default Layout;
