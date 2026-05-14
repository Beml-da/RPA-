// 根据环境变量决定是否启用 Mock
const useMock = process.env.USE_MOCK === 'true';

// 只在 USE_MOCK 为 true 时提供 mock 数据
export default useMock ? {
  // 模拟登录接口
  'POST /api/auth/login': (req: any, res: any) => {
    const { username, password } = req.body;
    // 模拟验证逻辑
    if (username === 'admin' && password === 'admin123') {
      res.json({
        code: 100200,
        msg: '操作成功',
        data: {
          token: 'mock-token-' + Date.now(),
          user: {
            id: 1,
            username: 'admin',
            realName: '系统管理员',
            avatar: null,
            email: 'admin@rpa-system.com',
            phone: '13800138000',
            status: 1,
            createTime: new Date().toISOString(),
            updateTime: new Date().toISOString(),
          },
        },
      });
    } else {
      res.json({
        code: 100401,
        msg: '用户名或密码错误',
      });
    }
  },
  
  // 模拟获取用户信息接口
  'GET /api/v1/user/info': (req: any, res: any) => {
    res.json({
      code: 100200,
      msg: '操作成功',
      data: {
        id: 1,
        username: 'admin',
        realName: '系统管理员',
        avatar: null,
        email: 'admin@rpa-system.com',
        phone: '13800138000',
        status: 1,
        createTime: new Date().toISOString(),
        updateTime: new Date().toISOString(),
        role: '超级管理员',
      },
    });
  },
  
  // 模拟更新用户信息接口
  'PUT /api/v1/user/info': (req: any, res: any) => {
    res.json({
      code: 100200,
      msg: '操作成功',
      data: {
        ...req.body,
        id: 1,
        username: 'admin',
        status: 1,
        role: '超级管理员',
      },
    });
  },
} : {};