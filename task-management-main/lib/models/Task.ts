import mongoose, { Schema, Document, models } from 'mongoose';

export interface ITask extends Document {
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate?: Date;
  labels: string[];
  userId: mongoose.Types.ObjectId;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  status: { type: String, enum: ['todo', 'in-progress', 'done'], default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  dueDate: { type: Date, default: null },
  labels: [{ type: String }],
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  order: { type: Number, default: 0 },
}, { timestamps: true });

export const Task = models.Task || mongoose.model<ITask>('Task', TaskSchema);
