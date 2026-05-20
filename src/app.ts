import { resourceService, roleService, authService } from '@/services/system';
import type { RuntimeConfig } from '@@/plugin-initial-state';
import type { MenuDataItem } from '@ant-design/pro-layout';
import { theme } from 'antd';

let dynamicRoutes: any[] = [];

export async function getInitialState(): Promise<{
  name: string;
  username?: string;
  avatar?: string;
  resourceIds?: number[];
  resources?: any[];
  roleId?: string;
  routes?: any[];
}> {
  try {

    const token = localStorage.getItem('token');
    const localStorageUsername = localStorage.getItem('username');

    if (!token) {
      return {
        name: localStorageUsername || '未登录用户',
        username: localStorageUsername || '',
        avatar: '',
        resourceIds: [],
        resources: []
      };
    }

    let userInfo = { name: localStorageUsername || '用户', username: localStorageUsername || '', roleIds: [], roleId: null };
    try {
      const userResponse = await authService.getCurrentUser();
      if (userResponse.code === 100200 && userResponse.data) {
        userInfo = userResponse.data.user || userResponse.data;
        // 优先使用localStorage中的username
        userInfo.username = localStorageUsername || userInfo.username || '';
        userInfo.name = localStorageUsername || userInfo.name || '用户';

        if (userInfo.roleIds && userInfo.roleIds.length > 0) {
          userInfo.roleId = userInfo.roleIds[0];
        }
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }

    let resources: any[] = [];
    try {
      const resourceResponse = await resourceService.getResources({});
      if (resourceResponse.code === 100200) {
        resources = resourceResponse.data || [];
      }
    } catch (error) {
      console.error('获取资源失败:', error);
    }

    let resourceIds: number[] = [];
    try {
      const roleId = userInfo.roleId;
      if (!roleId && userInfo.username === 'admin') {
        resourceIds = resources
          .filter(item => item.resourceType === 1)
          .map(item => Number(item.id));
      } else if (roleId) {
        const roleResponse = await roleService.getRolePermissions(roleId);
        if (roleResponse.code === 100200) {
          resourceIds = (roleResponse.data?.resourceIds || []).map(Number);
        }
      }
    } catch (error) {
      console.error('获取权限失败:', error);
    }

    const generatedRoutes = generateDynamicRoutes(resources, resourceIds);
    dynamicRoutes = generatedRoutes;

    return {
      name: userInfo.name || '用户',
      username: userInfo.username || '',
      avatar: userInfo.avatar || '',
      resourceIds,
      resources,
      roleId: userInfo.roleId || null,
      routes: generatedRoutes
    };
  } catch (error) {
    console.error('初始化失败:', error);
    const localStorageUsername = localStorage.getItem('username');
    return {
      name: localStorageUsername || '用户',
      username: localStorageUsername || '',
      avatar: '',
      resourceIds: [],
      resources: []
    };
  }
}

function generateDynamicRoutes(resources: any[], resourceIds: number[]): any[] {
  const accessibleResources = resources.filter(item =>
    item.resourceType === 1 && resourceIds.includes(Number(item.id))
  );

  const routeMap: Record<string, any> = {};
  accessibleResources.forEach(res => {
    routeMap[res.id] = {
      path: res.path,
      name: res.resourceName,
      component: getComponentForPath(res.path),
      access: 'canAccessRoute',
      routes: [],
    };
  });

  const roots: any[] = [];
  accessibleResources.forEach(res => {
    if (!res.parentId || res.parentId === 0) {
      roots.push(routeMap[res.id]);
    } else if (routeMap[res.parentId]) {
      routeMap[res.parentId].routes.push(routeMap[res.id]);
    }
  });

  return roots;
}

function getComponentForPath(path: string): string {
  const map: Record<string, string> = {
    '/home': '@/pages/Home',
    '/rpa': '@/pages/Rpa',
    '/system': '@/pages/Info',
    '/system/info': '@/pages/Info',
    '/system/user': '@/pages/User',
    '/system/role': '@/pages/Role',
    '/system/resource': '@/pages/Resource',
    '/dashboard': '@/pages/Dashboard',
  };
  return map[path] || '@/pages/Home';
}

export function patchRoutes({ routes }: { routes: any[] }) {
  if (!dynamicRoutes.length) return;

  const all = Array.isArray(routes) ? routes : Object.values(routes || {});
  let layout = all.find(r => r.id === 'ant-design-pro-layout');
  if (!layout) layout = all.find(r => r.path === '/');

  if (layout) {
    layout.routes = [...(layout.routes || []), ...dynamicRoutes];
  }
}

export const layout = ({ initialState }: { initialState: any }) => {
  return {
    logo: false,
    title: '重庆工程学院',
    layout: 'top',
    menu: {
      locale: false,
      theme: 'dark',
    },

    menuDataRender: () => {
      const allRoutes = [...dynamicRoutes];
      const home = allRoutes.find(r => r.path === '/home');
      const rpa = allRoutes.find(r => r.path === '/rpa');
      const system = allRoutes.find(r => r.path === '/system');
      const indexManagement = allRoutes.find(r => r.path === '/index-management');

      if (system) {
        system.routes = allRoutes.filter(r =>
          r.path.startsWith('/system/')
        );
      }

      return [home, rpa, system, indexManagement].filter(Boolean);
    },

    headerStyle: {
      backgroundColor: '#1e3a8a',
      color: '#fff',
    },
    headerTheme: 'dark',

    avatar: true,
    // 使用initialState中的username，支持响应式更新
    name: initialState?.username || initialState?.name || '用户',
    logout: () => {
      localStorage.clear();
      window.location.href = '/login';
    },
  };
};

export const request = {
  timeout: 10000,
  withCredentials: true,
  requestInterceptors: [
    (config: any) => {
      if (config.url?.includes('/auth/login')) return config;
      const token = localStorage.getItem('token');
      if (token) {
        config.headers = config.headers || {};
        Object.assign(config.headers, { Authorization: `Bearer ${token}` });
      }
      return config;
    },
  ],
  responseInterceptors: [
    (response: any) => {
      if (response.status === 401) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject('登录已过期');
      }
      if (response.data?.code !== 100200) {
        return Promise.reject(response.data?.msg || '请求失败');
      }
      return response;
    },
  ],
};