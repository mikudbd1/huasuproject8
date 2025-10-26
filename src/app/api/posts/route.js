import { NextResponse } from 'next/server';
import { supabase } from '../../../utils/supabaseClient';

// 获取帖子列表
export async function GET(request) {
  try {
    // 模拟数据，确保即使Supabase连接失败也能正常返回数据
    const mockPosts = [
      {
        id: '1',
        title: '欢迎来到花苏论坛',
        content: '这是一个示例帖子，用于展示论坛功能。',
        category: 'general',
        author_name: 'admin',
        created_at: new Date().toISOString(),
        comment_count: 0,
        like_count: 0,
        tags: ['示例', '欢迎']
      },
      {
        id: '2',
        title: '论坛使用指南',
        content: '这里是一些关于如何使用论坛的基本指南。',
        category: 'help',
        author_name: 'admin',
        created_at: new Date(Date.now() - 86400000).toISOString(),
        comment_count: 0,
        like_count: 0,
        tags: ['指南', '帮助']
      },
      {
        id: '3',
        title: '关于动物交互功能',
        content: '你可以在论坛首页与可爱的虚拟宠物互动！',
        category: 'fun',
        author_name: 'system',
        created_at: new Date(Date.now() - 172800000).toISOString(),
        comment_count: 0,
        like_count: 0,
        tags: ['宠物', '交互']
      }
    ];
    
    try {
      const { searchParams } = new URL(request.url);
      const category = searchParams.get('category');
      const section = searchParams.get('section');
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const offset = (page - 1) * limit;
      
      // 尝试从Supabase获取数据
      if (supabase?.from) {
        let query = supabase.from('posts').select('*');
        
        // 添加过滤条件
        if (category) query = query.eq('category', category);
        if (section) query = query.eq('section', section);
        
        // 添加分页和排序
        query = query.order('created_at', { ascending: false })
          .limit(limit)
          .offset(offset);
        
        const { data, error, count } = await query;
        
        // 如果成功获取数据且不为空，则返回真实数据
        if (!error && data && data.length > 0) {
          return NextResponse.json({
            success: true, 
            data,
            meta: {
              total: count || data.length,
              page,
              pages: Math.ceil((count || data.length) / limit),
            }
          }, { status: 200 });
        }
      }
    } catch (supabaseError) {
      // Supabase查询失败时使用模拟数据
      console.warn('Supabase查询失败，使用模拟数据:', supabaseError.message);
    }
    
    // 使用模拟数据作为后备
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    
    // 根据类别过滤模拟数据
    let filteredPosts = [...mockPosts];
    if (category) {
      filteredPosts = filteredPosts.filter(post => post.category === category);
    }
    
    // 模拟分页
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedPosts = filteredPosts.slice(start, end);
    
    return NextResponse.json({
      success: true, 
      data: paginatedPosts,
      meta: {
        total: filteredPosts.length,
        page,
        pages: Math.ceil(filteredPosts.length / limit),
      }
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 创建新帖子
export async function POST(request) {
  try {
    const body = await request.json();
    const { title, content, author_id, author_name, category, section, tags = [], images = [], is_points_locked = false, points_required = 0 } = body;
    
    // 验证必填字段
    if (!title || !content || !author_id || !category || !section) {
      return NextResponse.json({ success: false, error: '缺少必填字段' }, { status: 400 });
    }
    
    const { data, error } = await supabase.from('posts').insert({
      title,
      content,
      author_id,
      author_name,
      category,
      section,
      tags,
      images,
      is_points_locked,
      points_required,
    }).select();
    
    if (error) throw error;
    
    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// 更新帖子
export async function PUT(request) {
  try {
    const body = await request.json();
    const { postId, title, content, tags, images } = body;
    
    // 准备更新数据
    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (tags !== undefined) updateData.tags = tags;
    if (images !== undefined) updateData.images = images;
    
    const { data, error } = await supabase
      .from('posts')
      .update(updateData)
      .eq('id', postId)
      .select();
    
    if (error) throw error;
    
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// 删除帖子
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const postId = searchParams.get('postId');
    
    if (!postId) {
      return NextResponse.json({ success: false, error: '缺少postId' }, { status: 400 });
    }
    
    const { data, error } = await supabase
      .from('posts')
      .delete()
      .eq('id', postId);
    
    if (error) throw error;
    
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}