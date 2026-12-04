const { Router } = require('express');
const { ObjectId } = require('mongodb');
const productController = require('../controllers/products');
const { validateProduct } = require('../models/product');

function readProduct(request, response, next) {
  const product = validateProduct(request.body);
  if (typeof product === 'string') return response.status(400).json({ message: product });
  request.product = product;
  next();
}

module.exports = function productRouter(products) {
  const router = Router();
  const controller = productController(products);

  router.param('id', (request, response, next, id) => {
    if (!/^[a-f0-9]{24}$/i.test(id)) {
      return response.status(400).json({ message: 'Enter a valid product ID.' });
    }
    request.productId = new ObjectId(id);
    next();
  });

  router.get('/', controller.list);
  router.get('/:id', controller.read);
  router.post('/', readProduct, controller.create);
  router.put('/:id', readProduct, controller.update);
  router.delete('/:id', controller.remove);

  return router;
};
