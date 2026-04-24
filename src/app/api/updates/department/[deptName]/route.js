import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Update from '@/models/Update';
import '@/models/User'; // Register User schema for .populate()

const VALID_DEPARTMENTS = ['Groceries', 'Cooking', 'Marketing', 'Finance', 'Sales'];

// PUBLIC — no auth required
export async function GET(request, { params }) {
  const { deptName } = params;
  if (!VALID_DEPARTMENTS.includes(deptName))
    return NextResponse.json({ message: `Invalid department: ${deptName}` }, { status: 400 });

  try {
    await connectDB();
    const updates = await Update.find({ department: deptName })
      .populate('authorId', 'name email role')
      .sort({ createdAt: -1 });
    return NextResponse.json(updates);
  } catch (err) {
    console.error('[GET /api/updates/department/:deptName]', err);
    return NextResponse.json({ message: 'Failed to fetch department updates.' }, { status: 500 });
  }
}
