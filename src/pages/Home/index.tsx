import { Card, Row, Col, Button, Badge, Table, Spin, message } from 'antd';
import {
  AppstoreOutlined,
  RobotOutlined,
  FolderOpenOutlined,
  DatabaseOutlined,
  PlusOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'umi';
import { dashboardService } from '@/services/system';
import styles from './index.less';

// 统计卡片数据类型
interface StatCard {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  suffix: string;
  subInfo: string;
}

// 任务数据类型
interface Task {
  key: string;
  taskCode: string;
  processName: string;
  robotName: string;
  status: string;
  statusColor: string;
  createTime: string;
}

// 系统信息数据类型
interface SystemInfo {
  label: string;
  value: string;
}

// 快捷入口数据类型
interface QuickEntry {
  name: string;
  icon: React.ReactNode;
  color: string;
  desc: string;
  path: string;
}

// 仪表盘概览接口响应数据类型 - 根据实际接口格式修正
interface DashboardOverview {
  totalTask: number;          // 总任务数
  totalRobot: number;         // 机器人总数
  totalProcess: number;       // 流程总数
  totalData: number;          // 数据总量
  runningTask: number;        // 运行中任务数
  pendingTask: number;        // 待执行任务数
  completeTask: number;       // 已完成任务数
  failTask: number;           // 失败任务数
}

// 最近任务接口响应数据类型
interface RecentTask {
  id: string;
  taskCode: string;
  processName: string;
  robotName: string;
  status: string;
  createTime: string;
  startTime?: string;
  endTime?: string;
}

const HomePage: React.FC = () => {
  // 获取导航对象和路由信息
  const navigate = useNavigate();
  const location = useLocation();

  // 获取当前日期
  const today = new Date();
  const dateString = today.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'long'
  });

  // 状态管理
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<DashboardOverview | null>(null);
  const [recentTasks, setRecentTasks] = useState<RecentTask[]>([]);

  // 滚动条修复 - 每次进入页面时重置滚动状态
  useEffect(() => {
    const fixScrollIssues = () => {
      // 重置body和html元素的滚动状态
      document.body.style.overflow = 'auto';
      document.documentElement.style.overflow = 'auto';
      document.body.style.height = 'auto';
      document.documentElement.style.height = 'auto';

      // 滚动到页面顶部
      window.scrollTo(0, 0);

      // 确保布局内容区域可滚动
      const layoutSelectors = [
        '.ant-layout-content',
        '.ant-pro-basicLayout-content',
        '.ant-pro-page-container'
      ];

      layoutSelectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
          (element as HTMLElement).style.overflow = 'auto';
          (element as HTMLElement).style.height = 'auto';
        });
      });

      console.log('滚动条状态已重置');
    };

    // 延迟执行以确保DOM完全加载
    const timer = setTimeout(fixScrollIssues, 100);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  // 调用接口获取数据
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // 并行获取概览数据和最近任务数据
        const [overviewResponse, recentTasksResponse] = await Promise.all([
          dashboardService.getOverview(),
          dashboardService.getRecentTasks()
        ]);

        // 处理概览数据 - 根据实际接口格式修正
        if (overviewResponse.code === 100200 && overviewResponse.data) {
          setDashboardData(overviewResponse.data);
          console.log('获取概览数据成功:', overviewResponse.data);
        } else {
          console.warn('获取概览数据失败:', overviewResponse);
          // 设置默认数据用于演示
          setDashboardData({
            totalTask: 40,
            totalRobot: 17,
            totalProcess: 3,
            totalData: 15,
            runningTask: 5,
            pendingTask: 12,
            completeTask: 8,
            failTask: 19
          });
        }

        // 处理最近任务数据
        if (recentTasksResponse.code === 100200 && recentTasksResponse.data) {
          setRecentTasks(recentTasksResponse.data);
          console.log('获取最近任务数据成功:', recentTasksResponse.data);
        } else {
          console.warn('获取最近任务数据失败:', recentTasksResponse);
          // 设置默认的最近任务数据用于演示
          setRecentTasks([
            {
              id: '1',
              taskCode: 'TASK001',
              processName: '数据采集流程',
              robotName: '机器人01',
              status: '运行中',
              createTime: '2024-01-15 10:30:00'
            },
            {
              id: '2',
              taskCode: 'TASK002',
              processName: '数据解析流程',
              robotName: '机器人02',
              status: '已完成',
              createTime: '2024-01-15 09:15:00'
            },
            {
              id: '3',
              taskCode: 'TASK003',
              processName: '数据加工流程',
              robotName: '机器人03',
              status: '待执行',
              createTime: '2024-01-15 08:45:00'
            }
          ]);
        }

      } catch (error) {
        console.error('获取仪表盘数据失败:', error);
        message.error('获取数据失败，请稍后重试');

        // 设置默认数据用于演示
        setDashboardData({
          totalTask: 40,
          totalRobot: 17,
          totalProcess: 3,
          totalData: 15,
          runningTask: 5,
          pendingTask: 12,
          completeTask: 8,
          failTask: 19
        });

        setRecentTasks([
          {
            id: '1',
            taskCode: 'TASK001',
            processName: '数据采集流程',
            robotName: '机器人01',
            status: '运行中',
            createTime: '2024-01-15 10:30:00'
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // 处理数据 - 根据实际接口格式修正
  const statsData: StatCard[] = dashboardData ? [
    {
      title: '总任务数',
      value: dashboardData.totalTask || 0,
      icon: <AppstoreOutlined />,
      color: '#4F46E5',
      suffix: '个',
      subInfo: `运行中 ${dashboardData.runningTask || 0}`
    },
    {
      title: '机器人总数',
      value: dashboardData.totalRobot || 0,
      icon: <RobotOutlined />,
      color: '#EC4899',
      suffix: '台',
      subInfo: `在线 ${dashboardData.totalRobot || 0}`
    },
    {
      title: '流程总数',
      value: dashboardData.totalProcess || 0,
      icon: <FolderOpenOutlined />,
      color: '#3B82F6',
      suffix: '个',
      subInfo: `启用 ${dashboardData.totalProcess || 0}`
    },
    {
      title: '数据总量',
      value: dashboardData.totalData || 0,
      icon: <DatabaseOutlined />,
      color: '#10B981',
      suffix: '条',
      subInfo: `今日新增 0`
    },
  ] : [];

  // 任务状态数据 - 根据实际接口格式修正
  const taskStatusData = dashboardData ? [
    { status: '运行中', count: dashboardData.runningTask || 0, color: '#F59E0B' },
    { status: '待执行', count: dashboardData.pendingTask || 0, color: '#6B7280' },
    { status: '已完成', count: dashboardData.completeTask || 0, color: '#10B981' },
    { status: '失败', count: dashboardData.failTask || 0, color: '#EF4444' },
  ] : [
    // 默认值，防止 API 响应不符合预期时出现错误
    { status: '运行中', count: 0, color: '#F59E0B' },
    { status: '待执行', count: 0, color: '#6B7280' },
    { status: '已完成', count: 0, color: '#10B981' },
    { status: '失败', count: 0, color: '#EF4444' },
  ];

  // 转换最近任务数据为表格格式
  const tableTasks: Task[] = recentTasks.map((task, index) => ({
    key: task.id || (index + 1).toString(),
    taskCode: task.taskCode || 'N/A',
    processName: task.processName || 'N/A',
    robotName: task.robotName || 'N/A',
    status: task.status || '未知',
    statusColor: task.status === '运行中' ? '#F59E0B' :
      task.status === '已完成' ? '#10B981' :
        task.status === '待执行' ? '#6B7280' : '#EF4444',
    createTime: task.createTime || 'N/A'
  }));

  // 系统信息数据 - 由于接口不包含系统信息，使用默认数据
  const systemInfo: SystemInfo[] = [
    { label: '系统版本', value: 'V1.0.0' },
    { label: '最后更新', value: new Date().toLocaleDateString('zh-CN') },
    { label: '运行状态', value: '正常' }
  ];

  // 快捷入口数据（带跳转路径）- 修改流程定义路径添加addProcess参数
  const quickEntries: QuickEntry[] = [
    { name: '创建任务', icon: <PlusOutlined />, color: '#4F46E5', desc: '快速创建新的RPA任务', path: '/rpa?tab=task-list&createTask=true' },
    { name: '流程定义', icon: <AppstoreOutlined />, color: '#10B981', desc: '定义和管理RPA流程', path: '/rpa?tab=process-list&addProcess=true' },
    { name: '机器人列表', icon: <RobotOutlined />, color: '#EC4899', desc: '添加和管理机器人', path: '/rpa?tab=robot-list' },
    { name: '数据查询', icon: <DatabaseOutlined />, color: '#3B82F6', desc: '查询和分析数据', path: '/rpa?tab=data-query' },
  ];

  // 任务状态列配置
  const taskColumns = [
    {
      title: '任务编码',
      dataIndex: 'taskCode',
      key: 'taskCode',
      width: 120,
      ellipsis: true,
    },
    {
      title: '流程名称',
      dataIndex: 'processName',
      key: 'processName',
      width: 150,
      ellipsis: true,
    },
    {
      title: '服务名称',
      dataIndex: 'robotName',
      key: 'robotName',
      width: 120,
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (text: string, record: Task) => (
        <Badge
          status="default"
          style={{ backgroundColor: record.statusColor }}
          text={text}
        />
      ),
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      width: 120,
    },
  ];

  // 处理创建任务点击
  const handleCreateTask = () => {
    // 跳转到任务管理页面，并传递参数指示需要自动打开新建任务弹窗
    navigate('/rpa?tab=task-list&createTask=true');
  };

  // 处理快捷入口点击
  const handleQuickEntryClick = (path: string) => {
    navigate(path);
  };

  // 处理查看全部任务点击
  const handleViewAllTasks = () => {
    navigate('/rpa?tab=task-list');
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '400px'
      }}>
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      overflow: 'auto',
      padding: '24px',
      backgroundColor: '#f0f2f5'
    }}>
      {/* 欢迎信息 */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        padding: '24px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '8px',
        color: 'white'
      }}>
        <div>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: '600' }}>
            欢迎回来，系统管理员！
          </h2>
          <p style={{ margin: '0', fontSize: '14px', opacity: '0.9' }}>
            今天是 {dateString}，系统运行正常
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.3)'
          }}
          onClick={handleCreateTask}
        >
          创建任务
        </Button>
      </div>

      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        {statsData.map((stat, index) => (
          <Col span={6} key={index}>
            <Card bordered={false} style={{ borderRadius: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: '16px',
                    fontSize: '20px',
                    backgroundColor: stat.color + '20',
                    color: stat.color
                  }}
                >
                  {stat.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '28px', fontWeight: '600', lineHeight: '1', marginBottom: '4px' }}>
                    {stat.value}
                    <span style={{ fontSize: '14px', fontWeight: 'normal', marginLeft: '4px', opacity: '0.7' }}>
                      {stat.suffix}
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
                    {stat.title}
                  </div>
                  <div style={{ fontSize: '12px', color: '#999' }}>
                    {stat.subInfo}
                  </div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 任务状态和最近任务 */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        {/* 左侧任务状态和最近任务 */}
        <Col span={16}>
          {/* 任务状态预览 */}
          <Card
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>任务状态预览</span>
                <a
                  href="#"
                  style={{ fontSize: '12px', color: '#1890ff' }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleViewAllTasks();
                  }}
                >
                  查看详情 &gt;
                </a>
              </div>
            }
            bordered={false}
            style={{ marginBottom: '16px', borderRadius: '8px' }}
          >
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px'
            }}>
              {taskStatusData.map((item, index) => (
                <div key={index} style={{ display: 'flex', alignItems: 'center' }}>
                  <div
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      marginRight: '12px',
                      backgroundColor: item.color
                    }}
                  />
                  <div>
                    <div style={{ fontSize: '18px', fontWeight: '600', lineHeight: '1' }}>
                      {item.count}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666', marginTop: '2px' }}>
                      {item.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* 最近任务 */}
          <Card
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>最近任务</span>
                <a
                  href="#"
                  style={{ fontSize: '12px', color: '#1890ff' }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleViewAllTasks();
                  }}
                >
                  查看全部 &gt;
                </a>
              </div>
            }
            bordered={false}
            style={{ borderRadius: '8px' }}
          >
            <Table
              dataSource={tableTasks}
              columns={taskColumns}
              pagination={false}
              size="small"
              scroll={{ y: 300 }}
            />
          </Card>
        </Col>

        {/* 右侧快捷入口和系统信息 */}
        <Col span={8}>
          {/* 快捷入口 */}
          <Card
            title={<span>快捷入口</span>}
            bordered={false}
            style={{ marginBottom: '16px', borderRadius: '8px' }}
          >
            <div>
              {quickEntries.map((entry, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px 0',
                    cursor: 'pointer',
                    transition: 'background-color 0.2s',
                    borderRadius: '4px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f5f5f5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                  onClick={() => handleQuickEntryClick(entry.path)}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: '12px',
                      fontSize: '16px',
                      backgroundColor: entry.color + '20',
                      color: entry.color
                    }}
                  >
                    {entry.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px', fontWeight: '500', marginBottom: '2px' }}>
                      {entry.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#666' }}>
                      {entry.desc}
                    </div>
                  </div>
                  <ArrowRightOutlined style={{ color: '#ccc', fontSize: '12px' }} />
                </div>
              ))}
            </div>
          </Card>

          {/* 系统信息 */}
          <Card
            title={<span>系统信息</span>}
            bordered={false}
            style={{ borderRadius: '8px' }}
          >
            <div>
              {systemInfo.map((info, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 0',
                    borderBottom: index < systemInfo.length - 1 ? '1px solid #f0f0f0' : 'none'
                  }}
                >
                  <div style={{ fontSize: '14px', color: '#666' }}>
                    {info.label}
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: '500' }}>
                    {info.value}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;