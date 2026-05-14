import React, { useState, useEffect } from 'react';
import {
  Table,
  Input,
  Select,
  Button,
  Popconfirm,
  message,
  Modal,
  Form,
  InputNumber,
  Switch,
  Tag,
} from 'antd';
import { resourceService } from '@/services/system';

const { Option } = Select;
const { Search } = Input;

const ResourcePage = () => {
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState({
    keyword: '',
    resourceType: '',
    page: 1,
    pageSize: 10,
  });
  const [form] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [currentResource, setCurrentResource] = useState<any>(null);

  // 获取资源列表
  const fetchResources = async () => {
    setLoading(true);
    try {
      const response = await resourceService.getResources(searchParams);
      setResources(response.data || []);
    } catch (error) {
      message.error('获取资源列表失败');
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  // 初始化获取资源列表
  useEffect(() => {
    fetchResources();
  }, [searchParams]);

  // 搜索资源
  const handleSearch = () => {
    setSearchParams({ ...searchParams, page: 1 });
  };

  // 重置搜索
  const handleReset = () => {
    setSearchParams({
      keyword: '',
      resourceType: '',
      page: 1,
      pageSize: 10,
    });
  };

  // 打开新增资源模态框
  const handleAddResource = () => {
    setIsEdit(false);
    setCurrentResource(null);
    form.resetFields();
    setModalVisible(true);
  };

  // 打开编辑资源模态框
  const handleEditResource = (resource: any) => {
    setIsEdit(true);
    setCurrentResource(resource);
    form.setFieldsValue(resource);
    setModalVisible(true);
  };

  // 保存资源
  const handleSaveResource = async () => {
    try {
      const values = await form.validateFields();
      console.log('保存资源参数:', values);
      if (isEdit && currentResource) {
        const updateResponse = await resourceService.updateResource(currentResource.id, values);
        console.log('更新资源响应:', updateResponse);
        if (updateResponse.code === 100200) {
          message.success('资源更新成功');
        } else {
          message.error('资源更新失败');
        }
      } else {
        console.log('开始调用添加资源接口');
        const addResponse = await resourceService.addResource(values);
        console.log('添加资源响应:', addResponse);
        if (addResponse.code === 100200) {
          message.success('资源新增成功');
        } else {
          message.error('资源新增失败');
        }
      }
      setModalVisible(false);
      fetchResources();
    } catch (error) {
      message.error('保存失败');
      console.error('Error saving resource:', error);
    }
  };

  // 删除资源
  const handleDeleteResource = async (id: string) => {
    try {
      await resourceService.deleteResource(id);
      message.success('资源删除成功');
      fetchResources();
    } catch (error) {
      message.error('删除失败');
      console.error('Error deleting resource:', error);
    }
  };

  // 切换资源状态
  const handleToggleStatus = async (id: string, status: number) => {
    try {
      await resourceService.toggleResourceStatus(id, { status: status === 1 ? 0 : 1 });
      message.success('状态切换成功');
      fetchResources();
    } catch (error) {
      message.error('状态切换失败');
      console.error('Error toggling status:', error);
    }
  };

  // 资源类型标签
  const getResourceTypeTag = (type: string) => {
    if (type === '1') {
      return <Tag color="blue">菜单</Tag>;
    } else if (type === '2') {
      return <Tag color="orange">API</Tag>;
    }
    return <Tag>未知</Tag>;
  };

  // 资源状态标签
  const getResourceStatusTag = (status: number) => {
    if (status === 1) {
      return <Tag color="green">启用</Tag>;
    } else {
      return <Tag color="red">禁用</Tag>;
    }
  };

  // 表格列配置
  const columns = [
    {
      title: '资源名称',
      dataIndex: 'resourceName',
      key: 'resourceName',
    },
    {
      title: '资源编码',
      dataIndex: 'resourceCode',
      key: 'resourceCode',
    },
    {
      title: '资源类型',
      dataIndex: 'resourceType',
      key: 'resourceType',
      render: (type: string) => getResourceTypeTag(type),
    },
    {
      title: '路径/URL',
      dataIndex: 'path',
      key: 'path',
    },
    {
      title: '图标',
      dataIndex: 'icon',
      key: 'icon',
    },
    {
      title: '排序',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => getResourceStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <>
          <Button
            type="link"
            onClick={() => handleEditResource(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定删除该资源吗？"
            onConfirm={() => handleDeleteResource(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger>删除</Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  return (
    <div className="resource-page">
      <div className="page-header">
        <h2>资源管理</h2>
        <Button type="primary" onClick={handleAddResource}>
          新增资源
        </Button>
      </div>

      <div className="search-bar">
        <Input
          placeholder="资源名称"
          value={searchParams.keyword}
          onChange={(e) => setSearchParams({ ...searchParams, keyword: e.target.value })}
          style={{ width: 200, marginRight: 10 }}
        />
        <Select
          placeholder="资源类型"
          value={searchParams.resourceType}
          onChange={(value) => setSearchParams({ ...searchParams, resourceType: value })}
          style={{ width: 150, marginRight: 10 }}
        >
          <Option value="">请选择</Option>
          <Option value="1">菜单</Option>
          <Option value="2">按钮/接口</Option>
        </Select>
        <Button type="primary" onClick={handleSearch} style={{ marginRight: 10 }}>
          查询
        </Button>
        <Button onClick={handleReset}>
          重置
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={resources}
        loading={loading}
        rowKey="id"
        pagination={{
          current: searchParams.page,
          pageSize: searchParams.pageSize,
          onChange: (page, pageSize) => setSearchParams({ ...searchParams, page, pageSize }),
        }}
      />

      <Modal
        title={isEdit ? '编辑资源' : '新增资源'}
        open={modalVisible}
        onOk={handleSaveResource}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="parentId"
            label="父资源ID"
          >
            <InputNumber min={0} placeholder="请输入父资源ID" />
          </Form.Item>
          <Form.Item
            name="resourceName"
            label="资源名称"
            rules={[{ required: true, message: '请输入资源名称' }]}
          >
            <Input placeholder="请输入资源名称" />
          </Form.Item>
          <Form.Item
            name="resourceCode"
            label="资源编码"
            rules={[{ required: true, message: '请输入资源编码' }]}
          >
            <Input placeholder="请输入资源编码" />
          </Form.Item>
          <Form.Item
            name="resourceType"
            label="资源类型"
            rules={[{ required: true, message: '请选择资源类型' }]}
          >
            <Select placeholder="请选择资源类型">
              <Option value="1">菜单</Option>
              <Option value="2">按钮/接口</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="path"
            label="路径/URL"
            rules={[{ required: true, message: '请输入路径/URL' }]}
          >
            <Input placeholder="请输入路径/URL" />
          </Form.Item>
          <Form.Item
            name="icon"
            label="图标"
          >
            <Input placeholder="请输入图标" />
          </Form.Item>
          <Form.Item
            name="sortOrder"
            label="排序"
          >
            <InputNumber min={0} placeholder="请输入排序" />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            valuePropName="checked"
          >
            <Switch checkedChildren="启用" unCheckedChildren="禁用" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ResourcePage;