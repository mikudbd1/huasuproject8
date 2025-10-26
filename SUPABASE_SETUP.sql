-- =======================================
-- 花苏论坛 - Supabase数据库设置脚本
-- =======================================

-- 1. 创建扩展（如果需要）
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. 创建用户表
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,  -- 与Supabase Auth用户ID对应
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'moderator', 'user')),
  points INTEGER DEFAULT 0 CHECK (points >= 0),
  avatar_url TEXT,
  bio TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. 创建帖子表
CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  author_name VARCHAR(50) NOT NULL,
  category VARCHAR(50) NOT NULL,
  section VARCHAR(50) NOT NULL,
  tags TEXT[] DEFAULT '{}',
  images TEXT[] DEFAULT '{}',
  is_points_locked BOOLEAN DEFAULT false,
  points_required INTEGER DEFAULT 0 CHECK (points_required >= 0),
  view_count INTEGER DEFAULT 0,
  like_count INTEGER DEFAULT 0,
  comment_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. 创建评论表
CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  author_name VARCHAR(50) NOT NULL,
  content TEXT NOT NULL,
  parent_id INTEGER REFERENCES comments(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. 创建点赞表
CREATE TABLE IF NOT EXISTS likes (
  id SERIAL PRIMARY KEY,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, user_id)  -- 确保一个用户只能点赞一篇帖子一次
);

-- 6. 创建解锁帖子表
CREATE TABLE IF NOT EXISTS unlocked_posts (
  id SERIAL PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, post_id)  -- 确保一个用户只能解锁一篇帖子一次
);

-- 7. 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
CREATE INDEX IF NOT EXISTS idx_posts_section ON posts(section);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_author_id ON comments(author_id);
CREATE INDEX IF NOT EXISTS idx_likes_post_id ON likes(post_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_id ON likes(user_id);
CREATE INDEX IF NOT EXISTS idx_unlocked_posts_user_id ON unlocked_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_unlocked_posts_post_id ON unlocked_posts(post_id);

-- 8. 创建函数更新updated_at时间戳
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 9. 为表添加触发器
CREATE TRIGGER update_users_updated_at 
BEFORE UPDATE ON users 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_updated_at 
BEFORE UPDATE ON posts 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_comments_updated_at 
BEFORE UPDATE ON comments 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

-- 10. 创建触发器自动更新帖子的评论计数
CREATE OR REPLACE FUNCTION update_post_comment_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET comment_count = comment_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET comment_count = comment_count - 1 WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_update_post_comment_count
AFTER INSERT OR DELETE ON comments
FOR EACH ROW
EXECUTE FUNCTION update_post_comment_count();

-- 11. 创建触发器自动更新帖子的点赞计数
CREATE OR REPLACE FUNCTION update_post_like_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE posts SET like_count = like_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE posts SET like_count = comment_count - 1 WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_update_post_like_count
AFTER INSERT OR DELETE ON likes
FOR EACH ROW
EXECUTE FUNCTION update_post_like_count();

-- 12. 插入初始管理员用户（在创建真实用户后需要更新id）
-- 注意：此管理员账户需要在Supabase Auth中创建后，使用真实的user_id替换
INSERT INTO users (id, username, email, role, points)
VALUES ('admin-id-placeholder', 'admin', 'admin@example.com', 'admin', 9999)
ON CONFLICT (username) DO NOTHING;

-- 13. 插入一些示例帖子分类
-- 这些数据可以通过应用程序UI添加，这里只是示例
-- 标签可以是：技术、生活、游戏、创作、分享等

-- 14. 设置Row Level Security (RLS) 策略
-- 注意：在生产环境中，您应该根据需要调整这些策略

-- 为users表启用RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 创建users表的RLS策略
CREATE POLICY "允许用户查看所有用户信息" ON users
  FOR SELECT USING (true);

CREATE POLICY "允许用户更新自己的信息" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "允许管理员更新任何用户" ON users
  FOR UPDATE USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'));

-- 为posts表启用RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- 创建posts表的RLS策略
CREATE POLICY "允许任何人查看帖子" ON posts
  FOR SELECT USING (true);

CREATE POLICY "允许用户创建帖子" ON posts
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "允许帖子作者更新帖子" ON posts
  FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "允许管理员或版主更新任何帖子" ON posts
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator'))
  );

CREATE POLICY "允许帖子作者删除帖子" ON posts
  FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "允许管理员或版主删除任何帖子" ON posts
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator'))
  );

-- 为comments表启用RLS
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- 创建comments表的RLS策略
CREATE POLICY "允许任何人查看评论" ON comments
  FOR SELECT USING (true);

CREATE POLICY "允许用户创建评论" ON comments
  FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "允许评论作者更新评论" ON comments
  FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "允许管理员或版主更新任何评论" ON comments
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator'))
  );

CREATE POLICY "允许评论作者删除评论" ON comments
  FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "允许管理员或版主删除任何评论" ON comments
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'moderator'))
  );

-- 为likes表启用RLS
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- 创建likes表的RLS策略
CREATE POLICY "允许用户点赞" ON likes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "允许用户取消点赞" ON likes
  FOR DELETE USING (auth.uid() = user_id);

-- 为unlocked_posts表启用RLS
ALTER TABLE unlocked_posts ENABLE ROW LEVEL SECURITY;

-- 创建unlocked_posts表的RLS策略
CREATE POLICY "允许用户解锁帖子" ON unlocked_posts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 15. 创建一些辅助视图

-- 热门帖子视图
CREATE OR REPLACE VIEW popular_posts AS
SELECT 
  *, 
  (like_count * 2 + comment_count * 3 + view_count / 100) AS popularity_score
FROM posts
ORDER BY popularity_score DESC;

-- 最新帖子视图
CREATE OR REPLACE VIEW latest_posts AS
SELECT * FROM posts
ORDER BY created_at DESC;

-- 16. 创建存储过程用于用户注册后自动创建用户记录
CREATE OR REPLACE FUNCTION public.handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, username, email, role)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'username', NEW.email, 'user');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 创建触发器调用注册函数
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 17. 插入一些示例数据
-- 注意：这些数据仅用于测试，实际部署时可以删除或修改

-- 插入一些示例用户
-- 注意：这些ID需要替换为实际的Supabase Auth用户ID
INSERT INTO users (id, username, email, role, points, bio)
VALUES 
  ('user1-id-placeholder', '张三', 'zhangsan@example.com', 'user', 100, '热爱技术的开发者'),
  ('user2-id-placeholder', '李四', 'lisi@example.com', 'moderator', 500, '论坛版主'),
  ('user3-id-placeholder', '王五', 'wangwu@example.com', 'user', 200, '游戏爱好者')
ON CONFLICT (username) DO NOTHING;

-- 插入一些示例帖子
INSERT INTO posts (title, content, author_id, author_name, category, section, tags)
VALUES 
  ('欢迎来到花苏论坛', '这是一个交流分享的社区，希望大家在这里能够找到志同道合的朋友！', 
   'admin-id-placeholder', 'admin', '公告', '论坛公告', ARRAY['公告', '欢迎']),
  ('React Hooks使用心得', 'React Hooks是React 16.8引入的新特性，让我们可以在函数组件中使用状态和其他React特性...', 
   'user1-id-placeholder', '张三', '技术', '前端开发', ARRAY['React', 'Hooks', '前端']),
  ('推荐几款好玩的独立游戏', '最近玩了几款很不错的独立游戏，画面精美，剧情也很吸引人...', 
   'user3-id-placeholder', '王五', '游戏', '游戏推荐', ARRAY['游戏', '独立游戏', '推荐'])
ON CONFLICT DO NOTHING;

-- 插入一些示例评论
-- 注意：post_id需要根据实际插入的帖子ID进行调整
INSERT INTO comments (post_id, author_id, author_name, content)
VALUES 
  (1, 'user2-id-placeholder', '李四', '感谢分享，论坛氛围很好！'),
  (2, 'user3-id-placeholder', '王五', '写得很详细，学到了很多！'),
  (3, 'user1-id-placeholder', '张三', '这些游戏我也玩过，确实不错！')
ON CONFLICT DO NOTHING;

-- 18. 设置数据库权限
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO anon;
GRANT ALL ON SCHEMA public TO authenticated;
GRANT ALL ON SCHEMA public TO service_role;

-- 授予所有表的权限
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;

-- 授予所有序列的权限
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- 19. 配置存储桶（用于存储图片等文件）
-- 注意：这部分需要在Supabase控制台中手动设置
-- 创建一个名为'forum-uploads'的存储桶，设置适当的访问权限

-- 完成设置
SELECT '数据库设置完成' AS message;