// src/services/auth.ts
import { request } from '@umijs/max';

// 是否使用 Mock（可通过环境变量控制）
const USE_MOCK = false; // 直接设置为false，使用真实后端接口

// Mock 数据
const mockLogin = (body: { username: string; password: string }) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (body.username === 'admin' && body.password === 'admin123') {
        resolve({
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
        resolve({
          code: 100401,
          msg: '用户名或密码错误',
        });
      }
    }, 300);
  });
};

/**
 * 登录接口
 * @param body 登录参数
 * @param options 其他配置
 * @returns 登录结果
 */
export async function login(
  body: {
    username: string;
    password: string;
  },
  options?: { [key: string]: any },
) {
  if (USE_MOCK) {
    return mockLogin(body);
  }
  return request<{
    code: number;
    msg: string;
    data?: {
      token: string;
      user: {
        id: number;
        username: string;
        realName: string;
        avatar: string | null;
        email: string;
        phone: string;
        status: number;
        createTime: string;
        updateTime: string;
      };
    };
  }>('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',

    },
    data: body,
    ...(options || {}),
  });
}