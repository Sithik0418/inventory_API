
const UserService = require('../service/user');
const ProductService = require('../service/product');
const BillingService = require('../service/billing');
const PurchaseOrderService = require('../service/purchase-order');
const  DashboardService = require('../service/dashboard');
const { sendResponse } = require('../common/common');

class APIController {
  constructor() {
    this.userService = new UserService();
    this.dashboardService = new DashboardService();
    this.productService = new ProductService();
    this.billingService = new BillingService();
    this.purchaseOrderService = new PurchaseOrderService();
  }

  // ================= USER APIs =================

  async addUser(req, res) {
    try {
      const user = await this.userService.addUser(req.body);

      return sendResponse(res, 201, true, 'User created successfully', user);
    } catch (error) {
      console.error(error);

      if (error.code === 'ER_DUP_ENTRY') {
        return sendResponse(res, 409, false, 'Email already exists' );
      }

      return sendResponse(
        res, 500, false, 'Failed to create user'
      );
    }
  }

  async updateUser(req, res) {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return sendResponse(res, 400, false, 'Invalid user ID');
      }

      const user = await this.userService.updateUser(id, req.body);

      return sendResponse(
        res, 200, true, 'User updated successfully', user
      );
    } catch (error) {
      console.error(error);

      if (error.message === 'User not found') {
        return sendResponse(res, 404, false, error.message);
      }

      if (error.code === 'ER_DUP_ENTRY') {
        return sendResponse(res, 409, false, 'Email already exists');
      }

      return sendResponse(res, 500, false, 'Failed to update user');
    }
  }

  async getUsers(req, res) {
    try {
      const users = await this.userService.getAllUsers();

      return sendResponse(
        res, 200, true, users, 'Users fetched successfully'
      );
    } catch (error) {
      console.error(error);

      return sendResponse(res, 500, false, 'Failed to fetch users');
    }
  }

  async getUserById(req, res) {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return sendResponse(res, 400, false, 'Invalid user ID');
      }

      const user = await this.userService.getUserById(id);

      return sendResponse(
        res, 200, true, user, 'User fetched successfully'
      );
    } catch (error) {
      console.error(error);

      if (error.message === 'User not found') {
        return sendResponse(res, 404, false, error.message);
      }

      return sendResponse(res, 500, false, 'Failed to fetch user');
    }
  }

  async login(req, res, next) {
    try {
      const { email, password, roleId } = req.body;

      const result = await this.userService.login(email, password, roleId);

      return res.status(200).json({
        success: true,
        message: "Login successful",
        data: {
          jwtToken: result.jwtToken,
          user: result.user,
        },
      });
    } catch (error) {
      console.error(error);

      if (error.message === "Invalid email or password") {
        return sendResponse(res, 401, false, error.message);
      }

      if (error.message === "Role mismatch") {
        return sendResponse(res, 403, false, "Access denied: role does not match");
      }

      return sendResponse(res, 500, false, "Login failed");
    }
  }

  // ================= PRODUCT APIs =================

  async addProduct(req, res) {
    try {
      const product = await this.productService.addProduct(req.body);

      return sendResponse(
        res, 201, true, 'Product created successfully', product
      );
    } catch (error) {
      console.error(error);

      return sendResponse(res, 500, false, 'Failed to create product');
    }
  }

  async updateProduct(req, res) {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return sendResponse(res, 400, false, 'Invalid product ID');
      }

      const product = await this.productService.updateProduct(
        id,
        req.body
      );

      return sendResponse(
        res, 200, true, 'Product updated successfully', product
      );
    } catch (error) {
      console.error(error);

      if (error.message === 'Product not found') {
        return sendResponse(res, 404, false, error.message);
      }

      return sendResponse(res, 500, false, 'Failed to update product');
    }
  }

  async deleteProduct(req, res) {
    try {
      const id = Number(req.params.id);
      const result = await this.productService.deleteProduct(id);

      return sendResponse(
        res, 200, true, 'Product deleted successfully', result
      );
    } catch (error) {
      console.error(error);

      if (error.message === 'Product not found') {
        return sendResponse(res, 404, false, error.message);
      }

      if (error.code === 'ER_ROW_IS_REFERENCED_2') {
        return sendResponse(
          res, 409, false, 'Cannot delete product because it is used in existing bills'
        );
      }

      return sendResponse(res, 500, false, 'Failed to delete product');
    }
  }

  async getProductsForInventory(req, res) {
    try {
      const products = await this.productService.getProductsForInventory();

      return sendResponse(
        res, 200, true, products, 'Products for inventory fetched successfully'
      );
    } catch (error) {
      console.error(error);

      return sendResponse(res, 500, false, 'Failed to fetch products for inventory');
    }
  }

  async getStockEvaluation(req, res) {
    try {
      const evaluation = await this.productService.getStockEvaluation();

      return sendResponse(
        res, 200, true, evaluation, 'Stock evaluation fetched successfully'
      );
    } catch (error) {
      console.error(error);

      return sendResponse(res, 500, false, 'Failed to fetch stock evaluation');
    }
  }

  async getDeadStockProducts(req, res) {
    try {
      const days = Number(req.query.days ?? 30);
      const products = await this.productService.getDeadStockProducts(days);

      return sendResponse(
        res, 200, true, products, 'Dead stock products fetched successfully'
      );
    } catch (error) {
      console.error(error);

      return sendResponse(res, 500, false, 'Failed to fetch dead stock products');
    }
  }

  async getOverall(req, res) {
    try {
      const overallData = await this.dashboardService.getOverall(); 

      return sendResponse(
        res, 200, true, overallData, 'Overall data fetched successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to fetch overall data');
    }
  }

  async getSalesReport(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const report = await this.dashboardService.getSalesReport(
        startDate,
        endDate
      );

      return sendResponse(
        res, 200, true, report, 'Sales report fetched successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to fetch sales report');
    }
  }

  async getMonthlySales(req, res) {
    try {
      const monthlySales = await this.dashboardService.getMonthlySales();

      return sendResponse(
        res, 200, true, monthlySales, 'Monthly sales fetched successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to fetch monthly sales');
    }
  }

  async getProfitSummary(req, res) {
    try {
      const period = req.query.period ?? 'today';
      const summary = await this.dashboardService.getProfitSummary(period);

      return sendResponse(
        res, 200, true, summary, 'Profit summary fetched successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to fetch profit summary');
    }
  }

  async getDailyBillReport(req, res) {
    try {
      const bills = await this.billingService.getBillsForDate(req.query.date);

      return sendResponse(
        res,
        200,
        true,
        { date: req.query.date, bills },
        'Daily bill report fetched successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to fetch daily bill report');
    }
  }

  async getProducts(req, res) {
    try {
      const products = await this.productService.getAllProducts();

      return sendResponse(
        res, 200, true, products, 'Products fetched successfully'
      );
    } catch (error) {
      console.error(error);

      return sendResponse(res, 500, false, 'Failed to fetch products');
    }
  }

  async getProductById(req, res) {
    try {
      const id = Number(req.params.id);

      if (!Number.isSafeInteger(id) || id <= 0) {
        return sendResponse(res, 400, false, 'Invalid product ID');
      }

      const product = await this.productService.getProductById(id);

      return sendResponse(
        res, 200, true, product, 'Product fetched successfully'
      );
    } catch (error) {
      console.error(error);

      if (error.message === 'Product not found') {
        return sendResponse(res, 404, false, error.message);
      }

      return sendResponse(res, 500, false, 'Failed to fetch product');
    }
  }

  async createBill(req, res, next) {
    try {
      const { userId, products, isTaxApplied, taxAppliedPercent, paidStatus, paid_status, customer_name, customer_mobile, payment_mode, is_partial, discount } =
        req.body;

      const result = await this.billingService.createBill(
        userId,
        products,
        isTaxApplied,
        taxAppliedPercent,
        paidStatus ?? paid_status,
        customer_name,
        customer_mobile,
        payment_mode,
        is_partial,
        discount
      );

      return res.status(201).json({
        success: true,
        message: "Bill created successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async addPartialPayment(req, res, next) {
    try {
      const result = await this.billingService.addPartialPayment(
        req.params.id,
        req.body.paymentDetails
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Bill not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Partial payment added successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPaymentGroupedByCustomer(req, res, next) {
    try {
      const result = await this.billingService.getPaymentGroupedByCustomer();

      return res.status(200).json({
        success: true,
        message: "Remaining payments retrieved successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPartialPaymentHistory(req, res, next) {
    try {
      const result = await this.billingService.getPartialPaymentHistory();

      return res.status(200).json({
        success: true,
        message: "Partial payment history retrieved successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllBills(req, res, next) {
    try {
      const result = await this.billingService.getAllBills();

      return res.status(200).json({
        success: true,
        message: "Bills retrieved successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getBillById(req, res, next) {
    try {
      const { id } = req.params;

      const result = await this.billingService.getBillById(id);

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Bill not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Bill retrieved successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteBill(req, res, next) {
    try {
      const result = await this.billingService.softDeleteBill(
        req.params.id,
        req.user.id
      );

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Bill not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Bill deleted and inventory restocked successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async createPurchaseOrder(req, res) {
    try {
      const result = await this.purchaseOrderService.createPurchaseOrder(req.body);

      return sendResponse(
        res,
        201,
        true,
        result,
        'Purchase order created successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to create purchase order');
    }
  }

  async getAllPurchaseOrders(req, res) {
    try {
      const result = await this.purchaseOrderService.getAllPurchaseOrders();

      return sendResponse(
        res,
        200,
        true,
        result,
        'Purchase orders retrieved successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to retrieve purchase orders');
    }
  }

  async updatePurchaseOrder(req, res) {
    try {
      const result = await this.purchaseOrderService.updatePurchaseOrder(
        req.params.id,
        req.body
      );

      if (!result) {
        return sendResponse(res, 404, false, 'Purchase order not found');
      }

      return sendResponse(
        res,
        200,
        true,
        result,
        'Purchase order updated successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to update purchase order');
    }
  }

  async deletePurchaseOrder(req, res) {
    try {
      const deleted = await this.purchaseOrderService.deletePurchaseOrder(
        req.params.id
      );

      if (!deleted) {
        return sendResponse(res, 404, false, 'Purchase order not found');
      }

      return sendResponse(
        res,
        200,
        true,
        { id: Number(req.params.id) },
        'Purchase order deleted successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to delete purchase order');
    }
  }

  async getPurchaseOrderItems(req, res) {
    try {
      const result = await this.purchaseOrderService.getPurchaseOrderItems(
        req.params.id
      );

      if (result === null) {
        return sendResponse(res, 404, false, 'Purchase order not found');
      }

      return sendResponse(
        res,
        200,
        true,
        result,
        'Purchase order items retrieved successfully'
      );
    } catch (error) {
      console.error(error);
      return sendResponse(res, 500, false, 'Failed to retrieve purchase order items');
    }
  }

  async updatePaidStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { paid_status } = req.body;

      const result = await this.billingService.updatePaidStatus(id, paid_status);

      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Bill not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Payment status updated successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = APIController;
