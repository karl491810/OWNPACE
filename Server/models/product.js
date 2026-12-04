const { categoryNames } = require('./category');
const { validatedCollection } = require('./collections');

const skuPattern = '^[A-Z0-9][A-Z0-9-]{2,23}$';
const schema = {
  bsonType: 'object',
  required: ['name', 'sku', 'category', 'price', 'stock'],
  properties: {
    _id: { bsonType: 'objectId' },
    name: { bsonType: 'string', minLength: 1, maxLength: 80 },
    sku: { bsonType: 'string', pattern: skuPattern },
    category: { bsonType: 'string', enum: categoryNames },
    price: { bsonType: ['double', 'int', 'long'], minimum: 0.01, maximum: 999999.99 },
    stock: { bsonType: 'int', minimum: 0, maximum: 999999 },
  },
};

async function productCollection(db) {
  const products = await validatedCollection(db, 'products', schema);
  await products.createIndex({ sku: 1 }, { unique: true });
  return products;
}

function validateProduct(body) {
  const { name, sku, category, price, stock } = body ?? {};
  const productName = typeof name === 'string' ? name.trim() : '';
  const productSku = typeof sku === 'string' ? sku.trim().toUpperCase() : '';

  if (!productName || productName.length > 80) return 'Enter a product name of 1–80 characters.';
  if (!new RegExp(skuPattern).test(productSku)) return 'Enter a SKU of 3–24 letters, digits, or hyphens.';
  if (!categoryNames.includes(category)) return 'Choose a product category.';
  if (!Number.isFinite(price) || price < 0.01 || price > 999999.99) return 'Enter a price between 0.01 and 999,999.99.';
  if (!Number.isInteger(stock) || stock < 0 || stock > 999999) return 'Enter a whole stock quantity from 0 to 999,999.';

  return { name: productName, sku: productSku, category, price: Math.round(price * 100) / 100, stock };
}

module.exports = { productCollection, validateProduct };
