async function describeCollection(db, collection) {
  const name = collection.collectionName;
  const [[metadata], count, indexes, documents] = await Promise.all([
    db.listCollections({ name }).toArray(),
    collection.countDocuments(),
    collection.indexes(),
    collection.find().sort({ name: 1 }).limit(20).toArray(),
  ]);
  return { name, count, indexes, documents, schema: metadata.options.validator.$jsonSchema };
}

module.exports = function databaseController(db, collections) {
  return async (_request, response) => {
    const collectionsInfo = await Promise.all(collections.map((collection) => describeCollection(db, collection)));
    response.json({ database: db.databaseName, collections: collectionsInfo });
  };
};
