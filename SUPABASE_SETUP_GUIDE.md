# Supabase数据库设置详细指南

本指南将帮助您完成花苏论坛的Supabase数据库设置，包括创建项目、运行SQL脚本、配置认证和存储等步骤。

## 1. 创建Supabase账户和项目

1. 访问 [Supabase官网](https://supabase.com) 并点击右上角的 "Sign Up"
2. 使用您的邮箱地址注册账户或直接使用GitHub/Google账号登录
3. 登录后，点击仪表板中的 "New Project" 按钮
4. 填写项目信息：
   - **Project Name**: 花苏论坛
   - **Database Password**: 设置一个强密码并记住它
   - **Region**: 选择离您的用户最近的数据中心（如东京或新加坡）
5. 点击 "Create New Project" - 这将开始创建项目和数据库实例，可能需要几分钟

## 2. 运行SQL设置脚本

1. 项目创建完成后，在左侧导航栏中点击 "SQL Editor"
2. 点击 "New Query" 创建一个新的SQL查询
3. 打开我们提供的 `SUPABASE_SETUP.sql` 文件，复制其中的全部内容
4. 将SQL脚本粘贴到查询编辑器中
5. 点击 "Run" 按钮执行脚本
6. 等待脚本执行完成，您应该能看到成功消息

## 3. 获取API密钥和URL

1. 在左侧导航栏中点击 "Project Settings"
2. 然后选择 "API"
3. 在 "Project URL" 部分，复制URL地址
4. 在 "Project API Keys" 部分，复制以下两个密钥：
   - **anon public** - 用于客户端代码
   - **service_role** - 用于服务器端操作（请妥善保管，不要在客户端代码中暴露）
5. 这些信息将用于配置您的环境变量

## 4. 配置认证设置

1. 在左侧导航栏中点击 "Authentication"
2. 点击 "Settings" 标签页
3. 向下滚动到 "Site URL" 并设置为您的Vercel部署URL（例如 `https://your-forum.vercel.app`）
4. 在 "Additional Redirect URLs" 中添加开发环境URL（如 `http://localhost:3000`）
5. 向下滚动到 "Email Templates" 部分，您可以自定义邮件模板的样式和内容
6. 确保启用了至少一种认证方法（推荐Email/Password）

## 5. 创建存储桶（用于图片上传）

1. 在左侧导航栏中点击 "Storage"
2. 点击 "New Bucket" 创建一个新的存储桶
3. 填写存储桶信息：
   - **Name**: forum-uploads
   - **Public bucket**: 选中（允许公开访问上传的图片）
4. 点击 "Create Bucket"
5. 点击新创建的存储桶，然后选择 "Policies" 标签页
6. 点击 "New Policy" 创建一个新策略：
   - **Policy name**: Allow all uploads
   - **Allowed operations**: 选择 "INSERT"
   - **For full customization**: 保留默认的 `(true)` 条件
   - 点击 "Review" 然后 "Save Policy"

## 6. 配置Row Level Security (RLS)

SQL脚本中已经包含了基本的RLS策略，但您可以根据需要进一步定制：

1. 在左侧导航栏中点击 "Authentication"
2. 选择 "Policies" 标签页
3. 选择需要修改的表，然后点击相应策略的编辑按钮
4. 根据您的需求调整策略条件

## 7. 测试数据库连接

1. 打开 `.env.example` 文件，复制为 `.env.local`
2. 将您之前复制的Supabase信息填入相应字段：
   ```
   NEXT_PUBLIC_SUPABASE_URL=您的Project URL
   NEXT_PUBLIC_SUPABASE_ANON_KEY=您的anon public密钥
   SUPABASE_SERVICE_ROLE_KEY=您的service_role密钥
   ```
3. 本地启动应用测试连接是否正常

## 8. 数据库初始化后的注意事项

1. **管理员账户设置**：
   - SQL脚本中创建了一个占位符管理员账户
   - 当您使用Supabase Auth创建第一个用户后，需要手动将该用户的ID更新到users表中的admin账户
   - 可以通过SQL Editor执行以下命令：
     ```sql
     UPDATE users 
     SET id = '实际的auth用户ID' 
     WHERE username = 'admin';
     ```

2. **示例数据清理**：
   - 如果不需要示例数据，可以执行以下命令删除：
     ```sql
     DELETE FROM comments;
     DELETE FROM likes;
     DELETE FROM unlocked_posts;
     DELETE FROM posts WHERE title LIKE '示例%';
     DELETE FROM users WHERE username IN ('张三', '李四', '王五') AND id LIKE '%placeholder%';
     ```

3. **监控和维护**：
   - 定期检查数据库性能
   - 根据需要创建额外的索引以提高查询效率
   - 设置适当的备份策略

## 9. 常见问题排查

1. **连接错误**：
   - 检查API密钥和URL是否正确
   - 确保环境变量正确设置
   - 验证RLS策略是否允许所需操作

2. **权限错误**：
   - 确认当前用户是否有权限执行请求的操作
   - 检查RLS策略条件是否过于严格

3. **数据不同步**：
   - 确保Supabase Auth用户ID与users表中的ID正确关联
   - 检查触发器是否正常工作

4. **性能问题**：
   - 为频繁查询的字段创建索引
   - 优化复杂查询
   - 考虑使用视图缓存常用数据

完成以上步骤后，您的Supabase数据库设置就完成了，可以开始将论坛部署到Vercel了。