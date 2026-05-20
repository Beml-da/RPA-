// 运行时配置
import { resourceService, roleService, authService } from '@/services/system';

// 全局变量存储动态路由
let dynamicRoutes: any[] = [];

// 全局初始化数据配置，用于 Layout 用户信息和权限初始化
export async function getInitialState(): Promise<{
    name: string;
    username?: string;
    avatar?: string;
    resourceIds?: number[];
    resources?: any[];
    roleId?: string;
    routes?: any[];
}> {
    console.log('=== 进入getInitialState函数 ===');
    try {
        console.log('=== 开始获取初始状态 ===');

        // 直接从localStorage获取username，这是最可靠的来源
        const localStorageUsername = localStorage.getItem('username');
        console.log('从localStorage获取到username:', localStorageUsername);

        // 检查当前用户身份，防止权限混淆
        const storedUsername = sessionStorage.getItem('lastUsername');
        console.log('从sessionStorage获取到lastUsername:', storedUsername);

        // 如果用户身份发生变化，清除所有缓存
        if (localStorageUsername && storedUsername && localStorageUsername !== storedUsername) {
            console.log('检测到用户身份变化，清除缓存');
            if (window.g_initialState) {
                window.g_initialState = undefined;
                console.log('已清除window.g_initialState');
            }
            localStorage.removeItem('userInfo');
            console.log('已清除localStorage中的userInfo');
        }

        // 存储当前用户身份
        if (localStorageUsername) {
            sessionStorage.setItem('lastUsername', localStorageUsername);
            console.log('已将username存储到sessionStorage:', localStorageUsername);
        }

        // 检查是否有token
        const token = localStorage.getItem('token');
        console.log('从localStorage获取到token:', token ? '存在' : '不存在');

        if (!token) {
            console.log('未检测到token，返回默认状态');
            if (window.g_initialState) {
                window.g_initialState = undefined;
                console.log('已清除window.g_initialState');
            }
            const defaultState = {
                name: localStorageUsername || '未登录用户',
                username: localStorageUsername || '',
                avatar: '',
                resourceIds: [],
                resources: []
            };
            console.log('返回默认状态:', defaultState);
            return defaultState;
        }

        // 获取用户信息
        let userInfo = { name: localStorageUsername || '用户', username: localStorageUsername || '', roleIds: [], roleId: null };
        try {
            console.log('开始获取用户信息...');
            const userResponse = await authService.getCurrentUser();
            console.log('用户信息响应:', userResponse);

            if (userResponse.code === 100200 && userResponse.data) {
                // 检查响应数据结构，用户信息可能在data.user中
                const apiUserInfo = userResponse.data.user || userResponse.data;
                console.log('API返回的用户信息:', apiUserInfo);

                // 优先使用localStorage中的username
                userInfo = {
                    ...apiUserInfo,
                    name: localStorageUsername || apiUserInfo.name || '用户',
                    username: localStorageUsername || apiUserInfo.username || ''
                };
                console.log('合并后的用户信息:', userInfo);

                // 处理角色ID：优先使用roleIds数组的第一个元素
                if (userInfo.roleIds && userInfo.roleIds.length > 0) {
                    userInfo.roleId = userInfo.roleIds[0]; // 使用第一个角色ID
                    console.log('使用roleIds数组的第一个角色ID:', userInfo.roleId);
                } else if (userInfo.roleId) {
                    console.log('使用roleId字段:', userInfo.roleId);
                } else {
                    console.warn('用户信息中未找到角色ID');
                    userInfo.roleId = null;
                }
            } else {
                console.warn('获取用户信息失败，使用localStorage中的用户名');
                userInfo = {
                    name: localStorageUsername || '用户',
                    username: localStorageUsername || '',
                    roleIds: [],
                    roleId: null,
                    roles: []
                };
                console.log('使用localStorage中的用户名:', userInfo);
            }
        } catch (error) {
            console.error('获取用户信息失败:', error);
            userInfo = {
                name: localStorageUsername || '用户',
                username: localStorageUsername || '',
                roleIds: [],
                roleId: null,
                roles: []
            };
            console.log('捕获错误后使用localStorage中的用户名:', userInfo);
        }

        // 获取所有资源
        let resources: any[] = [];
        try {
            console.log('开始获取资源列表...');
            const resourceResponse = await resourceService.getResources({});
            console.log('资源列表响应:', resourceResponse);

            if (resourceResponse.code === 100200) {
                resources = resourceResponse.data || [];
                console.log('资源列表获取成功，数量:', resources.length);
            } else {
                console.warn('获取资源列表失败，返回空资源列表');
                resources = [];
            }
        } catch (error) {
            console.error('获取资源列表失败:', error);
            resources = [];
        }

        // 获取用户角色权限
        let resourceIds: number[] = [];
        try {
            // 根据用户角色信息确定角色ID
            let roleId = userInfo.roleId;
            console.log('用户角色ID:', roleId);

            if (!roleId) {
                console.error('用户角色ID为空，无法获取权限');

                // 特殊处理：admin账号拥有所有权限
                if (userInfo.username === 'admin' && resources.length > 0) {
                    console.log('检测到admin账号，分配所有权限');
                    // 动态获取所有资源的ID
                    resourceIds = resources
                        .filter(item => item.resourceType === 1) // 只获取菜单类型资源
                        .map(item => Number(item.id));
                    console.log('admin账号权限列表（动态）:', resourceIds);
                } else {
                    // 如果角色ID为空且不是admin账号，返回空权限列表
                    resourceIds = [];
                    console.log('角色ID为空，权限列表为空');
                }
            } else {
                console.log('开始获取角色权限，角色ID:', roleId);
                const roleResponse = await roleService.getRolePermissions(roleId);
                console.log('角色权限响应:', roleResponse);

                if (roleResponse.code === 100200) {
                    const roleData = roleResponse.data || {};
                    // 根据角色管理页面的实现，权限数据在 resourceIds 字段中
                    if (roleData.resourceIds && Array.isArray(roleData.resourceIds)) {
                        resourceIds = roleData.resourceIds.map(id => Number(id));
                        console.log('角色权限获取成功，权限数量:', resourceIds.length);
                        console.log('权限列表:', resourceIds);
                    } else {
                        console.warn('角色权限数据格式不正确，resourceIds字段不存在或不是数组');
                        resourceIds = [];
                    }
                } else {
                    console.warn('获取角色权限失败，权限列表为空');
                    resourceIds = [];
                }
            }
        } catch (error) {
            console.error('获取角色权限失败:', error);
            resourceIds = [];
            console.log('权限获取失败，权限列表为空');
        }

        // 生成动态路由
        const generatedRoutes = generateDynamicRoutes(resources, resourceIds);
        // 存储动态路由到全局变量
        dynamicRoutes = generatedRoutes;
        console.log('生成的动态路由数量:', generatedRoutes.length);

        // 确保name和username都使用localStorage中的值
        const finalUsername = localStorageUsername || userInfo.username || '';
        const finalName = finalUsername || userInfo.name || '用户';
        console.log('最终用户名 - finalUsername:', finalUsername, 'finalName:', finalName);

        const result = {
            name: finalName,
            username: finalUsername,
            avatar: userInfo.avatar || '',
            resourceIds,
            resources,
            roleId: userInfo.roleId || null,
            routes: generatedRoutes
        };

        console.log('最终用户信息 - name:', result.name, 'username:', result.username);

        console.log('=== 初始状态获取完成 ===');
        console.log('用户账号:', result.username);
        console.log('用户角色ID:', result.roleId);
        console.log('分配权限数量:', result.resourceIds.length);
        console.log('权限列表:', result.resourceIds);
        console.log('生成的动态路由:', generatedRoutes);

        return result;
    } catch (error) {
        console.error('获取初始状态失败:', error);
        // 从localStorage获取username，即使获取初始状态失败
        const localStorageUsername = localStorage.getItem('username');
        console.log('错误情况下的localStorageUsername:', localStorageUsername);
        const errorState = {
            name: localStorageUsername || '用户',
            username: localStorageUsername || '',
            avatar: '',
            resourceIds: [],
            resources: []
        };
        console.log('返回错误状态:', errorState);
        return errorState;
    }
}

// 构建菜单树 - 保留函数但不使用，让 Umi 自动从 routes 生成菜单
function buildMenuTree(resources: any[]): any[] {
    const menuMap: { [key: string]: any } = {};
    const rootMenus: any[] = [];

    resources.forEach(resource => {
        menuMap[resource.id] = {
            key: resource.resourceCode,
            label: resource.resourceName,
            path: resource.path,
            icon: resource.icon,
            children: []
        };
    });

    resources.forEach(resource => {
        if (resource.parentId === 0 || !resource.parentId) {
            rootMenus.push(menuMap[resource.id]);
        } else if (menuMap[resource.parentId]) {
            menuMap[resource.parentId].children.push(menuMap[resource.id]);
        }
    });

    return rootMenus;
}

// 生成动态路由
function generateDynamicRoutes(resources: any[], resourceIds: number[]): any[] {
    // 过滤用户有权限的资源
    const accessibleResources = resources.filter(item =>
        item.resourceType === 1 && resourceIds.includes(Number(item.id))
    );

    // 构建路由映射
    const routeMap: { [key: string]: any } = {};

    // 首先创建所有路由节点
    accessibleResources.forEach(resource => {
        routeMap[resource.id] = {
            path: resource.path,
            name: resource.resourceName, // 使用资源名称作为菜单名称
            component: getComponentForPath(resource.path),
            access: 'canAccessRoute', // 添加权限控制
            routes: []
        };
    });

    // 构建路由树
    const rootRoutes: any[] = [];
    accessibleResources.forEach(resource => {
        if (resource.parentId === 0 || !resource.parentId) {
            rootRoutes.push(routeMap[resource.id]);
        } else if (routeMap[resource.parentId]) {
            routeMap[resource.parentId].routes.push(routeMap[resource.id]);
        }
    });

    return rootRoutes;
}

// 根据路径获取对应的组件
function getComponentForPath(path: string): string {
    // 基础路径映射
    const basePathMap: { [key: string]: string } = {
        '/home': '@/pages/Home',
        '/rpa': '@/pages/Rpa',
        '/system': '@/pages/User', // 默认系统管理页面
        '/system/info': '@/pages/Info',
        '/system/user': '@/pages/User',
        '/system/role': '@/pages/Role',
        '/system/resource': '@/pages/Resource',
        '/index-management': '@/pages/IndexManagement'
    };

    // 检查是否有直接映射
    if (basePathMap[path]) {
        return basePathMap[path];
    }

    // 动态处理新路径：将路径转换为组件路径
    // 例如：/dashboard -> @/pages/Dashboard
    // 例如：/new/path -> @/pages/New/Path
    const pathSegments = path.split('/').filter(segment => segment);
    if (pathSegments.length > 0) {
        // 首字母大写，其余小写
        const componentPath = pathSegments.map(segment =>
            segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase()
        ).join('/');
        return `@/pages/${componentPath}`;
    }

    // 默认返回首页组件
    return '@/pages/Home';
}

// 简化路由配置
export function patchRoutes({ routes }: any) {
    console.log('当前路由配置:', routes);

    // 如果有动态路由，将其合并到现有路由中
    if (dynamicRoutes.length > 0) {
        console.log('合并动态路由:', dynamicRoutes);

        // 找到主路由（通常是第一个路由，包含所有子路由）
        const mainRoute = routes.find((route: any) => route.path === '/') || routes[0];

        if (mainRoute) {
            // 确保主路由有 routes 属性
            if (!mainRoute.routes) {
                mainRoute.routes = [];
            }

            // 过滤掉已存在的路由，避免重复
            const existingPaths = new Set(mainRoute.routes.map((route: any) => route.path));
            const newRoutes = dynamicRoutes.filter(dynamicRoute => {
                return !existingPaths.has(dynamicRoute.path);
            });

            // 将新路由添加到主路由的 routes 中
            if (newRoutes.length > 0) {
                mainRoute.routes = [...mainRoute.routes, ...newRoutes];
                console.log('更新后的路由配置:', routes);
            }
        }
    }
}

// 添加localStorage变化监听器
function setupStorageListener() {
    // 监听storage事件，当localStorage发生变化时触发
    window.addEventListener('storage', (e) => {
        console.log('storage事件触发:', e.key, '从', e.oldValue, '变为', e.newValue);

        // 如果username发生变化，强制刷新页面
        if (e.key === 'username' && e.oldValue !== e.newValue) {
            console.log('检测到username变化，强制刷新页面');
            window.location.reload();
        }

        // 如果token发生变化，也强制刷新页面
        if (e.key === 'token' && e.oldValue !== e.newValue) {
            console.log('检测到token变化，强制刷新页面');
            window.location.reload();
        }
    });

    // 添加自定义事件监听，用于同一页面内的localStorage变化
    window.addEventListener('localStorageChange', (e: any) => {
        console.log('自定义localStorageChange事件:', e.detail);
        if (e.detail.key === 'username') {
            console.log('检测到username变化，强制刷新页面');
            window.location.reload();
        }
    });
}

// 运行时渲染
export async function render(oldRender: any) {
    try {
        console.log('=== 开始渲染应用 ===');

        // 设置localStorage监听器
        setupStorageListener();

        // 清除初始状态缓存
        if (window.g_initialState) {
            console.log('清除初始状态缓存');
            window.g_initialState = undefined;
        }
        // 直接从localStorage获取username并打印
        const localStorageUsername = localStorage.getItem('username');
        console.log('渲染时从localStorage获取到username:', localStorageUsername);
        // 执行getInitialState
        const initialState = await getInitialState();
        console.log('getInitialState返回的状态:', initialState);
        // 手动设置初始状态
        if (window.g_initialState && window.g_initialState.setInitialState) {
            console.log('手动设置初始状态');
            window.g_initialState.setInitialState(initialState);
        }
    } catch (error) {
        console.error('初始化失败:', error);
    } finally {
        if (typeof oldRender === 'function') {
            console.log('执行oldRender');
            oldRender();
        }
    }
}

// 布局配置
export const layout = (initialState: any) => {
    // 直接从localStorage获取username
    const localStorageUsername = localStorage.getItem('username');
    console.log('Layout函数中从localStorage获取到username:', localStorageUsername);
    console.log('Layout initialState:', initialState);

    // 优先使用localStorage中的username
    const displayName = localStorageUsername || initialState?.username || initialState?.name || '用户';
    console.log('最终显示的用户名:', displayName);

    return {
        logo: false,
        title: '重庆工程学院',
        layout: 'top',
        menu: {
            locale: false,
            theme: 'dark',
        },
        header: {
            theme: 'dark',
            style: {
                backgroundColor: '#1890ff',
            },
        },
        avatar: true,
        name: displayName,
        logout: () => {
            // 清除所有本地存储数据
            localStorage.removeItem('token');
            localStorage.removeItem('userInfo');
            localStorage.removeItem('username');
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('tokenExpiry');

            // 清除 UmiJS 的初始状态缓存
            if (window.g_initialState) {
                window.g_initialState = undefined;
            }

            // 清除 sessionStorage 中的缓存
            sessionStorage.clear();

            // 强制刷新页面，确保所有状态被清除
            window.location.href = '/login';
        },
        onMenuHeaderClick: () => {
            window.location.href = '/home';
        },
    };
};

// ====================== ✅ 修复完毕的请求配置 ======================
export const request = {
    // 基础配置
    timeout: 10000,
    withCredentials: true,

    // 请求拦截器
    requestInterceptors: [
        (config) => {
            console.log('请求拦截器 - URL:', config.url);

            // 登录请求不添加Authorization头
            if (config.url?.includes('/auth/login')) {
                console.log('登录请求，跳过Authorization头');
                return config;
            }

            const token = localStorage.getItem('token');
            if (token) {
                config.headers = config.headers || {};
                Object.assign(config.headers, { Authorization: `Bearer ${token}` });
                console.log('已添加Authorization头');
            } else {
                console.log('未检测到token，不添加Authorization头');
            }

            return config;
        },
    ],

    // 响应拦截器 - 只使用一个拦截器，同时处理成功和错误
    responseInterceptors: [
        (response) => {
            console.log('响应拦截器 - 原始响应:', response.status, response.config?.url);

            // 检查是否是错误响应（HTTP状态码非200）
            if (response.status !== 200) {
                console.error('HTTP错误:', response.status, response.statusText);

                // 处理401未授权
                if (response.status === 401) {
                    console.log('检测到401未授权，跳转到登录页');
                    localStorage.clear();
                    sessionStorage.clear();
                    window.g_initialState = undefined;
                    window.location.href = '/login';
                    return Promise.reject(new Error('登录已过期，请重新登录'));
                }

                return Promise.reject(new Error(`HTTP错误: ${response.status}`));
            }

            // 检查响应数据
            if (!response.data) {
                console.warn('响应数据为空');
                return response;
            }

            console.log('响应数据:', response.data);

            // 根据业务状态码判断成功/失败
            if (response.data.code === 100200) {
                console.log('请求成功:', response.data.msg || '操作成功');
                return response;
            }

            // 其他状态码抛出错误
            console.warn('业务逻辑失败:', response.data.msg, '错误码:', response.data.code);
            return Promise.reject(new Error(response.data.msg || '请求失败'));
        }
    ],
};