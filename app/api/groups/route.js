import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// GET all groups for current user
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    const result = await query(`
      SELECT g.*, 
             COUNT(DISTINCT gm.user_id) as member_count,
             COUNT(DISTINCT e.id) as expense_count
      FROM ex_groups g
      JOIN ex_group_members gm ON g.id = gm.group_id
      LEFT JOIN ex_expenses e ON g.id = e.group_id
      WHERE gm.user_id = $1
      GROUP BY g.id
      ORDER BY g.created_at DESC
    `, [decoded.userId]);
    
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching groups:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}

// POST create new group
export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    const { name, description } = await request.json();
    
    if (!name) {
      return NextResponse.json({ error: 'Group name required' }, { status: 400 });
    }
    
    // Create group
    const groupResult = await query(
      'INSERT INTO ex_groups (name, description, created_by) VALUES ($1, $2, $3) RETURNING *',
      [name, description, decoded.userId]
    );
    
    const group = groupResult.rows[0];
    
    // Add creator as member
    await query(
      'INSERT INTO ex_group_members (group_id, user_id) VALUES ($1, $2)',
      [group.id, decoded.userId]
    );
    
    return NextResponse.json(group, { status: 201 });
  } catch (error) {
    console.error('Error creating group:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}