'use client';
import { createClient } from '@supabase/supabase-js';

// 配置Supabase客户端
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 验证环境变量是否配置正确
if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder') || supabaseKey.includes('placeholder')) {
  throw new Error('Supabase环境变量未正确配置，请检查.env和.env.local文件');
}

// 创建Supabase客户端实例
const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'implicit',
  },
  global: {
    fetch: (url, options = {}) => {
      return fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          'Content-Type': 'application/json',
        },
      });
    },
  },
});

// 连接状态验证
const validateConnection = async () => {
  try {
    await supabase.from('users').select('count').limit(1).single();
    console.log('Supabase连接验证成功');
  } catch (error) {
    console.warn('Supabase连接验证失败:', error?.message);
  }
};

// 客户端环境下验证连接
if (typeof window !== 'undefined') {
  validateConnection();
}

export { supabase };

// 认证辅助函数
export const signIn = async (email, password) => {
  try {
    // 验证参数
    if (!email || !password) {
      throw new Error('邮箱和密码不能为空');
    }
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    return { data, error };
  } catch (err) {
    console.error('登录错误:', err);
    return { data: null, error: { message: err?.message || '登录失败' } };
  }
};

export const signUp = async (email, password, username) => {
  try {
    // 验证参数
    if (!email || !password || !username) {
      throw new Error('邮箱、密码和用户名不能为空');
    }
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { 
          username, 
          full_name: username // 保持与数据库结构兼容
        },
        emailConfirm: true // 要求邮箱确认
      },
    });
    
    return { data, error };
  } catch (err) {
    console.error('注册错误:', err);
    return { data: null, error: { message: err?.message || '注册失败' } };
  }
};

export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut();
    return { error };
  } catch (err) {
    console.error('登出错误:', err);
    return { error: { message: err?.message || '登出失败' } };
  }
};

export const getCurrentUser = async () => {
  try {
    // 只在客户端执行
    if (typeof window === 'undefined') {
      return null;
    }
    
    const { data } = await supabase.auth.getUser();
    
    // 处理可能的未登录情况
    if (!data?.user) {
      return null;
    }
    
    // 转换用户数据格式，确保包含username
    const user = data.user;
    if (user.user_metadata?.username) {
      user.username = user.user_metadata.username;
    }
    
    return user;
  } catch (err) {
    console.error('获取当前用户失败:', err);
    return null;
  }
};

export const onAuthStateChange = (callback) => {
  try {
    return supabase.auth.onAuthStateChange(callback);
  } catch (err) {
    console.error('设置认证状态监听器失败:', err);
    throw err; // 抛出错误以便更好地处理异常
  }
};