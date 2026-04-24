import { NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';

export async function GET(request) {
  const { error, user } = await requireAuth(request);
  if (error) return error;
  const { _id, name, email, role, department } = user;
  return NextResponse.json({ id: _id, name, email, role, department });
}
