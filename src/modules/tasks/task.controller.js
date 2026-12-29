import * as taskService from './task.service.js';
import { createTaskSchema, updateTaskSchema, validate } from './task.validation.js';

export async function create(req, res, next) {
  try {
    const input = validate(createTaskSchema, req.body);
    const task = await taskService.createTask(input);
    res.status(201).json({ message: 'Task created', data: task });
  } catch (error) { next(error); }
}

export async function list(req, res, next) {
  try {
    const tasks = await taskService.listTasks(req.query);
    res.status(200).json({ count: tasks.length, data: tasks });
  } catch (error) { next(error); }
}

export async function getOne(req, res, next) {
  try {
    const task = await taskService.findTaskById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.status(200).json({ data: task });
  } catch (error) { next(error); }
}

export async function update(req, res, next) {
  try {
    const input = validate(updateTaskSchema, req.body);
    const task = await taskService.updateTask(req.params.id, input);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.status(200).json({ message: 'Task updated', data: task });
  } catch (error) { next(error); }
}

export async function remove(req, res, next) {
  try {
    const task = await taskService.removeTask(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    return res.status(204).send();
  } catch (error) { next(error); }
}