'use client';
import { useState, useEffect, useCallback } from 'react';
import { getCurrentUser, onAuthStateChange, signIn as supabaseSignIn, signUp as supabaseSignUp, signOut as supabaseSignOut } from '../utils/supabaseClient';

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 初始化认证状态
  useEffect(() => {
    // 确保只在客户端环境执行
    if (typeof window === 'undefined') {
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        setUser(currentUser);
      } catch (err) {
        console.warn('Failed to get current user:', err);
        setError(err?.message || '获取用户信息失败');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();

    // 监听认证状态变化
    try {
      const { data: subscription } = onAuthStateChange((event, session) => {
        setUser(session?.user || null);
      });

      return () => {
        // 清理订阅
        if (subscription?.unsubscribe) {
          subscription.unsubscribe();
        }
      };
    } catch (err) {
      console.warn('Failed to set up auth state change listener:', err);
    }
  }, []);

  // 登录
  const signIn = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    
    try {
      // 只在客户端执行登录
      if (typeof window === 'undefined') {
        return { success: false, error: '不能在服务器端执行登录' };
      }
      
      const { data, error } = await supabaseSignIn(email, password);
      
      if (error) {
        setError(error.message || '登录失败');
        return { success: false, error: error.message };
      }
      
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (err) {
      const errorMessage = err?.message || '登录过程中发生错误';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);
  
  // 注册
  const signUp = useCallback(async (email, password, username) => {
    setLoading(true);
    setError(null);
    
    try {
      // 只在客户端执行注册
      if (typeof window === 'undefined') {
        return { success: false, error: '不能在服务器端执行注册' };
      }
      
      const { data, error } = await supabaseSignUp(email, password, username);
      
      if (error) {
        setError(error.message || '注册失败');
        return { success: false, error: error.message };
      }
      
      return { success: true, user: data.user };
    } catch (err) {
      const errorMessage = err?.message || '注册过程中发生错误';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);
  
  // 登出
  const signOut = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // 如果在服务器端，直接返回成功
      if (typeof window === 'undefined') {
        setUser(null);
        return { success: true };
      }
      
      const { error } = await supabaseSignOut();
      
      if (error) {
        setError(error.message || '登出失败');
        return { success: false, error: error.message };
      }
      
      setUser(null);
      return { success: true };
    } catch (err) {
      const errorMessage = err?.message || '登出过程中发生错误';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  // 检查用户权限
  const hasPermission = useCallback((requiredRole) => {
    if (!user) return false;
    
    // 角色优先级: admin > moderator > user
    const roleHierarchy = {
      admin: 3,
      moderator: 2,
      user: 1,
    };
    
    const userRoleLevel = roleHierarchy[user.user_metadata?.role || 'user'] || 1;
    const requiredRoleLevel = roleHierarchy[requiredRole] || 1;
    
    return userRoleLevel >= requiredRoleLevel;
  }, [user]);

  return {
    user,
    loading,
    error,
    signIn,
    signUp,
    signOut,
    hasPermission,
  };
};