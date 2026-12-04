const missing = (response) => response.status(404).json({ message: 'Product not found.' });

module.exports = function productController(products) {
  return {
    async list(_request, response) {
      response.json(await products.find().sort({ name: 1, sku: 1 }).toArray());
    },

    async read(request, response) {
      const product = await products.findOne({ _id: request.productId });
      if (!product) return missing(response);
      response.json(product);
    },

    async create(request, response) {
      const { insertedId } = await products.insertOne(request.product);
      response.location(`/api/products/${insertedId}`);
      response.status(201).json({ ...request.product, _id: insertedId });
    },

    async update(request, response) {
      const product = await products.findOneAndUpdate(
        { _id: request.productId },
        { $set: request.product },
        { returnDocument: 'after' },
      );
      if (!product) return missing(response);
      response.json(product);
    },

    async remove(request, response) {
      const { deletedCount } = await products.deleteOne({ _id: request.productId });
      if (!deletedCount) return missing(response);
      response.status(204).end();
    },
  };
};
