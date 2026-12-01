const DailyExpenseService = require('../service/daily-expense');

class DailyExpenseController {
  constructor() {
    this.dailyExpenseService = new DailyExpenseService();
  }

  async getAll(req, res, next) {
    try {
      const result = await this.dailyExpenseService.getAll(req.query.date);

      return res.status(200).json({
        success: true,
        message: 'Daily expenses retrieved successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const result = await this.dailyExpenseService.create({
        ...req.body,
        updatedBy: req.user.email
      });

      return res.status(201).json({
        success: true,
        message: 'Daily expense created successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const result = await this.dailyExpenseService.update(req.params.id, {
        ...req.body,
        updatedBy: req.user.email
      });

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Daily expense not found'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Daily expense updated successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const result = await this.dailyExpenseService.softDelete(
        req.params.id,
        req.user.email
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          message: 'Daily expense not found'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Daily expense deleted successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = DailyExpenseController;
