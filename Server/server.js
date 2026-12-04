const express = require('express');
const { MongoClient } = require('mongodb');
const productRouter = require('./routes/products');
const { productCollection } = require('./models/product');
const { categoryCollection } = require('./models/category');
const databaseController = require('./controllers/database');

const app = express();
const port = Number(process.env.PORT ?? 8000);
const database = process.env.MONGODB_DB ?? 'ownpace';
const mongo = new MongoClient(process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017', {
  serverSelectionTimeoutMS: 5000,
});
const db = mongo.db(database);

app.use(express.json());
app.get('/', (_request, response) => response.json({ service: 'OWNPACE API' }));
function registerRoutes(products, categories) {
  app.use('/api/products', productRouter(products));
  app.get('/api/categories', async (_request, response) => {
    response.json(await categories.find().sort({ name: 1 }).toArray());
  });
  app.get('/api/database', databaseController(db, [products, categories]));
}

function handleError(error, _request, response, _next) {
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: 'Enter valid JSON.' });
  }
  if (error.code === 11000) {
    return response.status(409).json({ message: 'That SKU is already in use.' });
  }
  console.error(error);
  response.status(500).json({ message: 'The inventory request could not be completed.' });
}

async function start() {
  await mongo.connect();
  const categories = await categoryCollection(db);
  const products = await productCollection(db);
  registerRoutes(products, categories);
  app.use(handleError);
  const server = app.listen(port, '127.0.0.1', () => {
    console.log(`MongoDB connected · ${database} (products, categories)`);
    console.log(`OWNPACE API running at http://127.0.0.1:${server.address().port}`);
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
