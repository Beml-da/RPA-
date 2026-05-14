import React, { useState } from 'react';
import { useNavigate } from '@umijs/max';
import { useModel } from '@umijs/max';
import { login } from '@/services/auth';
import './index.less';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 使用Umi Max的useModel获取refresh方法
  const { refresh } = useModel('@@initialState');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 清除旧的token，确保登录请求不包含过期的token
      localStorage.removeItem('token');
      localStorage.removeItem('tokenExpiry');
      localStorage.removeItem('username');
      localStorage.removeItem('isLoggedIn');

      // 清除 UmiJS 的初始状态缓存
      if (window.g_initialState) {
        window.g_initialState = undefined;
      }

      // 清除 sessionStorage 中的缓存
      sessionStorage.clear();

      console.log('开始登录请求:', { username, password });
      const response = await login({
        username,
        password,
      });
      console.log('登录响应:', response);
      console.log('响应类型:', typeof response);
      console.log('响应code:', response?.code);

      // 检查响应结构
      if (!response) {
        throw new Error('空响应');
      }

      // 检查 code 字段
      if (response.code === 100200) {
        console.log('登录成功:', { username, password, remember });

        // 存储新的token和过期时间（假设token有效期为2小时）
        const token = response.data?.token || '';
        console.log('获取到的token:', token);
        const expiryTime = Date.now() + 2 * 60 * 60 * 1000; // 2小时后过期

        localStorage.setItem('token', token);
        localStorage.setItem('tokenExpiry', expiryTime.toString());
        localStorage.setItem('username', username);
        localStorage.setItem('isLoggedIn', 'true');

        console.log('token存储成功:', localStorage.getItem('token'));

        // 使用refresh方法重新执行getInitialState，实现无刷新更新
        console.log('调用refresh方法重新获取初始状态');
        if (refresh) {
          await refresh();
          console.log('refresh执行完成，等待权限状态更新完成');

          // 添加延迟，确保权限状态完全更新
          await new Promise(resolve => setTimeout(resolve, 500));

          console.log('权限状态更新完成，跳转到首页');
          navigate('/home');
        } else {
          console.log('refresh方法不存在，使用传统跳转');
          navigate('/home');
        }
      } else {
        console.log('登录失败，响应code:', response.code);
        setError(response.msg || '登录失败');
      }
    } catch (err: any) {
      console.error('登录请求失败:', err);
      console.error('错误详情:', JSON.stringify(err, null, 2));

      // 检查error对象中是否包含成功的响应数据
      if (err.response && err.response.data && err.response.data.code === 100200) {
        console.log('登录成功，响应被错误地捕获到catch块');

        // 处理登录成功逻辑
        const response = err.response.data;

        // 存储新的token和过期时间（假设token有效期为2小时）
        const token = response.data?.token || '';
        console.log('获取到的token:', token);
        const expiryTime = Date.now() + 2 * 60 * 60 * 1000; // 2小时后过期

        localStorage.setItem('token', token);
        localStorage.setItem('tokenExpiry', expiryTime.toString());
        localStorage.setItem('username', username);
        localStorage.setItem('isLoggedIn', 'true');

        console.log('token存储成功:', localStorage.getItem('token'));

        // 使用refresh方法重新执行getInitialState，实现无刷新更新
        console.log('调用refresh方法重新获取初始状态');
        if (refresh) {
          await refresh();
          console.log('refresh执行完成，跳转到系统页面');
          navigate('/home');
        } else {
          console.log('refresh方法不存在，使用传统跳转');
          navigate('/home');
        }

        return;
      }

      setError('登录失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="system-title">RPA运营管理系统</h1>
        <p className="system-subtitle">重庆工程学院</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon">👤</span>
              <input
                type="text"
                id="username"
                name="username"
                placeholder="请输入用户名"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon">🔑</span>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="请输入密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          <div className="remember-me">
            <input
              type="checkbox"
              id="remember"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            <label htmlFor="remember">记住我</label>
          </div>

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? '登录中...' : '登录'}
          </button>

          <p className="default-account">默认账号: admin / admin123</p>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;