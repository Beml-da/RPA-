import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Input,
  Select,
  Table,
  Tag,
  Space,
  message,
  Modal,
  Form,
  Pagination,
  Spin,
} from 'antd';
import { userService, roleService } from '@/services/system';
import './index.less';

const { Option } = Select;

interface User {
  id: string;
  username: string;
  realName: string;
  email: string;
  phone: string;
  roleId?: number;
  roleIds?: number[];
  status: number;
  createTime: string;
  role?: string;
  roleNames?: string[];
}

const UserPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [searchParams, setSearchParams] = useState({
    username: '',
    realName: '',
    role: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  const [roles, setRoles] = useState<any[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);

  // 获取用户列表
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await userService.getUsers({
        keyword: searchParams.username || searchParams.realName,
        page: currentPage,
        pageSize: pageSize,
      });

      if (response.code === 100200) {
        setUsers(response.data.records || []);
        setTotal(response.data.total || 0);
      } else {
        message.error(response.msg || '获取用户列表失败');
      }
    } catch (error) {
      message.error('获取用户列表失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, pageSize, searchParams]);

  // 获取角色列表
  useEffect(() => {
    const fetchRoles = async () => {
      setRolesLoading(true);
      try {
        console.log('开始获取角色列表');
        const response = await roleService.getRoles({
          page: 1,
          pageSize: 100 // 足够大的数值，确保获取所有角色
        });
        console.log('角色列表接口响应:', response);
        if (response.code === 100200) {
          console.log('角色数据:', response.data.records || []);
          setRoles(response.data.records || []);
        } else {
          console.error('获取角色列表失败:', response.msg);
        }
      } catch (error) {
        console.error('获取角色列表失败:', error);
      } finally {
        setRolesLoading(false);
      }
    };

    fetchRoles();
  }, []);

  // 监听roles状态变化
  useEffect(() => {
    console.log('Roles state updated:', roles);
  }, [roles]);

  // 搜索
  const handleSearch = () => {
    setCurrentPage(1);
    fetchUsers();
  };

  // 重置搜索条件
  const handleReset = () => {
    setSearchParams({
      username: '',
      realName: '',
      role: '',
    });
    setCurrentPage(1);
    fetchUsers();
  };

  // 新增用户
  const handleAddUser = () => {
    setEditingUser(null);
    form.resetFields();
    // 设置默认值
    form.setFieldsValue({
      status: 1,
      roleIds: []
    });
    setIsModalVisible(true);
  };

  // 编辑用户
  const handleEditUser = (user: User) => {
    setEditingUser(user);
    // 确保设置roleIds字段
    form.setFieldsValue({
      ...user,
      roleIds: user.roleIds || user.roleId ? [user.roleId] : []
    });
    setIsModalVisible(true);
  };

  // 保存用户
  const handleSaveUser = async () => {
    try {
      const values = await form.validateFields();
      setModalLoading(true);

      let response;

      if (editingUser) {
        // 更新用户
        response = await userService.updateUser(editingUser.id, values);
      } else {
        // 新增用户 - 确保不传头像字段
        const { avatar, ...addUserValues } = values;
        response = await userService.addUser(addUserValues);
      }

      if (response.code === 100200) {
        message.success(editingUser ? '更新成功' : '新增成功');
        setIsModalVisible(false);
        fetchUsers();
      } else {
        message.error(response.msg || '操作失败');
      }
    } catch (error) {
      message.error('操作失败，请稍后重试');
    } finally {
      setModalLoading(false);
    }
  };

  // 重置密码
  const handleResetPassword = async (user: User) => {
    try {
      setModalLoading(true);

      // 直接使用updateUser接口，将密码重置为123456
      const response = await userService.updateUser(user.id, {
        realName: user.realName || '',
        email: user.email || '',
        phone: user.phone || '',
        roleIds: user.roleIds || [],
        status: user.status,
        password: '123456'
      });

      if (response.code === 100200) {
        message.success('密码重置成功，新密码为：123456');
      } else {
        message.error(response.msg || '密码重置失败');
      }
    } catch (error) {
      message.error('密码重置失败，请稍后重试');
    } finally {
      setModalLoading(false);
    }
  };

  // 禁用/启用用户
  const handleToggleStatus = async (user: User) => {
    try {
      const newStatus = user.status === 1 ? 0 : 1;
      const response = await userService.updateUser(user.id, {
        realName: user.realName || '',
        email: user.email || '',
        phone: user.phone || '',
        roleIds: user.roleIds || [],
        status: newStatus
      });

      if (response.code === 100200) {
        message.success('操作成功');
        fetchUsers();
      } else {
        message.error(response.msg || '操作失败');
      }
    } catch (error) {
      message.error('操作失败，请稍后重试');
    }
  };

  // 删除用户
  const handleDeleteUser = async (user: User) => {
    try {
      const response = await userService.deleteUser(user.id);

      if (response.code === 100200) {
        message.success('删除成功');
        fetchUsers();
      } else {
        message.error(response.msg || '删除失败');
      }
    } catch (error) {
      message.error('删除失败，请稍后重试');
    }
  };

  // 表格列配置
  const columns = [
    {
      title: '序号',
      dataIndex: 'index',
      key: 'index',
      render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
    },
    {
      title: '用户名',
      dataIndex: 'username',
      key: 'username',
    },
    {
      title: '姓名',
      dataIndex: 'realName',
      key: 'realName',
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: '角色',
      dataIndex: 'roleNames',
      key: 'roleNames',
      render: (roleNames: string[]) => {
        if (!roleNames || roleNames.length === 0) {
          return '-';
        }
        return roleNames.map((role, index) => (
          <Tag key={index} color="orange" style={{ marginRight: 4 }}>
            {role}
          </Tag>
        ));
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const statusText = status === 1 ? '启用' : '禁用';
        return (
          <Tag color={statusText === '启用' ? 'green' : 'red'}>
            {statusText}
          </Tag>
        );
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <a onClick={() => handleEditUser(record)}>编辑</a>
          <a onClick={() => handleResetPassword(record)}>重置密码</a>
          <a onClick={() => handleToggleStatus(record)}>
            {record.status === 1 ? '禁用' : '启用'}
          </a>
          <a onClick={() => handleDeleteUser(record)} style={{ color: 'red' }}>
            删除
          </a>
        </Space>
      ),
    },
  ];

  return (
    <div className="user-page">
      <Card>
        <div className="user-header">
          <h1>用户管理</h1>
          <Button type="primary" onClick={handleAddUser}>
            新增用户
          </Button>
        </div>

        <div className="search-form">
          <div className="search-item">
            <label>用户名:</label>
            <Input
              placeholder="请输入"
              value={searchParams.username}
              onChange={(e) => setSearchParams({ ...searchParams, username: e.target.value })}
            />
          </div>
          <div className="search-item">
            <label>姓名:</label>
            <Input
              placeholder="请输入"
              value={searchParams.realName}
              onChange={(e) => setSearchParams({ ...searchParams, realName: e.target.value })}
            />
          </div>
          <div className="search-item">
            <label>角色:</label>
            <Select
              placeholder="请选择"
              value={searchParams.role}
              onChange={(value) => setSearchParams({ ...searchParams, role: value })}
              style={{ width: 120 }}
              loading={rolesLoading}
            >
              <Option value="">全部</Option>
              {roles.map(role => (
                <Option key={role.id} value={role.roleName}>
                  {role.roleName}
                </Option>
              ))}
            </Select>
          </div>
          <div className="search-buttons">
            <Button type="primary" onClick={handleSearch}>
              查询
            </Button>
            <Button onClick={handleReset} style={{ marginLeft: 8 }}>
              重置
            </Button>
          </div>
        </div>

        <Table
          columns={columns}
          dataSource={users}
          rowKey="id"
          loading={loading}
          pagination={false}
        />

        <div className="pagination">
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={total}
            onChange={(page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            }}
            showSizeChanger
            showQuickJumper
            showTotal={(total) => `Total ${total}`}
          />
        </div>
      </Card>

      {/* 新增/编辑用户模态框 */}
      <Modal
        title={editingUser ? '编辑用户' : '新增用户'}
        open={isModalVisible}
        onOk={handleSaveUser}
        onCancel={() => setIsModalVisible(false)}
        confirmLoading={modalLoading}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input
              placeholder="请输入用户名"
              disabled={!!editingUser} // 编辑时用户名只读
            />
          </Form.Item>
          <Form.Item
            name="realName"
            label="姓名"
            rules={[{ required: true, message: '请输入姓名' }]}
          >
            <Input placeholder="请输入姓名" />
          </Form.Item>
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入正确的邮箱格式' }
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式' }
            ]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>
          <Form.Item
            name="roleIds"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select
              placeholder="请选择角色"
              loading={rolesLoading}
              mode="multiple"
              allowClear
            >
              {console.log('渲染角色选项，角色数据:', roles)}
              {roles.map(role => (
                <Option key={role.id} value={role.id}>
                  {role.roleName}
                </Option>
              ))}
              {roles.length === 0 && !rolesLoading && (
                <Option value="">暂无角色数据</Option>
              )}
            </Select>
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="请选择状态">
              <Option value={1}>启用</Option>
              <Option value={0}>禁用</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[{ required: editingUser ? false : true, message: '请输入密码' }]}
          >
            <Input.Password
              placeholder={editingUser ? "留空表示不修改密码" : "请输入密码"}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserPage;