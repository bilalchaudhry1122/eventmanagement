import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Update from '@/models/Update';
import '@/models/User'; // Register User schema for .populate()

const DEPARTMENTS = ['Groceries', 'Cooking', 'Marketing', 'Finance', 'Sales'];

// PUBLIC — no auth required
export async function GET(request) {
  try {
    await connectDB();

    const departmentSummaries = await Promise.all(
      DEPARTMENTS.map(async (dept) => {
        const updates = await Update.find({ department: dept })
          .populate('authorId', 'name')
          .sort({ createdAt: -1 });

        const total = updates.length;
        const statusCounts = updates.reduce((acc, u) => {
          acc[u.status] = (acc[u.status] || 0) + 1;
          return acc;
        }, {});

        const score = total === 0 ? 0 : Math.round(
          (((statusCounts['Completed'] || 0) * 100 +
            (statusCounts['On Track']  || 0) * 70  +
            (statusCounts['Delayed']   || 0) * 30  +
            (statusCounts['Needs Attention'] || 0) * 20) / total)
        );

        return { department: dept, total, statusCounts, progressScore: score, latestUpdate: updates[0] || null };
      })
    );

    const totalUpdates = departmentSummaries.reduce((s, d) => s + d.total, 0);
    const recentActivity = await Update.find()
      .populate('authorId', 'name role')
      .sort({ createdAt: -1 })
      .limit(8);

    return NextResponse.json({ departments: departmentSummaries, totalUpdates, recentActivity });
  } catch (err) {
    console.error('[GET /api/dashboard/summary]', err);
    return NextResponse.json({ message: 'Failed to fetch dashboard summary.' }, { status: 500 });
  }
}
