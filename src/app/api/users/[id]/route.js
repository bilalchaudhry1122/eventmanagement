import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { requireRole } from '@/lib/auth';

// DELETE /api/users/[id]  (Admin only)
export async function DELETE(request, { params }) {
  const { error, user: admin } = await requireRole(request, 'Admin');
  if (error) return error;

  if (params.id === admin._id.toString())
    return NextResponse.json({ message: 'You cannot delete your own account.' }, { status: 400 });

  try {
    await connectDB();
    const user = await User.findById(params.id);
    if (!user) return NextResponse.json({ message: 'User not found.' }, { status: 404 });
    await user.deleteOne();
    return NextResponse.json({ message: 'User deleted successfully.' });
  } catch (err) {
    console.error('[DELETE /api/users/:id]', err);
    return NextResponse.json({ message: 'Failed to delete user.' }, { status: 500 });
  }
}
