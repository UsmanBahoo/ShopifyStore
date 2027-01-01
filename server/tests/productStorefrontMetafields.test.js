const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const MetaField = require("../model/MetaField");
const Product = require("../model/Product");
const { getProductById } = require("../controllers/productController");

const originalFindOne = Product.findOne;
const originalMetaFieldFind = MetaField.find;

afterEach(() => {
  Product.findOne = originalFindOne;
  MetaField.find = originalMetaFieldFind;
});

test("public product details include only storefront-enabled metafield definitions", async () => {
  const storeId = new mongoose.Types.ObjectId();
  const productId = new mongoose.Types.ObjectId();
  const product = {
    toObject: () => ({
      _id: productId,
      title: "Test product",
      metafields: {
        ingredients: "Argan oil",
        material: "Cotton",
        notes: "Internal note",
      },
    }),
  };
  Product.findOne = (filter) => {
    assert.deepEqual(filter, { _id: productId.toString(), storeId });
    return {
      populate: async () => product,
    };
  };
  MetaField.find = async (filter) => {
    assert.deepEqual(filter, { storeId });
    return [
      {
        _id: "enabled",
        name: "Product details",
        options: { storefront: true },
        fields: [{ key: "material", label: "Material", type: "Single line text" }],
      },
      {
        _id: "private",
        name: "Internal notes",
        options: { storefrontApi: false },
        fields: [{ key: "notes", label: "Notes", type: "Multi-line text" }],
      },
    ];
  };

  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  await getProductById(
    { params: { id: productId.toString() }, store: { _id: storeId } },
    response,
  );

  assert.equal(response.statusCode, 200);
  assert.deepEqual(
    response.body.metafieldDefinitions.map(({ name }) => name),
    ["Product details"],
  );
  assert.equal(response.body.metafields.material, "Cotton");
  assert.deepEqual(Object.keys(response.body.metafields), ["material"]);
});
