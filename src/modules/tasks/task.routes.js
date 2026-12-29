import { Router } from 'express';
import * as taskController from './task.controller.js';

const router = Router();

router.route('/')
  .post(taskController.create)
  .get(taskController.list);

router.route('/:id')
  .get(taskController.getOne)
  .put(taskController.update)
  .patch(taskController.update)
  .delete(taskController.remove);

export default router;