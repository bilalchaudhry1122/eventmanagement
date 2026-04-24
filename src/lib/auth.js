import jwt from 'jsonwebtoken';
import { connectDB } from './db.js';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET;

export const signToken = (id) =>
  jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' });

export const getAuthUser = async (request) => {
  const authHeader = request.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.split(' ')[1];
  try {
    const { id } = jwt.verify(token, JWT_SECRET);
    await connectDB();
    return await User.findById(id).select('-passwordHash');
  } catch {
    return null;
  }
};

/** Returns { user } or throws a NextResponse with 401 */
export const requireAuth = async (request) => {
  const user = await getAuthUser(request);
  if (!user) {
    const { NextResponse } = await import('next/server');
    return { error: NextResponse.json({ message: 'Not authorized.' }, { status: 401 }), user: null };
  }
  return { error: null, user };
};

/** Returns { user } or throws a NextResponse with 403 */
export const requireRole = async (request, ...roles) => {
  const { error, user } = await requireAuth(request);
  if (error) return { error, user: null };
  if (!roles.includes(user.role)) {
    const { NextResponse } = await import('next/server');
    return { error: NextResponse.json({ message: 'Forbidden.' }, { status: 403 }), user: null };
  }
  return { error: null, user };
};
