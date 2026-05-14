/**
 * 权限管理配置
 * 用于定义项目中的权限规则，统一管理权限检查逻辑
 */
export default (initialState: any) => {
  // 基础权限检查：是否可以访问管理功能
  const canSeeAdmin = !!(
    initialState && initialState.name !== 'dontHaveAccess'
  );

  // 检查用户是否有权限访问指定资源
  const canAccessResource = (resourceId: number | string): boolean => {
    // 检查初始状态和资源ID列表是否存在
    if (!initialState || !initialState.resourceIds) {
      console.warn('权限检查失败: initialState 或 resourceIds 为空');
      return false;
    }
    // 检查用户是否拥有该资源的权限
    return initialState.resourceIds.includes(Number(resourceId));
  };

  // 检查用户是否有权限访问指定路由
  const canAccessRoute = (route: any): boolean => {
    console.log('=== 权限检查开始 ===');
    console.log('用户账号:', initialState?.username);
    console.log('用户角色ID:', initialState?.roleId);
    console.log('route:', route);

    // 获取路由路径
    const path = route?.path;
    if (!path) {
      console.warn('权限检查失败: route.path 为空');
      return false;
    }

    // 特殊处理登录页，始终允许访问
    if (path === '/login') {
      console.log('允许访问登录页');
      return true;
    }

    // 检查初始状态是否存在
    if (!initialState) {
      console.warn('权限检查失败: initialState 为空，可能未登录');
      return false;
    }

    // admin账号拥有所有权限
    if (initialState.username === 'admin') {
      console.log('admin账号，允许访问所有页面:', path);
      return true;
    }

    // 如果用户已登录但权限数据为空
    if (initialState.name && initialState.name !== 'dontHaveAccess') {
      if (!initialState.resources || !initialState.resourceIds) {
        console.warn('权限数据为空，但用户已登录');
        // 不进行任何硬编码，直接返回false
        return false;
      }
    }

    // 检查资源数据是否为空
    if (!initialState.resources || initialState.resources.length === 0) {
      console.warn('资源列表为空');
      return false;
    }

    // 检查权限列表是否为空
    if (!initialState.resourceIds || initialState.resourceIds.length === 0) {
      console.warn('权限列表为空');
      return false;
    }

    // 查找路由对应的资源（精确匹配或前缀匹配）
    let resource = initialState.resources.find((r: any) => r.path === path);

    // 如果没有精确匹配，尝试前缀匹配（处理嵌套路由）
    if (!resource) {
      resource = initialState.resources.find((r: any) =>
        path.startsWith(r.path) && r.path !== '/'
      );
    }

    if (!resource) {
      console.warn(`权限检查失败: 未找到路径 ${path} 对应的资源`);
      console.log('可用资源路径:', initialState.resources.map((r: any) => r.path));
      return false;
    }

    // 检查用户是否有该资源的权限
    const hasPermission = initialState.resourceIds.includes(Number(resource.id));
    console.log(`权限检查结果: 路径 ${path} -> 资源 ${resource.resourceName} -> ${hasPermission ? '允许' : '拒绝'}`);

    return hasPermission;
  };

  // 返回权限检查函数
  return {
    canSeeAdmin,
    canAccessResource,
    canAccessRoute,
  };
};