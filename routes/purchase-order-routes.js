const express = require('express');
const APIController = require('../common/api-handler');
const {
  validate,
  createPurchaseOrderSchema,
  updatePurchaseOrderSchema,
  idSchema
} = require('../validation/api-validation');

const router = express.Router();
const api = new APIController();

router.post(
  '/',
  validate(createPurchaseOrderSchema),
  api.createPurchaseOrder.bind(api)
);

router.get('/', api.getAllPurchaseOrders.bind(api));

router.patch(
  '/:id',
  validate(idSchema, 'params'),
  validate(updatePurchaseOrderSchema),
  api.updatePurchaseOrder.bind(api)
);

router.delete(
  '/:id',
  validate(idSchema, 'params'),
  api.deletePurchaseOrder.bind(api)
);

router.get(
  '/:id/items',
  validate(idSchema, 'params'),
  api.getPurchaseOrderItems.bind(api)
);

module.exports = router;
