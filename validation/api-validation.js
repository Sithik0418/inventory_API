
const Joi = require('joi');

// User validation
const userSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  mail: Joi.string().trim().email().max(255).required(),
  password: Joi.string().trim().min(6).max(100).required(),
  role: Joi.alternatives()
    .try(Joi.number().valid(1, 2), Joi.string().valid('1', '2'))
    .required(),
  mobileNumber: Joi.string()
    .pattern(/^[0-9+()\-\s]{7,15}$/)
    .allow(null, '')
    .optional()
});

const updateUserSchema = userSchema.fork(['password'], (schema) =>
  schema.optional()
);

const quantitySchema = Joi.number()
  .custom((value, helpers) => {
    const thousandths = value * 1000;
    if (Math.abs(thousandths - Math.round(thousandths)) > 1e-8) {
      return helpers.error('number.precision');
    }

    return value;
  })
  .messages({
    'number.precision': '{{#label}} must have at most 3 decimal places'
  });

const moneySchema = Joi.number()
  .custom((value, helpers) => {
    const cents = value * 100;
    if (Math.abs(cents - Math.round(cents)) > 1e-8) {
      return helpers.error('number.precision');
    }

    return value;
  })
  .messages({
    'number.precision': '{{#label}} must have at most 2 decimal places'
  });

// Product validation
const productSchema = Joi.object({
  name: Joi.string().trim().min(1).max(150).required(),
  count: quantitySchema.min(0).required(),
  category: Joi.string().trim().min(1).max(150).required(),
  unit: Joi.string().trim().min(1).max(150).required(),
  buyPrice: Joi.number().precision(2).min(0).required(),
  sellPrice: Joi.number().precision(2).min(0).required()
});

// ID validation
const idSchema = Joi.object({
  id: Joi.number().integer().positive().required()
});

// Reusable validation middleware
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      convert: true,
      stripUnknown: true
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: error.details.map(detail => detail.message)
      });
    }

    req[property] = value;
    next();
  };
};

const createBillSchema = Joi.object({
  userId: Joi.number().integer().positive().required(),

  isTaxApplied: Joi.boolean().required(),

  taxAppliedPercent: Joi.number()
    .min(0)
    .max(100)
    .when("isTaxApplied", {
      is: true,
      then: Joi.required(),
      otherwise: Joi.optional(),
    }),

  paidStatus: Joi.number().integer().valid(1, 2).optional(),
  paid_status: Joi.number().integer().valid(1, 2).optional(),
  customer_name: Joi.string().trim().min(1).max(150).required(),
  customer_mobile: Joi.string()
    .trim()
    .pattern(/^[0-9+()\-\s]{7,15}$/)
    .required(),
  payment_mode: Joi.string().trim().min(1).max(50).optional(),
  is_partial: Joi.number().integer().valid(0, 1).default(0),
  discount: moneySchema.min(0).max(99999999999.99).default(0),

  products: Joi.array()
    .items(
      Joi.object({
        id: Joi.number().integer().positive().required(),

        count: quantitySchema.positive().required(),

        unitPrice: Joi.number().precision(2).min(0).required(),
      })
    )
    .min(1)
    .required(),
});

const createPurchaseOrderSchema = Joi.object({
  products: Joi.array()
    .items(
      Joi.object({
        product_name: Joi.string().trim().min(1).max(255).required(),
        product_quantity: quantitySchema
          .positive()
          .max(9999999999.999)
          .required(),
        product_unit: Joi.string().trim().min(1).max(100).required(),
        product_rate: moneySchema.min(0).max(99999999999.99).required()
      })
    )
    .min(1)
    .required(),
  is_tax_applied: Joi.boolean().default(false),
  tax_percent: moneySchema
    .min(0)
    .max(100)
    .when('is_tax_applied', {
      is: true,
      then: Joi.required(),
      otherwise: Joi.optional().default(0)
    }),
  tax_amount: moneySchema
    .min(0)
    .max(99999999999.99)
    .when('is_tax_applied', {
      is: true,
      then: Joi.required(),
      otherwise: Joi.optional().default(0)
    }),
  sub_total: moneySchema.min(0).max(99999999999.99).required(),
  total_amount: moneySchema.min(0).max(99999999999.99).required(),
  updated_by: Joi.string().trim().min(1).max(255).required()
});

const purchaseOrderProductSchema = Joi.object({
  product_name: Joi.string().trim().min(1).max(255).required(),
  product_quantity: quantitySchema
    .positive()
    .max(9999999999.999)
    .required(),
  product_unit: Joi.string().trim().min(1).max(100).required(),
  product_rate: moneySchema.min(0).max(99999999999.99).required(),
  product_amount: moneySchema.min(0).max(99999999999.99).optional()
});

const updatePurchaseOrderSchema = Joi.object({
  products: Joi.array().items(purchaseOrderProductSchema).min(1).optional(),
  is_tax_applied: Joi.boolean(),
  tax_percent: moneySchema
    .min(0)
    .max(100)
    .when('is_tax_applied', {
      is: true,
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
  tax_amount: moneySchema
    .min(0)
    .max(99999999999.99)
    .when('is_tax_applied', {
      is: true,
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
  sub_total: moneySchema.min(0).max(99999999999.99),
  total_amount: moneySchema.min(0).max(99999999999.99),
  updated_by: Joi.string().trim().min(1).max(255)
})
  .min(1)
  .messages({
    'object.min': 'At least one purchase order field must be provided'
  });

const getBillByIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

const updatePaidStatusSchema = Joi.object({
  paid_status: Joi.number().integer().valid(1, 2).required(),
});

const partialPaymentSchema = Joi.object({
  paymentDetails: Joi.array()
    .items(
      Joi.object({
        amount: Joi.number().precision(2).greater(0).required(),
        is_paid: Joi.number().integer().valid(0, 1),
        isPaid: Joi.number().integer().valid(0, 1),
        payType: Joi.string().trim().min(1).max(50).required(),
      }).or("is_paid", "isPaid")
    )
    .min(1)
    .required(),
});

const salesReportDateSchema = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .custom((value, helpers) => {
    const parsedDate = new Date(`${value}T00:00:00.000Z`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== value
    ) {
      return helpers.error('date.invalid');
    }

    return value;
  })
  .messages({
    'string.pattern.base': '{{#label}} must use YYYY-MM-DD format',
    'date.invalid': '{{#label}} must be a valid calendar date'
  });

const salesReportSchema = Joi.object({
  startDate: salesReportDateSchema.required(),
  endDate: salesReportDateSchema.required()
}).custom((dates, helpers) => {
  if (dates.startDate > dates.endDate) {
    return helpers.error('date.range');
  }

  return dates;
}).messages({
  'date.range': '"startDate" must be on or before "endDate"'
});

const deadStockQuerySchema = Joi.object({
  days: Joi.number().integer().positive().default(30)
});

const profitSummaryQuerySchema = Joi.object({
  period: Joi.string().valid('today', 'month', 'year').default('today')
});

const dailyBillReportQuerySchema = Joi.object({
  date: salesReportDateSchema.required()
});

const dailyExpenseAmountSchema = Joi.number()
  .custom((value, helpers) => {
    const cents = value * 100;
    if (Math.abs(cents - Math.round(cents)) > 1e-8) {
      return helpers.error('number.precision');
    }

    return value;
  })
  .greater(0)
  .max(99999999.99)
  .messages({
    'number.precision': '"amount" must have at most 2 decimal places'
  });

const dailyExpenseSchema = Joi.object({
  date: salesReportDateSchema.required(),
  category: Joi.string().trim().min(1).max(150).required(),
  comments: Joi.string().max(16000).allow(null).optional(),
  amount: dailyExpenseAmountSchema.required()
});

const dailyExpensePatchSchema = Joi.object({
  date: salesReportDateSchema.optional(),
  category: Joi.string().trim().min(1).max(150).optional(),
  comments: Joi.string().max(16000).allow(null).optional(),
  amount: dailyExpenseAmountSchema.optional()
}).or('date', 'category', 'comments', 'amount');

const dailyExpenseQuerySchema = Joi.object({
  date: salesReportDateSchema.optional()
});

module.exports = {
  userSchema,
  updateUserSchema,
  productSchema,
  idSchema,
  validate,
  createBillSchema,
  createPurchaseOrderSchema,
  updatePurchaseOrderSchema,
  getBillByIdSchema,
  updatePaidStatusSchema,
  partialPaymentSchema,
  salesReportSchema,
  deadStockQuerySchema,
  profitSummaryQuerySchema,
  dailyBillReportQuerySchema,
  dailyExpenseSchema,
  dailyExpensePatchSchema,
  dailyExpenseQuerySchema
};
