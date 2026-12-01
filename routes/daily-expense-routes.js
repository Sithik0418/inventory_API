const express = require('express');
const DailyExpenseController = require('../common/daily-expense-controller');
const { authenticateToken } = require('../common/jwt-ops');
const {
  validate,
  dailyExpenseSchema,
  dailyExpensePatchSchema,
  dailyExpenseQuerySchema,
  idSchema
} = require('../validation/api-validation');

const router = express.Router();
const controller = new DailyExpenseController();

router.get(
  '/',
  authenticateToken,
  validate(dailyExpenseQuerySchema, 'query'),
  controller.getAll.bind(controller)
);

router.post(
  '/',
  authenticateToken,
  validate(dailyExpenseSchema),
  controller.create.bind(controller)
);

router.patch(
  '/:id',
  authenticateToken,
  validate(idSchema, 'params'),
  validate(dailyExpensePatchSchema),
  controller.update.bind(controller)
);

router.delete(
  '/:id',
  authenticateToken,
  validate(idSchema, 'params'),
  controller.delete.bind(controller)
);

module.exports = router;
