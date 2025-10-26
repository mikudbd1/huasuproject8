// 移除'use client'指令，允许在服务器端和客户端使用
// API服务层，用于与后端交互

const API_BASE_URL = '/api';

// 模拟API响应，用于开发和部署测试
const mockResponse = (data, delay = 300) => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ success: true, data });
    }, delay);
  });
};

// 通用请求方法
const request = async (endpoint, options = {}, mockData = null) => {
  try {
    // 只在客户端尝试发起真实请求
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...options,
          headers: {
            'Content-Type': 'application/json',
            ...options.headers,
          },
        });

        // 安全地解析响应
        let data;
        try {
          data = await response.json();
        } catch (jsonError) {
          console.warn('Failed to parse JSON response:', jsonError);
          if (mockData !== null) {
            console.warn('使用模拟数据作为后备');
            return mockResponse(mockData);
          }
          return { success: false, error: 'Invalid response format' };
        }

        if (response.ok && data) {
          return { success: true, data };
        }
        
        // 如果请求失败但提供了模拟数据，则使用模拟数据
        if (mockData !== null) {
          console.warn('API请求失败，使用模拟数据:', data.error);
          return mockResponse(mockData);
        }
        
        return { success: false, error: data.error || '请求失败' };
      } catch (networkError) {
        console.error('网络请求错误:', networkError);
        if (mockData !== null) {
          console.warn('网络请求失败，使用模拟数据');
          return mockResponse(mockData);
        }
        return { success: false, error: networkError.message || '网络请求失败' };
      }
    } else {
      // 在服务器端，直接使用模拟数据
      console.warn('在服务器端，使用模拟数据');
      return { success: true, data: mockData };
    }
  } catch (error) {
    console.error('请求处理错误:', error);
    return { success: false, error: '请求处理失败' };
  }
};

// 用户相关API
export const userApi = {
  // 获取用户列表
  getUsers: async () => {
    // 定义模拟数据
    const mockUsers = [
      { id: '1', username: 'admin', role: 'admin' },
      { id: '2', username: 'user1', role: 'user' },
      { id: '3', username: 'system', role: 'system' }
    ];
    
    // 使用新的request方法，提供模拟数据作为后备
    return request('/users', {}, mockUsers);
  },
  
  // 更新用户角色
  updateUserRole: (userId, role) => {
    // 为PUT请求也提供模拟响应
    const mockResponseData = { success: true, userId, role };
    return request('/users', {
      method: 'PUT',
      body: JSON.stringify({ userId, role }),
    }, mockResponseData);
  },
  
  // 更新用户积分
  updateUserPoints: (userId, points) => {
    const mockResponseData = { success: true, userId, points };
    return request(`/users/points/${userId}`, {
      method: 'PUT',
      body: JSON.stringify({ points }),
    }, mockResponseData);
  },
  
  // 获取用户信息
  getUser: async (userId) => {
    const mockUserData = { id: userId, username: userId === '1' ? 'admin' : 'guest', role: userId === '1' ? 'admin' : 'user' };
    return request(`/users/${userId}`, {}, mockUserData);
  },
};

// 帖子相关API
export const postApi = {
  // 与page.js中调用保持一致的list方法
  list: async (filters = {}) => {
    return await postApi.getPosts(filters);
  },
  // 获取帖子列表
  getPosts: async (filters = {}) => {
    // 定义更丰富的模拟帖子数据
    const mockPosts = [
      {
        id: '1',
        title: '欢迎来到花苏论坛',
        content: '这是一个示例帖子，用于展示论坛功能。无论是否配置了Supabase，这个帖子都会显示在这里。',
        category: 'general',
        author_name: 'admin',
        created_at: new Date().toISOString(),
        comment_count: 2,
        like_count: 5,
        tags: ['示例', '欢迎']
      },
      {
        id: '2',
        title: '论坛使用指南',
        content: '这里是一些关于如何使用论坛的基本指南。您可以发布新帖子、回复他人的帖子、与虚拟宠物互动等。',
        category: 'help',
        author_name: 'admin',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        comment_count: 1,
        like_count: 3,
        tags: ['指南', '帮助']
      },
      {
        id: '3',
        title: '关于动物交互功能',
        content: '你可以在论坛首页与可爱的虚拟宠物互动！尝试喂食、玩耍、梳毛等多种交互方式，提高宠物的好感度。',
        category: 'fun',
        author_name: 'system',
        created_at: new Date(Date.now() - 172800000).toISOString(),
        comment_count: 0,
        like_count: 0,
        tags: ['宠物', '交互']
      },
      {
        id: '4',
        title: '暗黑主题上线公告',
        content: '我们很高兴地宣布，论坛现在支持暗黑主题！您可以在右上角的按钮切换主题，保护您的眼睛。',
        category: 'announcement',
        author_name: 'admin',
        created_at: new Date(Date.now() - 259200000).toISOString(),
        comment_count: 3,
        like_count: 8,
        tags: ['公告', '更新']
      },
      {
        id: '5',
        title: '分享你的编程技巧',
        content: '欢迎大家在这里分享自己的编程心得和技巧，共同进步！',
        category: 'programming',
        author_name: 'user1',
        created_at: new Date(Date.now() - 345600000).toISOString(),
        comment_count: 0,
        like_count: 2,
        tags: ['编程', '分享']
      }
    ];
    
    // 根据过滤条件过滤模拟数据
    let filteredPosts = [...mockPosts];
    if (filters.category) {
      filteredPosts = filteredPosts.filter(post => post.category === filters.category);
    }
    
    const queryParams = new URLSearchParams(filters).toString();
    return request(`/posts${queryParams ? `?${queryParams}` : ''}`, {}, filteredPosts);
  },
  
  // 获取单个帖子
  getPost: async (postId) => {
    // 根据不同的postId提供不同的模拟数据
    const getMockPostById = (id) => {
      const postTemplates = {
        '1': {
          id: id,
          title: '欢迎来到花苏论坛',
          content: '这是一个示例帖子，用于展示论坛功能。这里可以看到帖子的详细内容，包括文本、格式等。',
          category: 'general',
          author_id: '1',
          author_name: 'admin',
          created_at: new Date().toISOString(),
          comment_count: 2,
          like_count: 5,
          tags: ['示例', '欢迎'],
          comments: [
            {
              id: '101',
              content: '太好了！欢迎大家！',
              author_name: 'user1',
              created_at: new Date(Date.now() - 3600000).toISOString()
            },
            {
              id: '102',
              content: '这个论坛看起来很不错',
              author_name: 'user2',
              created_at: new Date(Date.now() - 7200000).toISOString()
            }
          ]
        },
        '2': {
          id: id,
          title: '论坛使用指南',
          content: '这里是一些关于如何使用论坛的基本指南。\n\n1. 发布帖子：点击右上角的发布按钮\n2. 回复帖子：在帖子详情页底部输入回复内容\n3. 与宠物互动：在首页右侧与虚拟宠物玩耍',
          category: 'help',
          author_id: '1',
          author_name: 'admin',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          comment_count: 1,
          like_count: 3,
          tags: ['指南', '帮助'],
          comments: [
            {
              id: '201',
              content: '谢谢分享，很有用！',
              author_name: 'user1',
              created_at: new Date(Date.now() - 43200000).toISOString()
            }
          ]
        }
      };
      
      // 如果找不到特定ID的模板，返回默认模板
      return postTemplates[id] || {
        id: id,
        title: '示例帖子',
        content: '这是一个示例帖子，展示了论坛的基本功能。',
        category: 'general',
        author_id: '1',
        author_name: 'admin',
        created_at: new Date().toISOString(),
        comment_count: 0,
        like_count: 0,
        tags: ['示例'],
        comments: []
      };
    };
    
    const mockPostData = getMockPostById(postId);
    return request(`/posts/${postId}`, {}, mockPostData);
  },
  
  // 创建帖子
  createPost: async (postData) => {
    const mockResponseData = { success: true, postId: 'new-post-' + Date.now() };
    return request('/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
    }, mockResponseData);
  },
  
  // 更新帖子
  updatePost: (postId, postData) => request('/posts', {
    method: 'PUT',
    body: JSON.stringify({ postId, ...postData }),
  }),
  
  // 删除帖子
  deletePost: (postId) => request(`/posts?postId=${postId}`, {
    method: 'DELETE',
  }),
  
  // 点赞帖子
  likePost: async (postId) => {
    const mockResponseData = { success: true };
    return request(`/posts/${postId}/like`, {
      method: 'POST',
    }, mockResponseData);
  },
  
  // 解锁积分解锁帖子
  unlockPost: (postId, userId) => request(`/posts/${postId}/unlock`, {
    method: 'POST',
    body: JSON.stringify({ userId }),
  }),
};

// 评论相关API
export const commentApi = {
  // 获取帖子评论
  getComments: (postId) => request(`/posts/${postId}/comments`),
  
  // 创建评论
  createComment: async (commentData) => {
    const mockResponseData = { success: true, commentId: 'new-comment-' + Date.now() };
    return request('/comments', {
      method: 'POST',
      body: JSON.stringify(commentData),
    }, mockResponseData);
  },
  
  // 删除评论
  deleteComment: (commentId) => request(`/comments/${commentId}`, {
    method: 'DELETE',
  }),
};

// 认证相关API
export const authApi = {
  // 登录
  login: (credentials) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }),
  
  // 注册
  register: (userData) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  
  // 登出
  logout: () => request('/auth/logout', {
    method: 'POST',
  }),
  
  // 获取当前用户
  getCurrentUser: () => request('/auth/user'),
};