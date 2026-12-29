import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: { type: String, default: '', trim: true },
  isCompleted: { type: Boolean, default: false },
  dueDate: { type: Date, default: null }
}, {
  timestamps: true,
  versionKey: false,
  toJSON: {
    transform(_doc, value) {
      value.id = value._id.toString();
      delete value._id;
      return value;
    }
  }
});

export const Task = mongoose.model('Task', taskSchema);

