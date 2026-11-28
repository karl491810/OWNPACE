const { MongoClient } = require('mongodb');

const products = [
  { sku: 'OP-TEE-001', name: 'Everyday Box Tee', category: 'Tops', price: 890, stock: 32 },
  { sku: 'OP-HDY-002', name: 'After Hours Hoodie', category: 'Outerwear', price: 1890, stock: 14 },
  { sku: 'OP-CGO-003', name: 'Transit Cargo Pants', category: 'Bottoms', price: 1650, stock: 8 },
];

async function seed() {
  const mongo = new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017', {
    serverSelectionTimeoutMS: 5000,
  });
  try {
    const collection = mongo.db(process.env.MONGODB_DB ?? 'ownpace').collection('products');
    await collection.createIndex({ sku: 1 }, { unique: true });
    const result = await collection.bulkWrite(products.map((product) => ({
      updateOne: { filter: { sku: product.sku }, update: { $setOnInsert: product }, upsert: true },
    })));
    console.log(`Inserted ${result.upsertedCount} sample products.`);
  } finally {
    await mongo.close();
  }
}

seed().catch((error) => {
  console.error('Could not seed OWNPACE:', error.message);
  process.exitCode = 1;
});
