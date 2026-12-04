const pool = require('../common/connect-database');

class PurchaseOrderModel {
  async createPurchaseOrder(purchaseOrder) {
    const connection = await pool.getConnection();
    let transactionStarted = false;

    try {
      await connection.beginTransaction();
      transactionStarted = true;

      const {
        products,
        is_tax_applied = false,
        tax_percent = 0,
        tax_amount = 0,
        sub_total,
        total_amount,
        updated_by
      } = purchaseOrder;

      const [result] = await connection.execute(
        `INSERT INTO purchase_order
          (is_tax_applied, tax_percent, tax_amount, sub_total, total_amount, updated_by)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          is_tax_applied,
          is_tax_applied ? tax_percent : 0,
          is_tax_applied ? tax_amount : 0,
          sub_total,
          total_amount,
          updated_by
        ]
      );

      const purchaseOrderId = result.insertId;

      for (const product of products) {
        const productAmount = Number(
          (product.product_quantity * product.product_rate).toFixed(2)
        );

        await connection.execute(
          `INSERT INTO purchase_order_items
            (purchase_order_id, product_name, product_unit, product_quantity, product_rate, product_amount)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            purchaseOrderId,
            product.product_name,
            product.product_unit,
            product.product_quantity,
            product.product_rate,
            productAmount
          ]
        );
      }

      await connection.commit();
      transactionStarted = false;

      return { id: purchaseOrderId };
    } catch (error) {
      if (transactionStarted) {
        await connection.rollback();
      }

      throw error;
    } finally {
      connection.release();
    }
  }

  async updatePurchaseOrder(id, updates) {
    const connection = await pool.getConnection();
    let transactionStarted = false;

    try {
      await connection.beginTransaction();
      transactionStarted = true;

      const [orders] = await connection.execute(
        `SELECT id
         FROM purchase_order
         WHERE id = ? AND is_deleted = FALSE
         FOR UPDATE`,
        [id]
      );

      if (orders.length === 0) {
        await connection.rollback();
        transactionStarted = false;
        return null;
      }

      const columns = [];
      const values = [];
      const fields = [
        ['is_tax_applied', 'is_tax_applied'],
        ['tax_percent', 'tax_percent'],
        ['tax_amount', 'tax_amount'],
        ['sub_total', 'sub_total'],
        ['total_amount', 'total_amount'],
        ['updated_by', 'updated_by']
      ];

      for (const [field, column] of fields) {
        if (Object.hasOwn(updates, field)) {
          columns.push(`${column} = ?`);
          values.push(updates[field]);
        }
      }

      if (updates.is_tax_applied === false) {
        columns.push('tax_percent = 0', 'tax_amount = 0');
      }

      columns.push('updated_at = CURRENT_TIMESTAMP');
      values.push(id);

      await connection.execute(
        `UPDATE purchase_order
         SET ${columns.join(', ')}
         WHERE id = ?`,
        values
      );

      if (updates.products) {
        await connection.execute(
          'DELETE FROM purchase_order_items WHERE purchase_order_id = ?',
          [id]
        );

        for (const product of updates.products) {
          const productAmount = Number(
            (product.product_quantity * product.product_rate).toFixed(2)
          );

          await connection.execute(
            `INSERT INTO purchase_order_items
              (purchase_order_id, product_name, product_unit, product_quantity, product_rate, product_amount)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
              id,
              product.product_name,
              product.product_unit,
              product.product_quantity,
              product.product_rate,
              productAmount
            ]
          );
        }
      }

      await connection.commit();
      transactionStarted = false;

      return { id: Number(id) };
    } catch (error) {
      if (transactionStarted) {
        await connection.rollback();
      }

      throw error;
    } finally {
      connection.release();
    }
  }

  async deletePurchaseOrder(id) {
    const [result] = await pool.execute(
      `UPDATE purchase_order
       SET is_deleted = TRUE, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? AND is_deleted = FALSE`,
      [id]
    );

    return result.affectedRows > 0;
  }

  async getAllPurchaseOrders() {
    const [rows] = await pool.execute(
      `SELECT
         id,
         is_tax_applied AS is_tax_applied,
         tax_percent,
         tax_amount,
         sub_total,
         total_amount,
         updated_at,
         updated_by
       FROM purchase_order
       WHERE is_deleted = FALSE
       ORDER BY updated_at DESC, id DESC`
    );

    return rows.map((row) => ({
      ...row,
      is_tax_applied: Boolean(row.is_tax_applied),
      tax_percent: Number(row.tax_percent),
      tax_amount: Number(row.tax_amount),
      sub_total: Number(row.sub_total),
      total_amount: Number(row.total_amount)
    }));
  }

  async getPurchaseOrderItems(purchaseOrderId) {
    const [orders] = await pool.execute(
      `SELECT id
       FROM purchase_order
       WHERE id = ? AND is_deleted = FALSE`,
      [purchaseOrderId]
    );

    if (orders.length === 0) {
      return null;
    }

    const [items] = await pool.execute(
      `SELECT
         id,
         purchase_order_id,
         product_name,
         product_unit,
         product_quantity,
         product_rate,
         product_amount,
         updated_at
       FROM purchase_order_items
       WHERE purchase_order_id = ?
       ORDER BY id ASC`,
      [purchaseOrderId]
    );

    return items.map((item) => ({
      ...item,
      product_quantity: Number(item.product_quantity),
      product_rate: Number(item.product_rate),
      product_amount: Number(item.product_amount)
    }));
  }
}

module.exports = PurchaseOrderModel;
