# OWNPACE

OWNPACE is a streetwear catalog and product inventory application. React displays the catalog and management form, Express provides the products API, and MongoDB stores the records in the ownpace.products collection.

## Run locally in Visual Studio Code

1. Install Node.js 24 and MongoDB Community Server, then start MongoDB locally on port 27017.
2. In a VS Code terminal, use the following commands from the project folder.

   ```sh
   cd Server
   npm ci
   npm run seed
   npm start
   ```

3. In a second terminal, use the following commands from the project folder.

   ```sh
   cd client
   npm ci
   npm run dev
   ```

4. Open the URL shown by Vite and choose **Inventory**. Add a product, edit its stock or price, and use the confirmation prompt to delete it. The Shop section uses the same database records.

Set `MONGODB_URI` and `MONGODB_DB` in the server environment if your MongoDB instance uses a different URI or database name. Seeding is optional and inserts three sample products by SKU. Leave Express on port 8000 when using the supplied Vite configuration.

## Products API

| Method | Path | Successful result |
| --- | --- | --- |
| GET | `/api/products` | 200 with the list |
| GET | `/api/products/:id` | 200 with the product |
| POST | `/api/products` | 201 with the new product |
| PUT | `/api/products/:id` | 200 with the updated product |
| DELETE | `/api/products/:id` | 204 with an empty body |

POST and PUT accept JSON with `name`, `sku`, `category`, `price`, and `stock`. Prices are in Philippine pesos. Each SKU is unique, and stock is a nonnegative integer.

## Activity 1.3 database integration

- **Database dashboard** at `http://127.0.0.1:5173/database` displays documents, validators, and indexes read from MongoDB. It shows up to 20 documents per collection.
- **`ownpace.products`** stores the name, SKU, category, price in Philippine pesos, and integer stock. MongoDB enforces the document schema and a unique SKU index.
- **`ownpace.categories`** stores four supported category names under a unique name index. The inventory form loads its category choices from this collection. Products keep the category name used by Activity 1.2.
- **`Server/models`** initializes and validates collections. **`Server/controllers`** contains MongoDB operations, and **`Server/routes/products.js`** connects the product endpoints to their handlers.
- **Verification:** run `npm test` from `Server` with local MongoDB running. The test uses a temporary database. Run `npm run lint` and `npm run build` from `client` for frontend checks.
