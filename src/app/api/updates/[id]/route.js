import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Update from '@/models/Update';
import '@/models/User'; // Register User schema for .populate()
import { requireAuth } from '@/lib/auth';
import { uploadFile, deleteCloudinaryFile } from '@/lib/cloudinary';

const VALID_DEPARTMENTS = ['Groceries', 'Cooking', 'Marketing', 'Finance', 'Sales'];
const VALID_STATUSES    = ['On Track', 'Delayed', 'Completed', 'Needs Attention'];

const canModify = (user, update) =>
  user.role === 'Admin' || (update.department === user.department && update.authorId.toString() === user._id.toString());

// PUT /api/updates/[id]
export async function PUT(request, { params }) {
  const { error, user } = await requireAuth(request);
  if (error) return error;

  try {
    await connectDB();
    const update = await Update.findById(params.id);
    if (!update) return NextResponse.json({ message: 'Update not found.' }, { status: 404 });
    if (!canModify(user, update)) return NextResponse.json({ message: 'Forbidden.' }, { status: 403 });

    const formData  = await request.formData();
    const title     = formData.get('title')?.trim();
    const content   = formData.get('content')?.trim();
    const status    = formData.get('status');
    const department = formData.get('department');

    if (title && title.length >= 3)         update.title = title;
    if (content && content.length >= 5)     update.content = content;
    if (status && VALID_STATUSES.includes(status))         update.status = status;
    if (department && VALID_DEPARTMENTS.includes(department)) update.department = department;

    // Upload any new files
    for (const file of formData.getAll('files')) {
      if (file instanceof File && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const result = await uploadFile(buffer, file.name);
        update.attachments.push({ fileName: file.name, fileUrl: result.secure_url, fileType: file.type, publicId: result.public_id });
      }
    }

    await update.save();
    await update.populate('authorId', 'name email role');
    return NextResponse.json(update);
  } catch (err) {
    console.error('[PUT /api/updates/:id]', err);
    return NextResponse.json({ message: 'Failed to update.' }, { status: 500 });
  }
}

// DELETE /api/updates/[id]
export async function DELETE(request, { params }) {
  const { error, user } = await requireAuth(request);
  if (error) return error;

  try {
    await connectDB();
    const update = await Update.findById(params.id);
    if (!update) return NextResponse.json({ message: 'Update not found.' }, { status: 404 });
    if (!canModify(user, update)) return NextResponse.json({ message: 'Forbidden.' }, { status: 403 });

    // Delete Cloudinary files
    await Promise.all(update.attachments.map((a) => deleteCloudinaryFile(a.publicId)));
    await update.deleteOne();
    return NextResponse.json({ message: 'Update deleted.' });
  } catch (err) {
    console.error('[DELETE /api/updates/:id]', err);
    return NextResponse.json({ message: 'Failed to delete update.' }, { status: 500 });
  }
}
