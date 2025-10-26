# Vercel部署指南

## 修复的错误

在部署到Vercel时遇到的主要问题是Next.js的组件模型错误：

```
Error: You're importing a component that needs useState. It only works in a Client Component but none of its parents are marked with "use client"
```

**原因**：Next.js 13+ 使用App Router时，默认情况下所有组件都是服务器组件（Server Components），而服务器组件不能使用React的useState、useEffect等hooks。

**解决方法**：在使用hooks的组件顶部添加`'use client';`指令，将其标记为客户端组件（Client Components）。

## 正确的部署步骤

### 1. 准备数据库（Supabase）

1. 访问 [Supabase官网](https://supabase.com) 注册账户
2. 创建新项目
3. 在SQL编辑器中运行以下SQL创建数据库表：

```sql
-- 创建用户表
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  points INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建帖子表
CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  author_id TEXT REFERENCES users(id),
  author_name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  section VARCHAR(50) NOT NULL,
  tags TEXT[],
  images TEXT[],
  is_points_locked BOOLEAN DEFAULT false,
  points_required INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建评论表
CREATE TABLE comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  author_id TEXT REFERENCES users(id),
  author_name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建点赞表
CREATE TABLE likes (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(post_id, user_id)
);

-- 创建解锁帖子表
CREATE TABLE unlocked_posts (
  id SERIAL PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, post_id)
);
```

### 2. 获取Supabase API密钥

1. 进入项目设置 > API
2. 复制以下两个值：
   - Project URL
   - Anon Public Key
   - Service Role Key（用于服务器端操作）

### 3. 设置环境变量

1. 复制 `.env.example` 为 `.env.local`
2. 填入Supabase的配置信息

### 4. 部署到Vercel

1. 访问 [Vercel官网](https://vercel.com) 注册账户
2. 点击 "New Project"
3. 选择GitHub仓库
4. 进入 "Environment Variables" 设置
5. 添加与 `.env.local` 相同的环境变量
6. 点击 "Deploy"

## 重要说明

1. **客户端组件与服务器组件**：
   - 所有使用React hooks的组件都需要添加 `'use client';`
   - API路由文件（在`/app/api/`下）不需要这个指令

2. **权限控制**：
   - 确保Supabase的Row Level Security (RLS)策略设置正确
   - 生产环境应该限制API访问权限

3. **数据迁移**：
   - 如果需要从原论坛导入数据，可以创建简单的导入脚本
   - 原论坛的localStorage数据可以通过浏览器控制台导出

4. **错误排查**：
   - Vercel部署失败时，检查日志中的具体错误信息
   - 常见问题：环境变量未设置、代码语法错误、依赖版本不兼容