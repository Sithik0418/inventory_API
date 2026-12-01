const pool = require('../common/connect-database');

class DailyExpenseModel {
  async getAll(date) {
    const conditions = ['is_deleted = FALSE'];
    const values = [];

    if (date) {
      conditions.push('date = ?');
      values.push(date);
    }

    const [rows] = await pool.execute(
      `SELECT id, date, comments, amount, updated_at, updated_by
       FROM daily_expenses
       WHERE ${conditions.join(' AND ')}
       ORDER BY date DESC, updated_at DESC, id DESC`,
      values
    );

    return rows;
  }

  async getById(id) {
    const [rows] = await pool.execute(
      `SELECT id, date, comments, amount, updated_at, updated_by
       FROM daily_expenses
       WHERE id = ? AND is_deleted = FALSE`,
      [id]
    );

    return rows[0] || null;
  }

  async create({ date, comments, amount, updatedBy }) {
    const [result] = await pool.execute(
      `INSERT INTO daily_expenses (date, comments, amount, updated_by, is_deleted)
       VALUES (?, ?, ?, ?, FALSE)`,
      [date, comments ?? null, amount, updatedBy]
    );

    return this.getById(result.insertId);
  }

  async update(id, { date, comments, amount, updatedBy }) {
    const updates = [];
    const values = [];

    if (date !== undefined) {
      updates.push('date = ?');
      values.push(date);
    }

    if (comments !== undefined) {
      updates.push('comments = ?');
      values.push(comments);
    }

    if (amount !== undefined) {
      updates.push('amount = ?');
      values.push(amount);
    }

    updates.push('updated_by = ?');
    values.push(updatedBy, id);

    await pool.execute(
      `UPDATE daily_expenses
       SET ${updates.join(', ')}
       WHERE id = ? AND is_deleted = FALSE`,
      values
    );

    return this.getById(id);
  }

  async softDelete(id, updatedBy) {
    const [result] = await pool.execute(
      `UPDATE daily_expenses
       SET is_deleted = TRUE, updated_by = ?
       WHERE id = ? AND is_deleted = FALSE`,
      [updatedBy, id]
    );

    if (result.affectedRows === 0) {
      return null;
    }

    return { id: Number(id), is_deleted: true };
  }
}

module.exports = DailyExpenseModel;
