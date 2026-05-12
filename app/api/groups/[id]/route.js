import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    // Check if user is member
    const memberCheck = await query(
      'SELECT id FROM ex_group_members WHERE group_id = $1 AND user_id = $2',
      [id, decoded.userId]
    );
    
    if (memberCheck.rows.length === 0) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }
    
    // Get group details
    const groupResult = await query(
      'SELECT * FROM ex_groups WHERE id = $1',
      [id]
    );
    
    if (groupResult.rows.length === 0) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }
    
    // Get members with their info - ensure this returns an array
    const membersResult = await query(`
      SELECT u.id, u.name, u.email, gm.joined_at
      FROM ex_group_members gm
      JOIN users u ON gm.user_id = u.id
      WHERE gm.group_id = $1
    `, [id]);
    
    // Get expenses
    const expensesResult = await query(`
      SELECT e.*, u.name as paid_by_name
      FROM ex_expenses e
      JOIN users u ON e.paid_by = u.id
      WHERE e.group_id = $1
      ORDER BY e.expense_date DESC
    `, [id]);
    
    return NextResponse.json({
      group: groupResult.rows[0] || null,
      members: membersResult.rows || [],
      expenses: expensesResult.rows || []
    });
  } catch (error) {
    console.error('Error fetching group:', error);
    return NextResponse.json({ 
      group: null, 
      members: [], 
      expenses: [] 
    }, { status: 500 });
  }
}