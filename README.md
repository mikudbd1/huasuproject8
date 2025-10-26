# 花苏论坛 - 联网版

这是一个基于Next.js和Supabase开发的联网论坛应用，支持用户注册、登录、发帖、搜索等功能。

## 功能特点

- **用户系统**：支持邮箱注册、登录，用户信息云端存储
- **帖子管理**：发布、浏览帖子，支持分类筛选和搜索
- **积分系统**：支持设置积分解锁内容
- **标签系统**：帖子可以添加多个标签
- **响应式设计**：适配不同设备屏幕

## 技术栈选择

- **前端框架**: Next.js (React)
- **后端API**: Vercel Functions (Serverless)
- **数据库**: Supabase (SQL数据库，适合Vercel部署)
- **身份认证**: Supabase Auth
- **部署平台**: Vercel

## 项目结构

```
/forum-app
  /public            # 静态资源
  /src
    /app             # Next.js App Router
      /page.js       # 首页
      /login         # 登录页
      /register      # 注册页
      /profile       # 个人主页
      /api           # API路由
        /users.js    # 用户相关API
        /posts.js    # 帖子相关API
        /auth.js     # 认证相关API
    /components      # 可复用组件
    /utils           # 工具函数
    /hooks           # 自定义hooks
  .env.local         # 环境变量
  next.config.js     # Next.js配置
  package.json       # 项目依赖
  vercel.json        # Vercel配置
```

## 数据模型设计

### Users表
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(50) DEFAULT 'user',
  points INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Posts表
```sql
CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  author_id INTEGER REFERENCES users(id),
  author_name VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  section VARCHAR(50) NOT NULL,
  tags TEXT[],
  images TEXT[],
  is_points_locked BOOLEAN DEFAULT false,
  points_required INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Comments表
```sql
CREATE TABLE comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  author_id INTEGER REFERENCES users(id),
  author_name VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Likes表
```sql
CREATE TABLE likes (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(post_id, user_id)
);
```

### UnlockedPosts表
```sql
CREATE TABLE unlocked_posts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, post_id)
);
```

## 后端API设计

### 1. 用户相关API
- `GET /api/users` - 获取用户列表
- `GET /api/users/:id` - 获取用户详情
- `PUT /api/users/:id` - 更新用户信息
- `PUT /api/users/:id/role` - 更新用户角色
- `PUT /api/users/:id/points` - 更新用户积分

### 2. 帖子相关API
- `GET /api/posts` - 获取帖子列表（支持分类、分页）
- `GET /api/posts/:id` - 获取帖子详情
- `POST /api/posts` - 创建新帖子
- `PUT /api/posts/:id` - 更新帖子
- `DELETE /api/posts/:id` - 删除帖子
- `POST /api/posts/:id/like` - 点赞帖子
- `POST /api/posts/:id/unlock` - 解锁帖子

### 3. 评论相关API
- `GET /api/posts/:postId/comments` - 获取帖子评论
- `POST /api/comments` - 创建评论
- `DELETE /api/comments/:id` - 删除评论

### 4. 认证相关API
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/user` - 获取当前用户信息

## 前端改造策略

1. **数据层改造**：
   - 创建API服务层替代localStorage
   - 使用fetch或axios进行API调用
   - 实现错误处理和加载状态管理

2. **组件化改造**：
   - 将页面拆分为可复用组件
   - 使用React Hooks管理状态和副作用
   - 实现路由和布局系统

3. **认证系统改造**：
   - 使用JWT令牌进行身份验证
   - 实现会话管理和自动登录
   - 添加权限控制中间件

## 部署步骤

1. **创建Next.js项目**：
   ```bash
   npx create-next-app@latest forum-app
   cd forum-app
   ```

2. **安装依赖**：
   ```bash
   npm install @supabase/supabase-js axios
   ```

3. **配置Supabase**：
   - 在Supabase创建项目和数据库表
   - 获取API密钥和URL

4. **设置环境变量**：
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

5. **部署到Vercel**：
   - 连接GitHub仓库
   - 导入环境变量
   - 完成部署

## 迁移策略

1. **数据迁移**：
   - 导出localStorage数据为JSON
   - 创建数据迁移脚本导入到数据库

2. **渐进式改造**：
   - 先构建核心功能API
   - 逐步将前端功能迁移到Next.js
   - 最后完善权限控制和高级功能

## 性能优化

1. **静态页面生成**：对论坛首页和热门帖子使用SSG
2. **增量静态再生成**：定期更新热门内容
3. **API响应缓存**：缓存频繁请求的数据
4. **图片优化**：使用Next.js图片组件优化图片加载
5. **代码分割**：按需加载页面组件