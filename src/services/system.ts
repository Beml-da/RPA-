// src/services/system.ts
import { request } from '@umijs/max';

// 获取token
const getToken = () => {
    const token = localStorage.getItem('token');
    const expiryTime = localStorage.getItem('tokenExpiry');

    // 检查token是否过期
    if (token && expiryTime) {
        const now = Date.now();
        if (now > parseInt(expiryTime)) {
            // Token已过期，清除存储
            localStorage.removeItem('token');
            localStorage.removeItem('tokenExpiry');
            localStorage.removeItem('username');
            localStorage.removeItem('isLoggedIn');
            return null;
        }
    }
    return token;
};

// 统一请求配置
const requestWithToken = (url: string, options: any = {}) => {
    const token = getToken();

    // 如果token不存在或已过期，跳转到登录页面
    if (!token) {
        window.location.href = '/login';
        return Promise.reject(new Error('Token expired or not found'));
    }

    console.log('=== Token Debug Info ===');
    console.log('Token from localStorage:', token);
    console.log('Token exists:', !!token);
    console.log('Request URL:', url);
    console.log('Request Method:', options.method || 'GET');

    // 先创建基础headers
    const baseHeaders = {
        Authorization: token ? `Bearer ${token}` : '',
    };
    // 然后合并选项中的headers
    const headers = {
        ...baseHeaders,
        ...options.headers,
    };

    console.log('Final Request Headers:', headers);
    console.log('Authorization Header:', headers.Authorization);
    console.log('=== End Token Debug ===');

    return request(url, {
        headers,
        ...options,
    });
};

// 用户管理接口
export const userService = {
    // 获取用户列表
    getUsers: async (params: {
        keyword?: string;
        page: number;
        pageSize: number;
    }) => {
        return requestWithToken('/api/system/users', {
            method: 'GET',
            params,
        });
    },
    // 新增：获取用户详情（对应你的Java接口）
    getUserDetail: async (id: string) => {
        console.log('调用用户详情接口，用户ID:', id);
        return requestWithToken(`/api/system/users/${id}`, {
            method: 'GET',
        });
    },

    // 新增用户
    addUser: async (data: any) => {
        console.log('Add User Data:', data);
        // 构建符合后端要求的参数格式
        const addData = {
            username: data.username || '',
            realName: data.realName || '',
            email: data.email || '',
            phone: data.phone || '',
            roleIds: data.roleIds || [],
            status: data.status || 1,
            password: data.password || ''
        };
        console.log('Formatted Add Data:', addData);
        return requestWithToken('/api/system/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            data: addData,
        });
    },

    // 更新用户
    updateUser: async (id: string, data: any) => {
        console.log('Update User Data:', data);
        console.log('Update User ID:', id);
        // 构建符合后端要求的参数格式
        const updateData: any = {
            realName: data.realName || '',
            avatar: data.avatar || '',
            email: data.email || '',
            phone: data.phone || '',
            roleIds: data.roleIds || [],
            status: data.status !== undefined ? data.status : 1
        };

        // 只有当密码字段存在且不为空时才添加到更新数据中
        if (data.password) {
            updateData.password = data.password;
        }

        console.log('Formatted Update Data:', updateData);
        return requestWithToken(`/api/system/users/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            data: updateData,
        });
    },

    // 删除用户
    deleteUser: async (id: string) => {
        console.log('Delete User ID:', id);
        return requestWithToken(`/api/system/users/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
        });
    },

    // 重置密码
    resetPassword: async (id: string, data: { password: string }) => {
        return requestWithToken(`/api/system/users/${id}/resetPassword`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            data,
        });
    },

    // 切换用户状态
    toggleStatus: async (id: string, data: { status: number }) => {
        return requestWithToken(`/api/system/users/${id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            data,
        });
    },
};

// 认证接口
export const authService = {
    // 获取当前用户信息
    getCurrentUser: async () => {
        return requestWithToken('/api/auth/me', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
        });
    },

    // 更新用户信息
    updateProfile: async (data: any) => {
        return requestWithToken('/api/auth/me', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            data,
        });
    },

    // 修改密码
    changePassword: async (data: { oldPassword: string; newPassword: string }) => {
        return requestWithToken('/api/auth/password', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            data,
        });
    },
};

// 角色管理接口
export const roleService = {
    // 获取角色列表
    getRoles: async (params: {
        roleName?: string;
        roleCode?: string;
        page?: number;
        pageSize?: number;
    }) => {
        console.log('调用角色列表接口，参数:', params);
        const response = await requestWithToken('/api/system/roles', {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            params,
        });
        console.log('角色列表接口返回:', response);
        return response;
    },

    // 新增角色
    addRole: async (data: any) => {
        console.log('Add Role Data:', data);
        // 构建符合后端要求的参数格式
        const roleData = {
            roleName: data.roleName || '',
            roleCode: data.roleCode || '',
            description: data.description || '',
            status: data.status || 1
        };
        console.log('Formatted Role Data:', roleData);
        return requestWithToken('/api/system/roles', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            data: roleData,
        });
    },

    // 更新角色
    updateRole: async (id: string, data: any) => {
        console.log('Update Role Data:', data);
        console.log('Update Role ID:', id);
        return requestWithToken(`/api/system/roles/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            data: data,
        });
    },

    // 删除角色
    deleteRole: async (id: string) => {
        console.log('Delete Role ID:', id);
        return requestWithToken(`/api/system/roles/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
        });
    },

    // 获取角色权限（使用resources接口）
    getRolePermissions: async (id: string) => {
        console.log('=== Get Role Permissions Debug ===');
        console.log('Role ID:', id);

        return requestWithToken(`/api/system/roles/${id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
        });
    },

    // 获取角色资源
    getRoleResources: async (roleId: string) => {
        console.log('Get Role Resources ID:', roleId);
        return requestWithToken(`/api/system/roles/${roleId}/resources`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
        });
    },

    // 分配角色权限（使用resources接口）
    assignPermissions: async (roleId: string, data: { resourceIds: number[] | string[] }) => {
        console.log('=== Assign Permissions Debug ===');
        console.log('Role ID:', roleId);
        console.log('Raw Data:', data);

        // 确保resourceIds是数字数组
        const resourceIds = Array.isArray(data.resourceIds) ? data.resourceIds.map(id => typeof id === 'string' ? parseInt(id) : id) : [];

        // 构建符合后端要求的参数格式，包含roleId和resourceIds
        const requestData = {
            roleId: parseInt(roleId),
            resourceIds: resourceIds
        };

        console.log('Final Resource IDs:', resourceIds);
        console.log('Final Request Data:', requestData);
        console.log('Request URL:', `/api/system/roles/${roleId}/resources`);

        return requestWithToken(`/api/system/roles/${roleId}/resources`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            data: requestData,  // 使用data字段
        });
    },

    // 分配角色资源
    assignResources: async (roleId: string, data: { resourceIds: number[] | string[] }) => {
        console.log('Assign Resources Data:', data);
        console.log('Role ID:', roleId);
        // 确保resourceIds是数字数组
        const resourceIds = Array.isArray(data.resourceIds) ? data.resourceIds.map(id => typeof id === 'string' ? parseInt(id) : id) : [];
        // 构建符合后端要求的参数格式，包含roleId和resourceIds
        return requestWithToken(`/api/system/roles/${roleId}/resources`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            data: {
                "roleId": parseInt(roleId),
                "resourceIds": resourceIds
            },
        });
    },
};

// 权限管理接口
export const permissionService = {
    // 获取权限树
    getPermissionTree: async () => {
        return requestWithToken('/api/system/resources/tree', {
            method: 'GET',
        });
    },
    // 获取资源树
    getResourceTree: async () => {
        return requestWithToken('/api/system/resources/tree', {
            method: 'GET',
        });
    },
};

// 资源管理接口
export const resourceService = {
    // 获取资源列表
    getResources: async (params: {
        keyword?: string;
        resourceType?: string;
        page?: number;
        pageSize?: number;
    }) => {
        return requestWithToken('/api/system/resources', {
            method: 'GET',
            params,
        });
    },

    // 新增资源
    addResource: async (data: any) => {
        console.log('Add Resource Data:', data);
        const response = await requestWithToken('/api/system/resources', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
            data: {
                parentId: data.parentId || 0,
                resourceName: data.resourceName || '',
                resourceCode: data.resourceCode || '',
                resourceType: data.resourceType || 1,
                path: data.path || '',
                icon: data.icon || '',
                sortOrder: data.sortOrder || 0,
                status: data.status || 1
            },
        });

        // 自动为系统管理员分配新资源
        console.log('资源创建接口返回:', response);
        console.log('响应code:', response.code);
        console.log('响应data:', response.data);

        // 检查响应格式
        if (response.code === 100200) {
            console.log('资源创建成功，开始为系统管理员分配新资源');
            // 系统管理员角色ID（根据接口返回为1）
            const adminRoleId = '1';
            console.log('系统管理员角色ID:', adminRoleId);

            try {
                // 重新获取资源列表，找到最新创建的资源
                console.log('开始重新获取资源列表');
                const resourcesResponse = await requestWithToken('/api/system/resources', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
                    },
                });
                console.log('资源列表接口返回:', resourcesResponse);

                // 从响应中获取资源列表
                const resources = resourcesResponse.data || [];
                console.log('当前资源列表:', resources);

                // 找到最新创建的资源（假设按ID降序排列，第一个就是最新的）
                if (resources.length > 0) {
                    // 按ID降序排序
                    const sortedResources = [...resources].sort((a, b) => Number(b.id) - Number(a.id));
                    const newestResource = sortedResources[0];
                    console.log('最新创建的资源:', newestResource);

                    const newResourceId = newestResource.id;
                    console.log('新资源ID:', newResourceId);

                    // 动态获取系统管理员的当前资源权限
                    console.log('开始调用获取角色权限接口');
                    const roleResponse = await requestWithToken(`/api/system/roles/${adminRoleId}`, {
                        method: 'GET',
                        headers: {
                            'Content-Type': 'application/json',
                            Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
                        },
                    });
                    console.log('角色权限接口返回:', roleResponse);

                    // 从响应中获取当前资源ID列表
                    const currentResourceIds = roleResponse.data?.resourceIds || [];
                    console.log('当前系统管理员资源权限:', currentResourceIds);

                    // 处理新资源ID
                    const newResourceIdNum = Number(newResourceId);
                    console.log('新资源ID转换为数字:', newResourceIdNum);

                    // 检查新资源ID是否已经存在
                    const exists = currentResourceIds.some(id => Number(id) === newResourceIdNum);
                    console.log('新资源是否存在:', exists);

                    if (!exists) {
                        // 添加新资源ID到权限列表
                        const updatedResourceIds = [...currentResourceIds, newResourceIdNum];
                        console.log('更新后的资源权限:', updatedResourceIds);

                        // 构建请求数据
                        const requestData = {
                            roleId: 1,
                            resourceIds: updatedResourceIds
                        };
                        console.log('分配权限请求数据:', requestData);

                        // 直接调用分配权限接口
                        console.log('开始调用分配权限接口');
                        const assignResponse = await requestWithToken(`/api/system/roles/${adminRoleId}/resources`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
                            },
                            data: requestData,
                        });
                        console.log('分配权限接口返回:', assignResponse);
                        console.log('自动为系统管理员分配新资源成功:', newResourceId);
                    } else {
                        console.log('新资源已存在于系统管理员权限中:', newResourceId);
                    }
                } else {
                    console.log('资源列表为空，无法获取新资源ID');
                }
            } catch (error) {
                console.error('自动分配资源失败:', error);
                // 分配失败不影响资源创建
            }
        } else {
            console.log('资源创建失败或响应格式不正确');
        }

        return response;
    },

    // 更新资源
    updateResource: async (id: string, data: any) => {
        return requestWithToken(`/api/system/resources/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            data: {
                parentId: data.parentId || 0,
                resourceName: data.resourceName || '',
                resourceCode: data.resourceCode || '',
                resourceType: data.resourceType || 1,
                path: data.path || '',
                icon: data.icon || '',
                sortOrder: data.sortOrder || 0,
                status: data.status || 1
            },
        });
    },

    // 删除资源
    deleteResource: async (id: string) => {
        return requestWithToken(`/api/system/resources/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                Authorization: getToken() ? `Bearer ${getToken()}` : '', // 确保携带token
            },
        });
    },

    // 获取单个资源
    getResource: async (id: string) => {
        return requestWithToken(`/api/system/resources/${id}`, {
            method: 'GET',
        });
    },

    // 切换资源状态
    toggleResourceStatus: async (id: string, data: { status: number }) => {
        return requestWithToken(`/api/system/resources/${id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            data: data,
        });
    },
};

// ==================== 机器人管理接口 ====================
export const robotService = {
    // 获取机器人列表
    getRobotList: async (params: {
        robotCode?: string;
        robotName?: string;
        status?: string;
        page: number;
        pageSize: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("token=====>", token);

        return request('/api/robot/list', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 新增机器人
    addRobot: async (data: {
        robotCode?: string;
        robotName?: string;
        robotType?: string;
        status?: number;
        remark?: string;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Add Robot Data:", data);
        console.log("token=====>", token);
        return request('/api/robot', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },

    // 删除机器人
    deleteRobot: async (id: string) => {
        const token = localStorage.getItem('token');
        console.log("Delete Robot ID:", id);
        console.log("token=====>", token);

        return request(`/api/robot/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': 'Bearer ' + token,
            },
        });
    },
    // 更新机器人
    updateRobot: async (id: string, data: {
        robotName?: string;
        robotType?: string;
        status?: number;
        remark?: string;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Update Robot Data:", data);
        console.log("Robot ID:", id);
        console.log("token=====>", token);
        return request(`/api/robot/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },
};

// ==================== 任务管理接口 ====================
export const taskService = {
    // 获取任务列表
    getTaskList: async (params: {
        taskCode?: string;
        taskName?: string;
        status?: string;
        startTime?: string;
        endTime?: string;
        page: number;
        pageSize: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("token=====>", token);
        console.log("Task List Params:", params);

        return request('/api/task/list', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 新增任务
    addTask: async (data: {
        taskCode?: string;
        taskName?: string;
        processId?: number;
        robotId?: number;
        order?: number;
        taxNo?: string;
        enterpriseName?: string;
        remark?: string;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Add Task Data:", data);
        console.log("token=====>", token);

        return request('/api/task', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },

    // 更新任务
    updateTask: async (id: string, data: {
        taskName?: string;
        processId?: number;
        robotId?: number;
        taxNo?: string;
        enterpriseName?: string;
        priority?: number;
        remark?: string;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Update Task Data:", data);
        console.log("Task ID:", id);
        console.log("token=====>", token);

        return request(`/api/task/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },
    // 执行任务
    startTask: async (id: string) => {
        const token = localStorage.getItem('token');
        console.log("Start Task ID:", id);
        console.log("token=====>", token);
        return request(`/api/task/${id}/start`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
        });
    },
    // 删除任务
    deleteTask: async (id: string) => {
        const token = localStorage.getItem('token');
        console.log("Delete Task ID:", id);
        console.log("token=====>", token);
        return request(`/api/task/${id}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
        });
    },
    // 获取任务详情
    getTaskDetail: async (id: string) => {
        const token = localStorage.getItem('token');
        console.log("Get Task Detail ID:", id);
        console.log("token=====>", token);
        return request(`/api/task/${id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
        });
    },

};

// ==================== 流程管理接口 ====================
export const processService = {
    // 获取流程列表
    getProcessList: async (params: {
        processCode?: string;
        processName?: string;
        status?: string;
        page: number;
        pageSize: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("token=====>", token);
        console.log("Process List Params:", params);

        return request('/api/process/definitions', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 新增流程
    addProcess: async (data: {
        processCode?: string;
        processName?: string;
        description?: string;
        status?: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Add Process Data:", data);
        console.log("token=====>", token);

        return request('/api/process/definitions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },

    // 更新流程定义
    updateProcess: async (id: string | number, data: {
        processName?: string;
        description?: string;
        status?: number;
    }) => {
        const token = localStorage.getItem('token');
        const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
        console.log("Update Process Data:", data);
        console.log("Process ID:", id);
        console.log("Numeric Process ID:", numericId);
        console.log("token=====>", token);

        return request(`/api/process/definitions/${numericId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },

    // 保存流程设计
    saveDesign: async (id: string | number, data: {
        steps: Array<{
            name: string;
            type: string;
            code: string;
        }>
    }) => {
        const token = localStorage.getItem('token');
        const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
        console.log("Save Design Data:", data);
        console.log("Process ID:", id);
        console.log("Numeric Process ID:", numericId);
        console.log("token=====>", token);

        return request(`/api/process/definitions/${numericId}/design`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },

    // 获取流程详情
    getProcessDetail: async (id: string | number) => {
        const token = localStorage.getItem('token');
        const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
        console.log("Get Process Detail ID:", id);
        console.log("Numeric Process ID:", numericId);
        console.log("token=====>", token);

        return request(`/api/process/definitions/${numericId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 删除流程
    deleteProcess: async (id: string | number) => {
        const token = localStorage.getItem('token');
        const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
        console.log("Delete Process ID:", id);
        console.log("token=====>", token);

        return request(`/api/process/definitions/${numericId}`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
        });
    },
};

// ==================== 数据采集接口 ====================
export const dataService = {
    // 获取数据采集列表
    getDataCollectionList: async (params: {
        taskId?: string;
        key?: string;
        status?: string;
        startFrom?: string;
        startTo?: string;
        page: number;
        pageSize: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Data Collection List Params:", params);
        console.log("token=====>", token);
        return request('/api/data/collection', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 获取数据采集详情
    getDataCollectionDetail: async (id: string | number) => {
        const token = localStorage.getItem('token');
        const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
        console.log("Get Data Collection Detail ID:", id);
        console.log("token=====>", token);

        return request(`/api/data/collection/${numericId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 删除数据采集
    deleteDataCollection: async (id: string) => {
        const token = localStorage.getItem('token');
        console.log("Delete Data Collection ID:", id);
        console.log("token=====>", token);
        return request(`/api/data/collection/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 获取数据解析列表
    getDataParsingList: async (params: {
        taskId?: string;
        status?: string;
        startFrom?: string;
        startTo?: string;
        page: number;
        pageSize: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Data Parsing List Params:", params);
        console.log("token=====>", token);
        return request('/api/data/parsing', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 获取数据解析详情
    getDataParsingDetail: async (id: string | number) => {
        const token = localStorage.getItem('token');
        const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
        console.log("Get Data Parsing Detail ID:", id);
        console.log("token=====>", token);

        return request(`/api/data/parsing/${numericId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 删除数据解析
    deleteDataParsing: async (id: string) => {
        const token = localStorage.getItem('token');
        console.log("Delete Data Parsing ID:", id);
        console.log("token=====>", token);
        return request(`/api/data/parsing/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 获取数据加工列表
    getDataProcessingList: async (params: {
        taskId?: string;
        status?: string;
        startFrom?: string;
        startTo?: string;
        page: number;
        pageSize: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Data Processing List Params:", params);
        console.log("token=====>", token);
        return request('/api/data/processing', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 获取数据加工详情
    getDataProcessingDetail: async (id: string | number) => {
        const token = localStorage.getItem('token');
        const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
        console.log("Get Data Processing Detail ID:", id);
        console.log("token=====>", token);

        return request(`/api/data/processing/${numericId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 删除数据加工
    deleteDataProcessing: async (id: string) => {
        const token = localStorage.getItem('token');
        console.log("Delete Data Processing ID:", id);
        console.log("token=====>", token);
        return request(`/api/data/processing/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 获取数据查询列表
    getDataQueryList: async (params: {
        key?: string;
        taskId?: string;
        taxAreaId?: string;
        status?: string;
        startFrom?: string;
        startTo?: string;
        page: number;
        pageSize: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Data Query List Params:", params);
        console.log("token=====>", token);
        return request('/api/data/query', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 获取数据查询详情
    getDataQueryDetail: async (id: string | number) => {
        const token = localStorage.getItem('token');
        const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
        console.log("Get Data Query Detail ID:", id);
        console.log("token=====>", token);

        return request(`/api/data/query/${numericId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 删除数据查询
    deleteDataQuery: async (id: string) => {
        const token = localStorage.getItem('token');
        console.log("Delete Data Query ID:", id);
        console.log("token=====>", token);
        return request(`/api/data/query/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    }
};
// ==================== 仪表盘接口 ====================
export const dashboardService = {
    // 获取概览统计
    getOverview: async () => {
        const token = localStorage.getItem('token');
        console.log("Dashboard Overview token=====>", token);
        return request('/api/dashboard/overview', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },
    // 获取最近任务列表
    getRecentTasks: async () => {
        const token = localStorage.getItem('token');
        console.log("Dashboard Recent Tasks token=====>", token);
        return request('/api/dashboard/recent-tasks', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },
};

// ==================== 执行记录接口 ====================
export const executionService = {
    // 获取执行记录列表
    getExecutionList: async (params: {
        executionCode?: string;
        status?: string;
        startFrom?: string;
        startTo?: string;
        page: number;
        pageSize: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Execution List Params:", params);
        console.log("token=====>", token);
        return request('/api/execution/list', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },
    // 获取执行记录详情
    getExecutionDetail: async (id: string) => {
        const token = localStorage.getItem('token');
        console.log("Get Execution Detail ID:", id);
        console.log("token=====>", token);
        return request(`/api/execution/${id}`, {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    }
};

// ==================== 指标管理接口 ====================
export const indicatorService = {
    // 获取指标列表
    getIndicatorList: async (params: {
        indicatorName?: string;
        indicatorCode?: string;
        page?: number;
        pageSize?: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Indicator List Params:", params);
        console.log("token=====>", token);
        return request('/api/indicator/list', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 新增指标
    addIndicator: async (data: {
        indicatorName: string;
        indicatorCode: string;
        indicatorLogic: string;
        taskId: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Add Indicator Data:", data);
        console.log("token=====>", token);
        return request('/api/indicator', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },

    // 更新指标
    updateIndicator: async (id: number, data: {
        indicatorName?: string;
        indicatorCode?: string;
        indicatorLogic?: string;
        taskId?: number;
        status?: number;
    }) => {
        const token = localStorage.getItem('token');
        console.log("Update Indicator Data:", data);
        console.log("Indicator ID:", id);
        console.log("token=====>", token);
        return request(`/api/indicator/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },

    // 删除指标
    deleteIndicator: async (id: number) => {
        const token = localStorage.getItem('token');
        console.log("Delete Indicator ID:", id);
        console.log("token=====>", token);
        return request(`/api/indicator/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 获取指标详情
    getIndicatorDetail: async (id: number) => {
        const token = localStorage.getItem('token');
        console.log("Get Indicator Detail ID:", id);
        console.log("token=====>", token);
        return request(`/api/indicator/${id}`, {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 切换指标状态
    toggleIndicatorStatus: async (id: number, status: number) => {
        const token = localStorage.getItem('token');
        console.log("Toggle Indicator Status - ID:", id, "Status:", status);
        console.log("token=====>", token);
        return request(`/api/indicator/${id}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: { status },
        });
    },
};

// ==================== 审核规则管理接口 ====================
export const quotaRuleService = {
    // 获取审核规则列表
    getQuotaRuleList: async (params: {
        quotaName?: string;
        page?: number;
        pageSize?: number;
    }) => {
        const token = localStorage.getItem('token');
        return request('/api/quota-rule/list', {
            method: 'GET',
            params: params,
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 新增审核规则
    addQuotaRule: async (data: {
        quotaName: string;
        indicatorCodes: string[];
        conditions?: string;
        quotaCalculation: string;
        resultVarName: string;
        calculatedResult?: string;
        outputTemplate: string;
    }) => {
        const token = localStorage.getItem('token');
        return request('/api/quota-rule', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },

    // 更新审核规则
    updateQuotaRule: async (id: number, data: {
        quotaName?: string;
        indicatorCodes?: string[];
        conditions?: string;
        quotaCalculation?: string;
        resultVarName?: string;
        calculatedResult?: string;
        outputTemplate?: string;
    }) => {
        const token = localStorage.getItem('token');
        return request(`/api/quota-rule/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token,
            },
            data: data,
        });
    },

    // 删除审核规则
    deleteQuotaRule: async (id: number) => {
        const token = localStorage.getItem('token');
        return request(`/api/quota-rule/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 获取审核规则详情
    getQuotaRuleDetail: async (id: number) => {
        const token = localStorage.getItem('token');
        return request(`/api/quota-rule/${id}`, {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },

    // 执行额度计算（taskId 由前端选择后传入，作为 URL 参数）
    executeQuotaRule: async (id: number, taskId: number) => {
        const token = localStorage.getItem('token');
        return request(`/api/quota-rule/${id}/execute?taskId=${taskId}`, {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer ' + token,
            },
        });
    },
};