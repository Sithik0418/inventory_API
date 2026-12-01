const DailyExpenseModel = require('../models/daily-expense-model');

class DailyExpenseService {
  constructor() {
    this.dailyExpenseModel = new DailyExpenseModel();
  }

  async getAll(date) {
    return this.dailyExpenseModel.getAll(date);
  }

  async create(expense) {
    return this.dailyExpenseModel.create(expense);
  }

  async update(id, expense) {
    return this.dailyExpenseModel.update(id, expense);
  }

  async softDelete(id, updatedBy) {
    return this.dailyExpenseModel.softDelete(id, updatedBy);
  }
}

module.exports = DailyExpenseService;
