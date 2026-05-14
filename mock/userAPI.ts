const users = [
  { id: 0, name: 'Umi', nickName: 'U', gender: 'MALE' },
  { id: 1, name: 'Fish', nickName: 'B', gender: 'FEMALE' },
];

// 登录用户信息
const loginUsers = [
  { username: 'admin', password: 'admin123', name: '管理员' },
];

// 根据环境变量决定是否启用 Mock
const useMock = process.env.USE_MOCK === 'true';

// 只在 USE_MOCK 为 true 时提供 mock 数据
export default useMock ? {
  'GET /api/v1/queryUserList': (req: any, res: any) => {
    res.json({
      success: true,
      data: { list: users },
      errorCode: 0,
    });
  },
  'PUT /api/v1/user/': (req: any, res: any) => {
    res.json({
      success: true,
      errorCode: 0,
    });
  },
  // 登录接口
  'POST /api/v1/login': (req: any, res: any) => {
    const { username, password } = req.body;
    const user = loginUsers.find(u => u.username === username && u.password === password);
    if (user) {
      res.json({
        success: true,
        data: {
          token: 'mock-token-' + Date.now(),
          user: {
            username: user.username,
            name: user.name,
          },
        },
        errorCode: 0,
      });
    } else {
      res.json({
        success: false,
        errorCode: 401,
        errorMsg: '用户名或密码错误',
      });
    }
  },
} : {};