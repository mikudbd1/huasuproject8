-- =======================================
-- 花苏论坛 - Supabase数据库设置脚本
-- 请在Supabase控制台的SQL编辑器中运行此脚本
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

-- 10. 创建处理新用户注册的触发器函数
CREATE OR REPLACE FUNCTION handle_new_user() 
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO users (id, username, email) 
  VALUES (new.id, new.raw_user_meta_data->>'username', new.email);
  RETURN new;
END;
$$ language 'plpgsql';

-- 11. 创建新用户触发器
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- 12. 创建函数处理用户自定义数据
CREATE OR REPLACE FUNCTION get_user_custom_data(user_id TEXT)
RETURNS TABLE(username TEXT)
LANGUAGE sql
AS $$
  SELECT 
    raw_user_meta_data->>'username' AS username
  FROM auth.users
  WHERE id = user_id::uuid;
$$;

-- 12. 创建一些初始分类（可选）
-- 先插入system用户记录
INSERT INTO users (id, username, email, role) 
VALUES ('system', '系统管理员', 'system@example.com', 'admin') 
ON CONFLICT DO NOTHING;

-- 然后插入初始帖子
INSERT INTO posts (title, content, author_id, author_name, category, section) 
VALUES ('欢迎来到花苏论坛！', '这是论坛的第一篇帖子，欢迎大家在这里交流讨论。', 'system', '系统', '公告', '综合讨论') 
ON CONFLICT DO NOTHING;

-- 13. 创建存储过程用于更新帖子统计信息
CREATE OR REPLACE FUNCTION update_post_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'comments' THEN
    -- 更新评论数
    UPDATE posts 
    SET comment_count = (SELECT COUNT(*) FROM comments WHERE post_id = NEW.post_id)
    WHERE id = NEW.post_id;
  ELSIF TG_TABLE_NAME = 'likes' THEN
    -- 更新点赞数
    UPDATE posts 
    SET like_count = (SELECT COUNT(*) FROM likes WHERE post_id = NEW.post_id)
    WHERE id = NEW.post_id;
  END IF;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 14. 为评论和点赞创建统计触发器
CREATE TRIGGER after_comment_created
  AFTER INSERT ON comments
  FOR EACH ROW
  EXECUTE FUNCTION update_post_stats();

CREATE TRIGGER after_like_created
  AFTER INSERT ON likes
  FOR EACH ROW
  EXECUTE FUNCTION update_post_stats();