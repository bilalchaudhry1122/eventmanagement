import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { signToken } from '@/lib/auth';

export async function POST(request) {
  // Validate env vars first so the user gets a helpful message
  if (!process.env.MONGO_URI || process.env.MONGO_URI.includes('<user>')) {
    return NextResponse.json(
      { message: 'Server is not configured. Please set MONGO_URI in .env.local and restart the dev server.' },
      { status: 500 }
    );
  }
  if (!process.env.JWT_SECRET) {
    return NextResponse.json(
      { message: 'Server is not configured. JWT_SECRET is missing from .env.local.' },
      { status: 500 }
    );
  }

  try {
    const { email, password } = await request.json();
    if (!email || !password)
      return NextResponse.json({ message: 'Email and password are required.' }, { status: 400 });

    await connectDB();
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !(await user.matchPassword(password)))
      return NextResponse.json({ message: 'Invalid email or password.' }, { status: 401 });

    return NextResponse.json({
      token: signToken(user._id),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, department: user.department },
    });
  } catch (err) {
    console.error('[POST /api/auth/login]', err);
    // Give a specific message for common connection errors
    if (err.name === 'MongoServerSelectionError' || err.code === 'ENOTFOUND') {
      return NextResponse.json(
        { message: 'Cannot connect to database. Check your MONGO_URI in .env.local.' },
        { status: 500 }
      );
    }
    return NextResponse.json({ message: err.message || 'Server error.' }, { status: 500 });
  }
}
