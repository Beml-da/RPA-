import { defineConfig } from '@umijs/max';

export default defineConfig({
  antd: {},
  access: {},
  model: {},
  initialState: {},
  request: {},
  layout: {
    title: '重庆工程学院',
    theme: {
      primaryColor: '#1890ff',
    },
  },
  routes: [
    {
      path: '/',
      redirect: '/login',
    },
    {
      name: "登录页",
      path: '/login',
      component: './Login',
      layout: false
    },
    {
      name: '首页',
      path: '/home',
      component: './Home',
      access: 'canAccessRoute',
    },
    {
      name: 'RPA运营管理',
      path: '/rpa',
      component: './Rpa',
      access: 'canAccessRoute',
    },
    {
      path: '/rpa/task-detail/:id',
      component: './Rpa',
      access: 'canAccessRoute',
    },
    {
      name: '系统管理',
      path: '/system',

      routes: [
        {
          path: '/system',
          redirect: '/system/info',
        },
        {
          name: '个人信息',
          path: '/system/info',
          component: './Info',
          access: 'canAccessRoute',
        },
        {
          name: '用户管理',
          path: '/system/user',
          component: './User',
          access: 'canAccessRoute',
        },
        {
          name: '角色管理',
          path: '/system/role',
          component: './Role',
          access: 'canAccessRoute',
        },
        {
          name: '资源管理',
          path: '/system/resource',
          component: './Resource',
          access: 'canAccessRoute',
        },
      ],
    },
    {
      name: '指标管理',
      path: '/index-management',
      component: './IndexManagement',
      access: 'canAccessRoute',
    }

  ],
  proxy: {
    '/api': {
      target: 'http://10.209.222.154:8080',
      changeOrigin: true,
      pathRewrite: {
        '^/api': '/api'
      }
    }
  },
  npmClient: 'pnpm',
});