const express = require('express');
const { MongoClient } = require('mongodb');
const products = require('./products');

const app = express();
const port = Number(process.env.PORT ?? 8000);
const database = process.env.MONGODB_DB ?? 'ownpace';
const mongo = new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017', {
  serverSelectionTimeoutMS: 5000,
});
const collection = mongo.db(database).collection('products');

app.use(express.json());
app.get('/', (_request, response) => response.json({ service: 'OWNPACE API' }));
app.use('/api/products', products(collection));

app.use((error, _request, response, _next) => {
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: 'Enter valid JSON.' });
  }
  if (error.code === 11000) {
    return response.status(409).json({ message: 'That SKU is already in use.' });
  }
  console.error(error);
  response.status(500).json({ message: 'The inventory request could not be completed.' });
});

async function start() {
  await mongo.connect();
  await collection.createIndex({ sku: 1 }, { unique: true });
  const server = app.listen(port, '127.0.0.1', () => {
    console.log(`MongoDB connected · ${database}.products`);
    console.log(`OWNPACE API running at http://127.0.0.1:${port}`);
  });
  server.on('error', async (error) => {
    console.error(error.message);
    await mongo.close();
    process.exitCode = 1;
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => server.close(() => void mongo.close()));
  }
}

start().catch(async (error) => {
  console.error('Could not start OWNPACE:', error.message);
  await mongo.close();
  process.exitCode = 1;
});
