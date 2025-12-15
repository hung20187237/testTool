import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout as AntLayout, Menu, Avatar, Badge, Dropdown, Input, Button, theme } from 'antd';
import styled from 'styled-components';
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

const LogoContainer = styled.div`
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  margin: 8px;
  border-radius: 8px;
`;

const LogoText = styled.div<{ $collapsed?: boolean }>`
  font-weight: bold;
  color: white;
  transition: all 0.3s;
  font-size: ${props => props.$collapsed ? '18px' : '20px'};
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  padding-left: 16px;
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  padding-right: 24px;
`;

const UserProfile = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: background-color 0.3s;

  &:hover {
    background-color: rgba(0, 0, 0, 0.02);
  }
`;

const UserInfo = styled.div`
  display: none;
  line-height: 1.2;

  @media (min-width: 768px) {
    display: block;
  }
`;

const UserName = styled.div`
  font-weight: 500;
  font-size: 14px;
`;

const UserRole = styled.div`
  font-size: 12px;
  color: #8c8c8c;
`;

const StyledHeader = styled(Header)`
  padding: 0;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 1;
  width: 100%;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03);
`;

const Layout: React.FC = () => {
    const [collapsed, setCollapsed] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const {
        token: { borderRadiusLG },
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
                <LogoContainer>
                    <LogoText $collapsed={collapsed}>
                        {collapsed ? 'IG' : 'IG Manager'}
                    </LogoText>
                </LogoContainer>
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
                <StyledHeader>
                    <HeaderLeft>
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{
                                fontSize: '16px',
                                width: 64,
                                height: 64,
                            }}
                        />
                        <Input
                            prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                            placeholder="Search..."
                            style={{ width: 256, marginLeft: 16, display: 'none' }}
                            className="hidden md:flex"
                            variant="filled"
                        />
                        {/* Inline style override for responsive display since we removed Tailwind */}
                        <style>{`
                            @media (min-width: 768px) {
                                .hidden.md\\:flex {
                                    display: flex !important;
                                }
                            }
                        `}</style>
                    </HeaderLeft>

                    <HeaderRight>
                        <Badge count={5} size="small">
                            <Button type="text" shape="circle" icon={<BellOutlined />} size="large" />
                        </Badge>
                        <Dropdown menu={userMenu} placement="bottomRight" arrow>
                            <UserProfile>
                                <Avatar src="https://ui-avatars.com/api/?name=Admin+User&background=random" size="large" />
                                <UserInfo>
                                    <UserName>Admin User</UserName>
                                    <UserRole>Administrator</UserRole>
                                </UserInfo>
                            </UserProfile>
                        </Dropdown>
                    </HeaderRight>
                </StyledHeader>
                <Content style={{ margin: '24px 16px', padding: 24, minHeight: 280, background: 'transparent', borderRadius: borderRadiusLG }}>
                    <Outlet />
                </Content>
            </AntLayout>
        </AntLayout>
    );
};

export default Layout;
