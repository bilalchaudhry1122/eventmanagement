import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { requireRole } from '@/lib/auth';
import bcrypt from 'bcryptjs';

const VALID_ROLES = ['Admin','Head_Groceries','Head_Cooking','Head_Marketing','Head_Finance','Head_Sales'];

// GET /api/users  (Admin only)
export async function GET(request) {
  const { error } = await requireRole(request, 'Admin');
  if (error) return error;
  try {
    await connectDB();
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    return NextResponse.json(users);
  } catch (err) {
    return NextResponse.json({ message: 'Failed to fetch users.' }, { status: 500 });
  }
}

// POST /api/users  (Admin only)
export async function POST(request) {
  const { error } = await requireRole(request, 'Admin');
  if (error) return error;
  try {
    const { name, email, password, role } = await request.json();

    if (!name || name.trim().length < 2)    return NextResponse.json({ message: 'Name must be at least 2 characters.' }, { status: 400 });
    if (!email || !email.includes('@'))      return NextResponse.json({ message: 'Valid email is required.' }, { status: 400 });
    if (!password || password.length < 6)   return NextResponse.json({ message: 'Password must be at least 6 characters.' }, { status: 400 });
    if (!VALID_ROLES.includes(role))         return NextResponse.json({ message: 'Invalid role.' }, { status: 400 });

    await connectDB();
    if (await User.findOne({ email: email.toLowerCase() }))
      return NextResponse.json({ message: 'Email is already in use.' }, { status: 400 });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: email.toLowerCase(), passwordHash, role });
    return NextResponse.json(
      { id: user._id, name: user.name, email: user.email, role: user.role, department: user.department, createdAt: user.createdAt },
      { status: 201 }
    );
  } catch (err) {
    console.error('[POST /api/users]', err);
    return NextResponse.json({ message: 'Failed to create user.' }, { status: 500 });
  }
}
