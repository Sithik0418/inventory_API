const PurchaseOrderModel = require('../models/purchase-order-model');

class PurchaseOrderService {
  constructor() {
    this.purchaseOrderModel = new PurchaseOrderModel();
  }

  async createPurchaseOrder(purchaseOrder) {
    return this.purchaseOrderModel.createPurchaseOrder(purchaseOrder);
  }

  async updatePurchaseOrder(id, updates) {
    return this.purchaseOrderModel.updatePurchaseOrder(id, updates);
  }

  async deletePurchaseOrder(id) {
    return this.purchaseOrderModel.deletePurchaseOrder(id);
  }

  async getAllPurchaseOrders() {
    return this.purchaseOrderModel.getAllPurchaseOrders();
  }

  async getPurchaseOrderItems(purchaseOrderId) {
    return this.purchaseOrderModel.getPurchaseOrderItems(purchaseOrderId);
  }
}

module.exports = PurchaseOrderService;
