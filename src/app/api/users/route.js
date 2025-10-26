import { NextResponse } from 'next/server';
import { supabase } from '../../../utils/supabaseClient';

// 获取所有用户（管理员功能）
export async function GET(request) {
  try {
    // 在实际应用中，这里应该检查用户是否为管理员
    const { data, error } = await supabase.from('users').select('*');
    
    if (error) throw error;
    
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 创建新用户
export async function POST(request) {
  try {
    const body = await request.json();
    const { username, email, password, role = 'user' } = body;
    
    // 先通过Supabase Auth创建用户
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
      },
    });
    
    if (authError) throw authError;
    
    // 然后在users表中存储额外的用户信息
    const { data, error } = await supabase.from('users').insert({
      id: authData.user.id,
      username,
      email,
      role,
      points: 0,
    }).select();
    
    if (error) throw error;
    
    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

// 更新用户角色
export async function PUT(request) {
  try {
    const body = await request.json();
    const { userId, role } = body;
    
    // 在实际应用中，这里应该检查当前用户是否有权限更改角色
    const { data, error } = await supabase
      .from('users')
      .update({ role })
      .eq('id', userId)
      .select();
    
    if (error) throw error;
    
    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}