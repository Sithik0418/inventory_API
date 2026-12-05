
const Product = require('../models/product-model');

class ProductService {
  constructor() {
    this.product = new Product();
  }

  // Get all products
  async getAllProducts() {
    return this.product.getAllProducts();
  }

  // Get products for inventory
  async getProductsForInventory() {
    return this.product.getProductsForInventory();
  }

  async getStockEvaluation() {
    return this.product.getStockEvaluation();
  }

  async getDeadStockProducts(days) {
    return this.product.getDeadStockProducts(days);
  }

  async lowStockProducts() {
    return this.product.lowStockProducts();
  }

  async totalProducts() {
    return this.product.totalProducts();
  }

  // Get product by ID
  async getProductById(id) {
    const product = await this.product.getProductById(id);

    if (!product) {
      throw new Error('Product not found');
    }

    return product;
  }

  // Add product
  async addProduct(productData) {
    return this.product.addProduct(productData);
  }

  // Update product
  async updateProduct(id, productData) {
    const existingProduct = await this.product.getProductById(id);

    if (!existingProduct) {
      throw new Error('Product not found');
    }

    return this.product.updateProduct(id, productData);
  }

  async deleteProduct(id) {
    const deleted = await this.product.deleteProduct(id);

    if (!deleted) {
      throw new Error('Product not found');
    }

    return { productId: id };
  }
}

module.exports = ProductService;
