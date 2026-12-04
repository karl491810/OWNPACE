const { validatedCollection } = require('./collections');

const categoryNames = ['Accessories', 'Bottoms', 'Outerwear', 'Tops'];
const schema = {
  bsonType: 'object',
  required: ['name'],
  properties: {
    _id: { bsonType: 'objectId' },
    name: { bsonType: 'string', enum: categoryNames },
  },
};

async function categoryCollection(db) {
  const categories = await validatedCollection(db, 'categories', schema);
  await categories.createIndex({ name: 1 }, { unique: true });
  await categories.bulkWrite(categoryNames.map((name) => ({
    updateOne: { filter: { name }, update: { $setOnInsert: { name } }, upsert: true },
  })));
  return categories;
}

module.exports = { categoryNames, categoryCollection };
