import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const { email } = await request.json();
    
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    // Find user by email
    const userResult = await query('SELECT id, name FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    const newMember = userResult.rows[0];
    
    // Check if already member
    const existing = await query(
      'SELECT id FROM ex_group_members WHERE group_id = $1 AND user_id = $2',
      [id, newMember.id]
    );
    
    if (existing.rows.length > 0) {
      return NextResponse.json({ error: 'User already in group' }, { status: 409 });
    }
    
    // Add to group
    await query(
      'INSERT INTO ex_group_members (group_id, user_id) VALUES ($1, $2)',
      [id, newMember.id]
    );
    
    return NextResponse.json({ success: true, member: newMember });
  } catch (error) {
    console.error('Error adding member:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}