const assert = require('node:assert/strict');
const { once } = require('node:events');
const { fork } = require('node:child_process');
const { test } = require('node:test');
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017';

test('upgrades existing products and enforces the model in MongoDB', async (t) => {
  const database = `ownpace_test_${process.pid}`;
  const mongo = await new MongoClient(uri, { serverSelectionTimeoutMS: 3000 }).connect();
  const db = mongo.db(database);
  const products = db.collection('products');
  let server;
  t.after(async () => {
    if (server && server.exitCode === null) {
      server.kill();
      await once(server, 'exit');
    }
    try { await db.dropDatabase(); } finally { await mongo.close(); }
  });

  const legacy = { name: 'Legacy Tee', sku: 'OP-OLD-001', category: 'Tops', price: 850, stock: 11 };
  const { insertedId } = await products.insertOne(legacy);
  await products.createIndex({ sku: 1 }, { unique: true });
  server = fork(require.resolve('../server'), {
    env: { ...process.env, PORT: '0', MONGODB_URI: uri, MONGODB_DB: database },
    silent: true,
  });
  const base = await new Promise((resolve, reject) => {
    server.once('exit', (code) => reject(new Error(`Server exited (${code}).`)));
    server.stderr.on('data', (chunk) => process.stderr.write(chunk));
    server.stdout.on('data', (chunk) => {
      const address = chunk.toString().match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      if (address) resolve(address);
    });
  });

  async function request(path, status, method = 'GET', body) {
    const response = await fetch(base + '/api/' + path, {
      method,
      ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    assert.equal(response.status, status, `${method} ${path}`);
    return status === 204 ? null : response.json();
  }

  const categories = await request('categories', 200);
  assert.deepEqual(categories.map(({ name }) => name), ['Accessories', 'Bottoms', 'Outerwear', 'Tops']);
  assert.equal(await db.collection('categories').countDocuments(), 4);
  const overview = await request('database', 200);
  assert.deepEqual(overview.collections.map(({ name }) => name), ['products', 'categories']);
  assert.equal(overview.collections[0].count, 1);
  assert.equal(overview.collections[0].schema.properties.stock.bsonType, 'int');
  assert.ok(overview.collections[0].indexes.find((index) => index.name === 'sku_1' && index.unique));
  assert.equal((await request('products/' + insertedId, 200)).name, legacy.name);
  assert.equal((await request('products', 200)).length, 1);

  const cap = { name: 'Studio Canvas Cap', sku: 'op-cap-004', category: 'Accessories', price: 650.75, stock: 18 };
  const created = await request('products', 201, 'POST', cap);
  assert.equal(created.sku, 'OP-CAP-004');
  assert.equal((await request('products/' + created._id, 200)).stock, 18);
  await request('products', 409, 'POST', cap);
  await request('products', 400, 'POST', { ...cap, stock: -1 });
  await request('products', 400, 'POST', { ...cap, category: 'Invalid' });
  await request('products/invalid', 400);
  assert.equal((await request('products/' + created._id, 200, 'PUT', { ...cap, stock: 24 })).stock, 24);
  assert.equal((await products.findOne({ sku: 'OP-CAP-004' })).stock, 24);
  await assert.rejects(products.insertOne({ ...legacy, sku: 'OP-INVALID', stock: -1 }), { code: 121 });
  await assert.rejects(products.insertOne({ ...legacy, sku: 'OP-INVALID', category: 'Invalid' }), { code: 121 });
  await assert.rejects(db.collection('categories').insertOne({ name: 'Tops' }), { code: 11000 });
  await request('products/' + created._id, 204, 'DELETE');
  await request('products/' + created._id, 404);
  assert.equal(await products.countDocuments(), 1);
});
