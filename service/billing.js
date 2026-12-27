
const BillingModel = require("../models/billing-model");

class BillingService {
  constructor() {
    this.billingModel = new BillingModel();
  }
  async createBill(userId, products, isTaxApplied, taxAppliedPercent, paidStatus = 1, customer_name, customer_mobile, payment_mode, is_partial = 0, discount = 0) {
    return await this.billingModel.createBill(
      userId,
      products,
      isTaxApplied,
      taxAppliedPercent,
      paidStatus,
      customer_name,
      customer_mobile,
      payment_mode,
      is_partial,
      discount
    );
  }

  async getAllBills() {
    return await this.billingModel.getAllBills();
  }

  async getBillsForDate(date) {
    return await this.billingModel.getBillsForDate(date);
  }

  async getBillById(id) {
    return await this.billingModel.getBillById(id);
  }

  async softDeleteBill(id, deletedBy) {
    return await this.billingModel.softDeleteBill(id, deletedBy);
  }

  async updatePaidStatus(id, paidStatus) {
    return await this.billingModel.updatePaidStatus(id, paidStatus);
  }

  async totalSalesToday() {
    return await this.billingModel.totalSalesToday();
  }

  async getSalesReport(startDate, endDate) {
    return await this.billingModel.getSalesReport(startDate, endDate);
  }

  async getMonthlySales() {
    return await this.billingModel.getMonthlySales();
  }

  async getProfitSummary(period) {
    return await this.billingModel.getProfitSummary(period);
  }

  async addPartialPayment(billId, paymentDetails) {
    return await this.billingModel.addPartialPayment(billId, paymentDetails);
  }

  async getPartialPaymentHistory() {
    return await this.billingModel.getPartialPaymentHistory();
  }

  async getPaymentGroupedByCustomer() {
    return await this.billingModel.getPaymentGroupedByCustomer();
  }
}

module.exports = BillingService;
