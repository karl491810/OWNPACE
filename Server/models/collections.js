async function validatedCollection(db, name, schema) {
  const options = { validator: { $jsonSchema: schema }, validationLevel: 'strict' };
  try {
    return await db.createCollection(name, options);
  } catch (error) {
    if (error.codeName !== 'NamespaceExists') throw error;
    await db.command({ collMod: name, ...options });
    return db.collection(name);
  }
}

module.exports = { validatedCollection };
