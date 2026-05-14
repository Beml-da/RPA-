// src/pages/Rpa/index.tsx
import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'umi';
import {
  Layout,
  Menu,
  Card,
  Typography,
  Spin,
  Empty,
} from 'antd';
import {
  RobotOutlined,
  AppstoreOutlined,
  OrderedListOutlined,
  LineChartOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import './index.less';

const { Sider, Content } = Layout;
const { Title } = Typography;

// 导入子页面组件
import RobotList from './RobotList';
import TaskManagement from './TaskManagement';
import TaskDetail from './TaskDetail';
import ExecutionRecord from './ExecutionRecord';
import ProcessManagement from './ProcessManagement';
import ProcessList from './ProcessList';
import DataAnalysis from './DataAnalysis';
import DataCollection from './DataCollection';
import DataParsing from './DataParsing';
import DataProcessing from './DataProcessing';
import DataQuery from './DataQuery';
import SystemSettings from './SystemSettings';

// 页面配置
const menuItems = [
  {
    key: 'task-management',
    icon: <OrderedListOutlined />,
    label: '任务管理',
    children: [
      {
        key: 'task-list',
        label: '任务列表',
      },
      {
        key: 'execution-record',
        label: '执行记录',
      },
    ],
  },
  {
    key: 'robot-management',
    icon: <RobotOutlined />,
    label: '机器人管理',
    children: [
      {
        key: 'robot-list',
        label: '机器人列表',
      },
    ],
  },
  {
    key: 'process-management',
    icon: <AppstoreOutlined />,
    label: '流程管理',
    children: [
      {
        key: 'process-list',
        label: '流程列表',
      },
    ],
  },
  {
    key: 'data-management',
    icon: <LineChartOutlined />,
    label: '数据管理',
    children: [
      {
        key: 'data-collection',
        label: '数据采集',
      },
      {
        key: 'data-parsing',
        label: '数据解析',
      },
      {
        key: 'data-processing',
        label: '数据加工',
      },
      {
        key: 'data-query',
        label: '数据查询',
      },
    ],
  },
];

const RpaPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState('task-list');
  const [taskDetailId, setTaskDetailId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 监听URL参数，设置选中的标签页
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tabParam = searchParams.get('tab');

    if (tabParam) {
      setCurrentPage(tabParam);
    }

    // 检测是否在任务详情页
    const pathParts = location.pathname.split('/');
    if (pathParts[1] === 'rpa' && pathParts[2] === 'task-detail' && pathParts[3]) {
      setCurrentPage('task-detail');
      setTaskDetailId(pathParts[3]);
    }
  }, [location.search, location.pathname]);

  // 处理菜单项点击
  const handleMenuClick = ({ key }: { key: string }) => {
    setCurrentPage(key);

    // 更新URL参数
    const searchParams = new URLSearchParams(location.search);
    searchParams.set('tab', key);
    navigate({
      pathname: location.pathname,
      search: searchParams.toString()
    });
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'robot-list':
        return <RobotList />;
      case 'task-management':
      case 'task-list':
        return <TaskManagement />;
      case 'task-detail':
        return taskDetailId ? <TaskDetail taskId={taskDetailId} /> : <Empty description="任务ID无效" />;
      case 'execution-record':
        return <ExecutionRecord />;
      case 'process-management':
      case 'process-list':
        return <ProcessList />;
      case 'data-management':
      case 'data-collection':
        return <DataCollection />;
      case 'data-parsing':
        return <DataParsing />;
      case 'data-processing':
        return <DataProcessing />;
      case 'data-analysis':
      case 'data-query':
        return <DataQuery />;
      default:
        return <Empty description="请选择一个页面" />;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={200} style={{ backgroundColor: '#fff' }}>
        <div className="rpa-sidebar">
          <div className="sidebar-header">
            <Title level={5}>RPA运营管理</Title>
          </div>
          <Menu
            mode="inline"
            selectedKeys={[currentPage]}
            onSelect={handleMenuClick}
            style={{ height: '100%', borderRight: 0 }}
            items={menuItems}
          />
        </div>
      </Sider>
      <Layout>
        <Content style={{ padding: '24px' }}>
          <Card className="rpa-content-card">
            {loading ? <Spin size="large" /> : renderContent()}
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
};

export default RpaPage;