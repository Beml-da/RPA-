import React, { useState, useEffect } from 'react';
import {
  Card,
  Button,
  Input,
  Table,
  Tag,
  Space,
  message,
  Modal,
  Form,
  Pagination,
  Select,
  Tree,
  Checkbox,
} from 'antd';
import { roleService, permissionService } from '@/services/system';
import './index.less';

const { Option } = Select;
const { TreeNode } = Tree;

interface Role {
  id: string;
  roleCode: string;
  roleName: string;
  description: string;
  status: number;
  createTime: string;
  userCount?: number;
  permissions?: any[];
}

const RolePage = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState({
    roleName: '',
    roleCode: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isPermissionModalVisible, setIsPermissionModalVisible] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [form] = Form.useForm();
  const [permissions, setPermissions] = useState<any[]>([]);
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [currentRoleId, setCurrentRoleId] = useState<string>('');

  // 获取角色列表
  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await roleService.getRoles({
        ...searchParams,
        page: currentPage,
        pageSize: pageSize,
      });

      if (response.code === 100200) {
        setRoles(response.data.records || []);
        setTotal(response.data.total || 0);
      } else {
        message.error(response.msg || '获取角色列表失败');
      }
    } catch (error) {
      message.error('获取角色列表失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 获取权限树
  const fetchPermissions = async () => {
    try {
      const response = await permissionService.getPermissionTree();
      if (response.code === 100200) {
        setPermissions(response.data || []);
      } else {
        message.error(response.msg || '获取权限树失败');
      }
    } catch (error) {
      message.error('获取权限树失败，请稍后重试');
    }
  };
  // 获取角色权限
  const fetchRolePermissions = async (roleId: string) => {
    try {
      const response = await roleService.getRolePermissions(roleId);
      if (response.code === 100200) {
        // 确保 permissionIds 是字符串数组
        let permissionIds: string[] = [];

        // 检查 response.data 是否存在且 resourceIds 是数组
        if (response.data && Array.isArray(response.data.resourceIds)) {
          permissionIds = response.data.resourceIds.map((id: any) => String(id));
        }



        console.log('Permission IDs:', permissionIds);
        // 直接更新状态，不等待异步
        setSelectedPermissions(permissionIds);
      } else {
        message.error(response.msg || '获取角色权限失败');
      }
    } catch (error) {
      message.error('获取角色权限失败，请稍后重试');
    }
  };

  // 搜索角色
  const handleSearch = () => {
    setCurrentPage(1);
    fetchRoles();
  };

  // 重置搜索
  const handleReset = () => {
    setSearchParams({
      roleName: '',
      roleCode: '',
    });
    setCurrentPage(1);
    fetchRoles();
  };

  // 打开新增模态框
  const handleAddRole = () => {
    setEditingRole(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  // 打开编辑模态框
  const handleEditRole = (role: Role) => {
    setEditingRole(role);
    form.setFieldsValue(role);
    setIsModalVisible(true);
  };

  // 保存角色
  const handleSaveRole = async () => {
    try {
      const values = await form.validateFields();
      let response;

      if (editingRole) {
        // 更新角色
        response = await roleService.updateRole(editingRole.id, values);
      } else {
        // 新增角色
        response = await roleService.addRole(values);
      }

      if (response.code === 100200) {
        message.success(editingRole ? '更新成功' : '新增成功');
        setIsModalVisible(false);
        // 新增成功后，重置editingRole状态
        setEditingRole(null);
        fetchRoles();
      } else {
        message.error(response.msg || '操作失败');
      }
    } catch (error) {
      message.error('操作失败，请稍后重试');
    }
  };

  // 删除角色
  const handleDeleteRole = async (role: Role) => {
    try {
      const response = await roleService.deleteRole(role.id);
      if (response.code === 100200) {
        message.success('删除成功');
        fetchRoles();
      } else {
        message.error(response.msg || '删除失败');
      }
    } catch (error) {
      message.error('删除失败，请稍后重试');
    }
  };

  // 设置默认系统管理权限
  const setDefaultSystemPermissions = async () => {
    console.log('Setting default system permissions...');
    console.log('Available permissions count:', permissions.length);

    if (permissions.length === 0) {
      console.log('No permissions available yet');
      return;
    }

    // 查找系统管理相关的权限节点
    const systemPermissions: string[] = [];

    // 扩展匹配关键字，包括常见的管理相关词汇
    const systemKeywords = [
      '系统管理', 'system', '管理', 'admin', 'administrator',
      '设置', 'setting', '配置', 'config', '权限', 'permission'
    ];

    // 递归查找系统管理相关的权限
    const findSystemPermissions = (nodes: any[]) => {
      nodes.forEach(node => {
        console.log('Checking node:', node.resourceName, 'ID:', node.id);

        // 检查权限名称是否包含任何系统管理关键字
        const isSystemPermission = systemKeywords.some(keyword =>
          node.resourceName && node.resourceName.toLowerCase().includes(keyword.toLowerCase())
        );

        if (isSystemPermission) {
          console.log('Found system permission:', node.resourceName);
          // 选中当前节点
          systemPermissions.push(String(node.id));

          // 递归选中所有子节点
          const selectAllChildren = (childNodes: any[]) => {
            childNodes.forEach(child => {
              systemPermissions.push(String(child.id));
              console.log('Adding child permission:', child.resourceName);
              if (child.children && child.children.length > 0) {
                selectAllChildren(child.children);
              }
            });
          };

          if (node.children && node.children.length > 0) {
            selectAllChildren(node.children);
          }
        }

        // 递归处理子节点
        if (node.children && node.children.length > 0) {
          findSystemPermissions(node.children);
        }
      });
    };

    findSystemPermissions(permissions);

    // 去重，避免重复的权限ID
    const uniquePermissions = [...new Set(systemPermissions)];

    console.log('Found system permissions:', uniquePermissions);

    // 如果找到了系统管理权限，使用它们；否则使用第一个权限
    if (uniquePermissions.length > 0) {
      setSelectedPermissions(uniquePermissions);
      console.log('Default system permissions selected:', uniquePermissions);
    } else if (permissions.length > 0) {
      // 如果没有找到系统管理权限，选择第一个权限
      const firstPermissionId = permissions[0].id;
      setSelectedPermissions([String(firstPermissionId)]);
      console.log('No system permissions found, using first permission:', firstPermissionId);
    }
  };

  // 分配权限
  const handleAssignPermissions = async (role: Role) => {
    setCurrentRoleId(role.id);
    try {
      console.log('=== Assign Permissions Debug ===');
      console.log('Role:', role);
      console.log('Editing Role:', editingRole);
      console.log('Role ID:', role.id);

      // 先加载权限树数据
      await fetchPermissions();

      console.log('Permissions loaded:', permissions.length);
      console.log('Permissions data:', permissions);

      // 判断是否是新增角色：如果角色没有ID或者ID为空，则认为是新增角色
      const isNewRole = !role.id || role.id === '' || role.id === '0';

      if (isNewRole) {
        console.log('New role detected, setting default system permissions');
        await setDefaultSystemPermissions();
      } else {
        console.log('Existing role, loading existing permissions');
        // 加载角色已有的权限
        await fetchRolePermissions(role.id);
      }

      // 等待状态更新完成后再显示模态框
      setTimeout(() => {
        console.log('Final selected permissions:', selectedPermissions);
        // 数据加载完成后再显示模态框
        setIsPermissionModalVisible(true);
      }, 0);
    } catch (error) {
      message.error('加载权限数据失败');
    }
  };

  // 保存权限
  const handleSavePermissions = async () => {
    try {
      console.log('=== Save Permissions Debug ===');
      console.log('Current Role ID:', currentRoleId);
      console.log('Selected Permissions:', selectedPermissions);
      console.log('Selected Permissions Length:', selectedPermissions.length);

      const response = await roleService.assignPermissions(currentRoleId, {
        resourceIds: selectedPermissions,
      });

      if (response.code === 100200) {
        message.success('权限分配成功');
        setIsPermissionModalVisible(false);
        fetchRoles();
      } else {
        message.error(response.msg || '权限分配失败');
      }
    } catch (error) {
      message.error('权限分配失败，请稍后重试');
    }
  };
  // 权限树选择
  const onCheck = (checkedKeys: any, info: any) => {
    console.log('=== Tree onCheck Debug ===');
    console.log('Raw checkedKeys:', checkedKeys);
    console.log('Info:', info);

    // 确保 checkedKeys 是一个数组
    let selectedKeys = [];
    if (Array.isArray(checkedKeys)) {
      selectedKeys = checkedKeys;
    } else if (checkedKeys && typeof checkedKeys === 'object' && 'checked' in checkedKeys) {
      // 处理对象格式的 checkedKeys
      selectedKeys = checkedKeys.checked || [];
    }

    // 查找系统管理权限ID
    const findSystemPermissionId = (nodes: any[]): string | null => {
      for (const node of nodes) {
        // 检查是否是系统管理权限
        if (node.resourceName && (node.resourceName.includes('系统管理') || node.resourceName.includes('系统设置'))) {
          return String(node.id);
        }
        // 递归查找子节点
        if (node.children && node.children.length > 0) {
          const systemId = findSystemPermissionId(node.children);
          if (systemId) return systemId;
        }
      }
      return null;
    };

    // 查找首页和RPA运营管理权限ID
    const findHomeAndRpaPermissionIds = (nodes: any[]): string[] => {
      const homeAndRpaIds: string[] = [];

      const findIds = (nodeList: any[]) => {
        for (const node of nodeList) {
          // 检查是否是首页或RPA运营管理权限
          if (node.resourceName && (node.resourceName.includes('首页') || node.resourceName.includes('RPA运营管理'))) {
            homeAndRpaIds.push(String(node.id));
          }
          // 递归查找子节点
          if (node.children && node.children.length > 0) {
            findIds(node.children);
          }
        }
      };

      findIds(nodes);
      return homeAndRpaIds;
    };

    // 获取系统管理权限ID
    const systemPermissionId = findSystemPermissionId(permissions);
    console.log('System permission ID:', systemPermissionId);

    // 获取首页和RPA运营管理权限ID
    const homeAndRpaIds = findHomeAndRpaPermissionIds(permissions);
    console.log('Home and RPA permission IDs:', homeAndRpaIds);

    // 检查是否选择了除首页、RPA运营管理、系统管理之外的权限
    const hasOtherPermissions = selectedKeys.some((key: string) => {
      // 排除系统管理权限本身
      if (key === systemPermissionId) return false;
      // 排除首页和RPA运营管理权限
      if (homeAndRpaIds.includes(key)) return false;
      return true;
    });

    console.log('Has other permissions:', hasOtherPermissions);

    // 如果选择了其他权限且系统管理权限存在，则自动添加系统管理权限
    if (hasOtherPermissions && systemPermissionId && !selectedKeys.includes(systemPermissionId)) {
      selectedKeys = [...selectedKeys, systemPermissionId];
      console.log('Auto-added system permission, new selectedKeys:', selectedKeys);
    }

    // 确保至少有一个权限被选中
    if (selectedKeys.length === 0 && permissions.length > 0) {
      const firstPermissionId = permissions[0].id;
      selectedKeys = [String(firstPermissionId)];
      console.log('Preventing empty selection, using default:', selectedKeys);
    }

    console.log('Final selectedKeys:', selectedKeys);
    setSelectedPermissions(selectedKeys);
  };

  // 构建权限树
  const renderTreeNodes = (data: any[]) => {
    return data.map((item) => {
      if (item.children && item.children.length > 0) {
        return (
          <TreeNode title={item.resourceName} key={item.id} dataRef={item}>
            {renderTreeNodes(item.children)}
          </TreeNode>
        );
      }
      return <TreeNode title={item.resourceName} key={item.id} dataRef={item} />;
    });
  };

  // 分页变化
  const handlePageChange = (page: number, pageSize: number) => {
    setCurrentPage(page);
    setPageSize(pageSize);
    fetchRoles();
  };

  // 初始加载
  useEffect(() => {
    fetchRoles();
  }, [currentPage, pageSize, searchParams]);

  // 表格列配置
  const columns = [
    {
      title: '角色名称',
      dataIndex: 'roleName',
      key: 'roleName',
    },
    {
      title: '角色编码',
      dataIndex: 'roleCode',
      key: 'roleCode',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => (
        <Tag color={status === 1 ? 'green' : 'red'}>
          {status === 1 ? '启用' : '禁用'}
        </Tag>
      ),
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
          <a onClick={() => handleEditRole(record)}>编辑</a>
          <a onClick={() => handleAssignPermissions(record)}>分配权限</a>
          <a onClick={() => handleDeleteRole(record)} style={{ color: 'red' }}>
            删除
          </a>
        </Space>
      ),
    },
  ];

  return (
    <div className="role-page">
      <Card title="角色管理">
        <div className="search-bar">
          <Input
            placeholder="角色名称"
            style={{ width: 200, marginRight: 10 }}
            value={searchParams.roleName}
            onChange={(e) => setSearchParams({ ...searchParams, roleName: e.target.value })}
          />
          <Input
            placeholder="角色编码"
            style={{ width: 200, marginRight: 10 }}
            value={searchParams.roleCode}
            onChange={(e) => setSearchParams({ ...searchParams, roleCode: e.target.value })}
          />
          <Button type="primary" onClick={handleSearch}>
            搜索
          </Button>
          <Button style={{ marginLeft: 10 }} onClick={handleReset}>
            重置
          </Button>
          <Button type="primary" style={{ marginLeft: 10 }} onClick={handleAddRole}>
            新增角色
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={roles}
          rowKey="id"
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: total,
            onChange: handlePageChange,
          }}
        />
      </Card>

      {/* 角色编辑模态框 */}
      <Modal
        title={editingRole ? '编辑角色' : '新增角色'}
        open={isModalVisible}
        onOk={handleSaveRole}
        onCancel={() => setIsModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="roleName"
            label="角色名称"
            rules={[{ required: true, message: '请输入角色名称' }]}
          >
            <Input placeholder="请输入角色名称" />
          </Form.Item>
          <Form.Item
            name="roleCode"
            label="角色编码"
            rules={[{ required: true, message: '请输入角色编码' }]}
          >
            <Input placeholder="请输入角色编码" />
          </Form.Item>
          <Form.Item
            name="description"
            label="描述"
          >
            <Input.TextArea placeholder="请输入角色描述" rows={4} />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            initialValue={1}
          >
            <Select>
              <Option value={1}>启用</Option>
              <Option value={0}>禁用</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* 权限分配模态框 */}
      <Modal
        title="分配权限"
        open={isPermissionModalVisible}
        onOk={handleSavePermissions}
        onCancel={() => setIsPermissionModalVisible(false)}
        width={600}
      >
        {permissions.length > 0 ? (
          <Tree
            checkable
            onCheck={onCheck}
            checkedKeys={selectedPermissions}
          >
            {renderTreeNodes(permissions)}
          </Tree>
        ) : (
          <div style={{ textAlign: 'center', padding: '20px' }}>加载中...</div>
        )}
      </Modal>
    </div>
  );
};

export default RolePage;