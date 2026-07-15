import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Task } from '@/lib/models/Task';
import { getSession } from '@/lib/auth';

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const priority = searchParams.get('priority');
  const search = searchParams.get('search');

  const query: any = { userId: session.userId };
  if (status && status !== 'all') query.status = status;
  if (priority && priority !== 'all') query.priority = priority;
  if (search) query.title = { $regex: search, $options: 'i' };

  const tasks = await Task.find(query).sort({ order: 1, createdAt: -1 });
  return NextResponse.json({ tasks });
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  await connectDB();
  const body = await req.json();
  const { title, description, priority, dueDate, labels, status } = body;

  if (!title?.trim()) {
    return NextResponse.json({ error: 'Title is required' }, { status: 400 });
  }

  const count = await Task.countDocuments({ userId: session.userId, status: status || 'todo' });
  const task = await Task.create({
    title: title.trim(),
    description,
    priority: priority || 'medium',
    dueDate: dueDate || null,
    labels: labels || [],
    status: status || 'todo',
    userId: session.userId,
    order: count,
  });

  return NextResponse.json({ task }, { status: 201 });
}
