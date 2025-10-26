# Supabase配置详细指南

本文档将指导您如何正确配置Supabase数据库，用于花苏论坛项目。

## 1. 登录Supabase控制台

1. 访问 [Supabase官网](https://supabase.com/)
2. 点击右上角的 "Sign In" 或 "登录" 按钮
3. 输入您的账号信息并登录

## 2. 创建或选择项目

1. 登录后，点击 "New project" 创建新项目，或选择现有项目
2. 如果创建新项目，请填写项目名称、密码等信息，然后点击 "Create project"
3. 等待项目初始化完成（这可能需要几分钟时间）

## 3. 配置数据库

### 3.1 运行SQL配置脚本

1. 在左侧导航栏中，点击 "SQL Editor"（SQL编辑器）
2. 创建一个新的查询
3. 复制 `SUPABASE_CONFIG_SCRIPT.sql` 文件的完整内容
4. 粘贴到SQL编辑器中
5. 点击 "Run" 按钮执行脚本
6. 等待脚本执行完成，确保没有错误信息

### 3.2 验证数据库结构

1. 在左侧导航栏中，点击 "Database"（数据库）
2. 点击 "Tables"（表）
3. 确认以下表已成功创建：
   - `users`
   - `posts`
   - `comments`
   - `likes`
   - `unlocked_posts`

## 4. 配置认证（Authentication）

### 4.1 启用邮箱提供者

1. 在左侧导航栏中，点击 "Authentication"（认证）
2. 点击 "Providers"（提供者）选项卡
3. 找到 "Email" 选项并点击
4. 点击 "Enable Email provider" 按钮启用邮箱认证

### 4.2 配置邮箱设置

1. 在Email提供者设置页面中：
   - 设置 "Email Confirmations" 为 **Enabled**（启用）
   - 设置 "Password Min Length" 为 **6**
   - 保留其他设置为默认值
2. 点击 "Save" 保存设置

### 4.3 配置站点URL（重要）

1. 在左侧导航栏中，点击 "Authentication"（认证）
2. 点击 "URL Configuration"（URL配置）选项卡
3. 在 "Site URL" 中输入您的网站URL：
   - 本地开发：`http://localhost:3000`
   - 生产环境：您的实际网站URL
4. 在 "Redirect URLs" 中添加以下URL：
   - 本地开发：`http://localhost:3000`
   - 生产环境：您的实际网站URL
5. 点击 "Save" 保存设置

## 5. 配置访问策略（重要）

1. 在左侧导航栏中，点击 "Database"（数据库）
2. 点击 "Tables"（表）
3. 对每个表配置相应的访问策略：

### 5.1 users表策略

点击users表，然后点击 "Policies" 选项卡：

1. 创建策略："Enable read access for authenticated users"
   - 允许操作：SELECT
   - 目标角色：authenticated
   - USING：`true`

2. 创建策略："Enable insert access for authenticated users"
   - 允许操作：INSERT
   - 目标角色：authenticated
   - USING：`true`

3. 创建策略："Enable update access for authenticated users"
   - 允许操作：UPDATE
   - 目标角色：authenticated
   - USING：`auth.uid()::text = id`

### 5.2 posts表策略

点击posts表，然后点击 "Policies" 选项卡：

1. 创建策略："Enable read access for authenticated users"
   - 允许操作：SELECT
   - 目标角色：authenticated
   - USING：`true`

2. 创建策略："Enable insert access for authenticated users"
   - 允许操作：INSERT
   - 目标角色：authenticated
   - USING：`true`

3. 创建策略："Enable update access for authenticated users"
   - 允许操作：UPDATE
   - 目标角色：authenticated
   - USING：`auth.uid()::text = author_id`

4. 创建策略："Enable delete access for authenticated users"
   - 允许操作：DELETE
   - 目标角色：authenticated
   - USING：`auth.uid()::text = author_id`

### 5.3 comments表策略

点击comments表，然后点击 "Policies" 选项卡：

1. 创建策略："Enable read access for authenticated users"
   - 允许操作：SELECT
   - 目标角色：authenticated
   - USING：`true`

2. 创建策略："Enable insert access for authenticated users"
   - 允许操作：INSERT
   - 目标角色：authenticated
   - USING：`true`

3. 创建策略："Enable update access for authenticated users"
   - 允许操作：UPDATE
   - 目标角色：authenticated
   - USING：`auth.uid()::text = author_id`

### 5.4 likes表策略

点击likes表，然后点击 "Policies" 选项卡：

1. 创建策略："Enable read access for authenticated users"
   - 允许操作：SELECT
   - 目标角色：authenticated
   - USING：`true`

2. 创建策略："Enable insert access for authenticated users"
   - 允许操作：INSERT
   - 目标角色：authenticated
   - USING：`true`

3. 创建策略："Enable delete access for authenticated users"
   - 允许操作：DELETE
   - 目标角色：authenticated
   - USING：`auth.uid()::text = user_id`

### 5.5 unlocked_posts表策略

点击unlocked_posts表，然后点击 "Policies" 选项卡：

1. 创建策略："Enable read access for authenticated users"
   - 允许操作：SELECT
   - 目标角色：authenticated
   - USING：`true`

2. 创建策略："Enable insert access for authenticated users"
   - 允许操作：INSERT
   - 目标角色：authenticated
   - USING：`true`

## 6. 获取API密钥

1. 在左侧导航栏中，点击 "Project Settings"（项目设置）
2. 点击 "API" 选项卡
3. 复制以下信息：
   - Project URL
   - Anon Public Key

## 7. 配置环境变量

1. 在您的项目根目录中，找到或创建 `.env.local` 文件
2. 按照以下格式添加环境变量：

```
NEXT_PUBLIC_SUPABASE_URL=您的Project URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=您的Anon Public Key
```

## 8. 安装依赖并运行项目

1. 确保已安装所有依赖：
   ```bash
   npm install
   ```

2. 启动开发服务器：
   ```bash
   npm run dev
   ```

## 9. 验证功能

1. 打开浏览器访问 `http://localhost:3000`
2. 点击 "注册" 按钮
3. 使用有效的邮箱地址、用户名和密码完成注册
4. 查看您的邮箱，应该收到一封验证邮件
5. 点击验证邮件中的链接
6. 验证后，使用您的邮箱和密码登录

## 常见问题排查

1. **收不到验证邮件**：
   - 检查垃圾邮件文件夹
   - 确认在Supabase中正确配置了站点URL
   - 确认邮件提供者已启用

2. **登录失败**：
   - 确认邮箱已验证
   - 检查邮箱和密码是否正确
   - 查看控制台错误信息

3. **数据库连接问题**：
   - 确认环境变量配置正确
   - 检查网络连接
   - 确认访问策略配置正确

如有其他问题，请参考 [Supabase官方文档](https://supabase.com/docs) 或在Supabase社区寻求帮助。