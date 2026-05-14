import React, { useState, useEffect } from 'react';
import { Card, Avatar, Table, Tabs, Button, Input, message, Spin, Input as AntInput } from 'antd';
import { authService } from '@/services/system';
import './index.less';

const { TabPane } = Tabs;
const { Password } = AntInput;

const InfoPage = () => {
  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState({
    username: '',
    name: '',
    email: '',
    phone: '',
    role: '',
    roles: [] as string[],
    roleIds: [] as number[],
    createTime: '',
    avatar: ''
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  const [passwordFormData, setPasswordFormData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // 从后端获取用户信息
  const fetchUserInfo = async () => {
    setLoading(true);
    try {
      const response = await authService.getCurrentUser();

      if (response.code === 100200) {
        const userData = response.data;
        // 映射API返回的字段到前端需要的字段
        setUserInfo({
          username: userData.username,
          name: userData.realName, // API返回realName，前端使用name
          email: userData.email,
          phone: userData.phone,
          role: userData.roleIds && userData.roleIds.length > 0 ? '管理员' : '普通用户', // 处理role字段
          roles: userData.roles || [], // 处理roles字段
          roleIds: userData.roleIds || [], // 处理roleIds字段
          createTime: userData.createTime,
          avatar: userData.avatar
        });
        setFormData({
          name: userData.realName, // 使用realName
          email: userData.email,
          phone: userData.phone,
        });
      } else {
        message.error(response.msg || '获取用户信息失败');
      }
    } catch (error) {
      message.error('获取用户信息失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserInfo();
  }, []);

  const handleChange = (key: string) => {
    setActiveTab(key);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordFormData({
      ...passwordFormData,
      [name]: value,
    });
  };

  const handleReset = () => {
    setFormData({
      name: userInfo.name,
      email: userInfo.email,
      phone: userInfo.phone,
    });
    message.success('表单已重置');
  };

  const handleResetPassword = () => {
    setPasswordFormData({
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
    message.success('密码表单已重置');
  };

  const handleSave = async () => {
    // 表单验证
    if (!formData.name.trim()) {
      message.error('请输入姓名');
      return;
    }
    if (!formData.email.trim()) {
      message.error('请输入邮箱');
      return;
    }
    if (!formData.phone.trim()) {
      message.error('请输入手机号');
      return;
    }

    // 邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      message.error('请输入有效的邮箱地址');
      return;
    }

    // 手机号格式验证
    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      message.error('请输入有效的手机号');
      return;
    }

    try {
      // 将前端字段映射到后端字段
      const updateData = {
        realName: formData.name, // 前端name映射到后端realName
        email: formData.email,
        phone: formData.phone,
      };

      const response = await authService.updateProfile(updateData);

      if (response.code === 100200) {
        message.success('保存成功');
        // 重新获取用户信息
        fetchUserInfo();
      } else {
        message.error(response.msg || '保存失败');
      }
    } catch (error) {
      message.error('保存失败，请稍后重试');
    }
  };

  const handleSavePassword = async () => {
    // 表单验证
    if (!passwordFormData.oldPassword.trim()) {
      message.error('请输入旧密码');
      return;
    }
    if (!passwordFormData.newPassword.trim()) {
      message.error('请输入新密码');
      return;
    }
    if (!passwordFormData.confirmPassword.trim()) {
      message.error('请确认新密码');
      return;
    }

    // 验证新密码和确认密码是否一致
    if (passwordFormData.newPassword !== passwordFormData.confirmPassword) {
      message.error('新密码和确认密码不一致');
      return;
    }

    // 密码强度验证
    if (passwordFormData.newPassword.length < 6) {
      message.error('新密码长度不能少于6位');
      return;
    }

    // 验证新旧密码是否相同
    if (passwordFormData.oldPassword === passwordFormData.newPassword) {
      message.error('新密码不能与旧密码相同');
      return;
    }

    try {
      const response = await authService.changePassword({
        oldPassword: passwordFormData.oldPassword,
        newPassword: passwordFormData.newPassword,
      });

      if (response.code === 100200) {
        message.success('密码修改成功');
        handleResetPassword();
      } else {
        message.error(response.msg || '密码修改失败');
      }
    } catch (error) {
      message.error('密码修改失败，请稍后重试');
    }
  };

  const userInfoTableData = [
    { key: '1', field: '用户名', value: userInfo.username || '-' },
    { key: '2', field: '姓名', value: userInfo.name || '-' },
    { key: '3', field: '邮箱', value: userInfo.email || '-' },
    { key: '4', field: '手机号', value: userInfo.phone || '-' },
    {
      key: '5',
      field: '角色',
      value: userInfo.roles && userInfo.roles.length > 0 ? (
        <div>
          {userInfo.roles.map((role, index) => (
            <span key={index} style={{
              display: 'inline-block',
              backgroundColor: '#fff1f0',
              color: '#ff4d4f',
              border: '1px solid #ffccc7',
              borderRadius: '4px',
              padding: '2px 8px',
              marginRight: '8px',
              marginBottom: '4px'
            }}>
              {role}
            </span>
          ))}
        </div>
      ) : '-'
    },
    { key: '6', field: '创建时间', value: userInfo.createTime || '-' },
  ];

  if (loading) {
    return (
      <div className="info-page">
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
          <div style={{ marginTop: '16px' }}>加载中...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="info-page">
      <h1>个人信息</h1>
      <div className="info-container">
        <Card className="basic-info-card">
          <div className="avatar-section">
            <Avatar
              size={100}
              style={{ backgroundColor: '#1890ff' }}
              src={userInfo.avatar}
            >
              {userInfo.name ? userInfo.name.charAt(0) : '用'}
            </Avatar>
            <Button type="link">更换头像</Button>
          </div>
          <Table
            dataSource={userInfoTableData}
            columns={[
              { title: '字段', dataIndex: 'field', key: 'field', width: 100 },
              { title: '值', dataIndex: 'value', key: 'value' },
            ]}
            pagination={false}
            bordered
          />
        </Card>

        <Card className="edit-info-card">
          <Tabs activeKey={activeTab} onChange={handleChange}>
            <TabPane tab="基本信息" key="basic">
              <div className="form-item">
                <label>* 姓名</label>
                <Input
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="请输入姓名"
                />
              </div>
              <div className="form-item">
                <label>* 邮箱</label>
                <Input
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="请输入邮箱"
                />
              </div>
              <div className="form-item">
                <label>* 手机号</label>
                <Input
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="请输入手机号"
                />
              </div>
              <div className="form-actions">
                <Button type="primary" onClick={handleSave}>保存</Button>
                <Button onClick={handleReset}>重置</Button>
              </div>
            </TabPane>
            <TabPane tab="修改密码" key="password">
              <div className="form-item">
                <label>* 旧密码</label>
                <Password
                  name="oldPassword"
                  value={passwordFormData.oldPassword}
                  onChange={handlePasswordChange}
                  placeholder="请输入旧密码"
                />
              </div>
              <div className="form-item">
                <label>* 新密码</label>
                <Password
                  name="newPassword"
                  value={passwordFormData.newPassword}
                  onChange={handlePasswordChange}
                  placeholder="请输入新密码"
                />
              </div>
              <div className="form-item">
                <label>* 确认新密码</label>
                <Password
                  name="confirmPassword"
                  value={passwordFormData.confirmPassword}
                  onChange={handlePasswordChange}
                  placeholder="请确认新密码"
                />
              </div>
              <div className="form-actions">
                <Button type="primary" onClick={handleSavePassword}>保存</Button>
                <Button onClick={handleResetPassword}>重置</Button>
              </div>
            </TabPane>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default InfoPage;