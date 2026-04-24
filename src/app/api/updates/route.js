import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Update from '@/models/Update';
import '@/models/User'; // Register User schema for .populate()
import { requireAuth } from '@/lib/auth';
import { uploadFile } from '@/lib/cloudinary';

const VALID_DEPARTMENTS = ['Groceries', 'Cooking', 'Marketing', 'Finance', 'Sales'];
const VALID_STATUSES    = ['On Track', 'Delayed', 'Completed', 'Needs Attention'];

// GET /api/updates — PUBLIC (no auth required)
export async function GET(request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const filter = {};
    const dept = searchParams.get('department');
    if (dept) {
      if (!VALID_DEPARTMENTS.includes(dept))
        return NextResponse.json({ message: 'Invalid department.' }, { status: 400 });
      filter.department = dept;
    }
    const updates = await Update.find(filter).populate('authorId', 'name email role').sort({ createdAt: -1 });
    return NextResponse.json(updates);
  } catch (err) {
    console.error('[GET /api/updates]', err);
    return NextResponse.json({ message: 'Failed to fetch updates.' }, { status: 500 });
  }
}

// POST /api/updates — requires auth
export async function POST(request) {
  const { error, user } = await requireAuth(request);
  if (error) return error;

  try {
    const formData = await request.formData();
    const title      = formData.get('title')?.trim();
    const content    = formData.get('content')?.trim();
    const status     = formData.get('status');
    const department = formData.get('department');

    if (!title || title.length < 3)
      return NextResponse.json({ message: 'Title must be at least 3 characters.' }, { status: 400 });
    if (!content || content.length < 5)
      return NextResponse.json({ message: 'Content must be at least 5 characters.' }, { status: 400 });
    if (!VALID_STATUSES.includes(status))
      return NextResponse.json({ message: 'Invalid status.' }, { status: 400 });
    if (!VALID_DEPARTMENTS.includes(department))
      return NextResponse.json({ message: 'Invalid department.' }, { status: 400 });
    if (user.role !== 'Admin' && department !== user.department)
      return NextResponse.json({ message: 'You can only post updates for your own department.' }, { status: 403 });

    const fileEntries = formData.getAll('files');
    const attachments = [];
    for (const file of fileEntries) {
      if (file instanceof File && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const result = await uploadFile(buffer, file.name);
        attachments.push({ fileName: file.name, fileUrl: result.secure_url, fileType: file.type, publicId: result.public_id });
      }
    }

    await connectDB();
    const update = await Update.create({ title, content, status, department, authorId: user._id, attachments });
    await update.populate('authorId', 'name email role');
    return NextResponse.json(update, { status: 201 });
  } catch (err) {
    console.error('[POST /api/updates]', err);
    return NextResponse.json({ message: 'Failed to create update.' }, { status: 500 });
  }
}
