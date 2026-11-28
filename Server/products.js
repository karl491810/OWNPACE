const { Router } = require('express');
const { ObjectId } = require('mongodb');

const categories = ['Tops', 'Outerwear', 'Bottoms', 'Accessories'];

function validateProduct(body) {
  const { name, sku, category, price, stock } = body ?? {};
  const productName = typeof name === 'string' ? name.trim() : '';
  const productSku = typeof sku === 'string' ? sku.trim().toUpperCase() : '';

  if (!productName || productName.length > 80) return 'Enter a product name of 1–80 characters.';
  if (!/^[A-Z0-9][A-Z0-9-]{2,23}$/.test(productSku)) return 'Enter a SKU of 3–24 letters, digits, or hyphens.';
  if (!categories.includes(category)) return 'Choose a product category.';
  if (!Number.isFinite(price) || price < 0.01 || price > 999999.99) return 'Enter a price between 0.01 and 999,999.99.';
  if (!Number.isInteger(stock) || stock < 0 || stock > 999999) return 'Enter a whole stock quantity from 0 to 999,999.';

  return { name: productName, sku: productSku, category, price: Math.round(price * 100) / 100, stock };
}

module.exports = function products(collection) {
  const router = Router();

  router.param('id', (request, response, next, id) => {
    if (!/^[a-f0-9]{24}$/i.test(id)) {
      return response.status(400).json({ message: 'Enter a valid product ID.' });
    }
    request.productId = new ObjectId(id);
    next();
  });

  function readProduct(request, response, next) {
    const product = validateProduct(request.body);
    if (typeof product === 'string') return response.status(400).json({ message: product });
    request.product = product;
    next();
  }

  const missing = (response) => response.status(404).json({ message: 'Product not found.' });

  router.get('/', async (_request, response) => {
    response.json(await collection.find().sort({ name: 1, sku: 1 }).toArray());
  });

  router.get('/:id', async (request, response) => {
    const product = await collection.findOne({ _id: request.productId });
    if (!product) return missing(response);
    response.json(product);
  });

  router.post('/', readProduct, async (request, response) => {
    const result = await collection.insertOne(request.product);
    response.location(`/api/products/${result.insertedId}`);
    response.status(201).json({ ...request.product, _id: result.insertedId });
  });

  router.put('/:id', readProduct, async (request, response) => {
    const product = await collection.findOneAndUpdate(
      { _id: request.productId },
      { $set: request.product },
      { returnDocument: 'after' },
    );
    if (!product) return missing(response);
    response.json(product);
  });

  router.delete('/:id', async (request, response) => {
    const result = await collection.deleteOne({ _id: request.productId });
    if (!result.deletedCount) return missing(response);
    response.status(204).end();
  });

  return router;
};
