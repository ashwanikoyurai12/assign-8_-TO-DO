import mongoose from 'mongoose';
import { Task } from './task.model.js';

export async function createTask(data) {
  return Task.create(data);
}

export async function listTasks(query) {
  const filter = {};
  if (query.completed !== undefined) {
    filter.isCompleted = query.completed === 'true';
  }
  return Task.find(filter).sort({ createdAt: -1 });
}

export async function findTaskById(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Task.findById(id);
}

export async function updateTask(id, changes) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Task.findByIdAndUpdate(id, changes, {
    new: true,
    runValidators: true
  });
}

export async function removeTask(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Task.findByIdAndDelete(id);
}