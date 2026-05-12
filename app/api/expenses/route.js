import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { group_id, description, amount, paid_by, split_type } = await request.json();
    
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    // Insert expense
    const expenseResult = await query(
      `INSERT INTO ex_expenses (group_id, description, amount, paid_by, split_type) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [group_id, description, amount, paid_by, split_type]
    );
    
    const expense = expenseResult.rows[0];
    
    // Get all group members
    const membersResult = await query(
      'SELECT user_id FROM ex_group_members WHERE group_id = $1',
      [group_id]
    );
    
    const memberIds = membersResult.rows.map(m => m.user_id);
    const splitAmount = amount / memberIds.length;
    
    // Create splits for each member
    for (const memberId of memberIds) {
      await query(
        `INSERT INTO ex_expense_splits (expense_id, user_id, amount) 
         VALUES ($1, $2, $3)`,
        [expense.id, memberId, splitAmount]
      );
    }
    
    return NextResponse.json(expense, { status: 201 });
  } catch (error) {
    console.error('Error creating expense:', error);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}