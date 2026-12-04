require('dotenv').config();

const express = require('express');
const cors = require('cors');

const userRoutes = require('./routes/user-routes');
const productRoutes = require('./routes/product-routes');
const billingRoutes = require('./routes/billing-routes');
const purchaseOrderRoutes = require('./routes/purchase-order-routes');
const dailyExpenseRoutes = require('./routes/daily-expense-routes');
const dashboard  = require('./routes/dashboard-routes')

const app = express();

app.use(cors());
app.use(express.json());

// Register routes
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/bills', billingRoutes);
app.use('/api/purchase-orders', purchaseOrderRoutes);
app.use('/api/daily-expenses', dailyExpenseRoutes);
app.use('/api/dashboard', dashboard);
app.use('/api', dashboard);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
