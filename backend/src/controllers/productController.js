const mongoose = require('mongoose');
const Product = require('../models/Product');
const { memoryStore } = require('../config/db');

const withDbTimeout = (promise, ms = 500) => {
  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error('DB operation timeout')), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeoutId));
};

// Default products array (Empty by default for real-time user entries)
const defaultProducts = [];

exports.getProducts = async (req, res) => {
  try {
    const { category, brand, search } = req.query;
    let products = [];

    if (mongoose.connection.readyState === 1) {
      try {
        let query = { approvedByAdmin: true };
        if (category) query.category = category;
        if (brand) query.brand = new RegExp(brand, 'i');
        if (search) query.name = new RegExp(search, 'i');

        products = await withDbTimeout(Product.find(query), 500);
      } catch (e) {
        products = [];
      }
    }

    if (!products || products.length === 0) {
      const memList = memoryStore.products && memoryStore.products.length > 0 ? memoryStore.products : defaultProducts;
      products = [...memList];
      if (category) products = products.filter(p => p.category === category);
      if (search) products = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || (p.description && p.description.toLowerCase().includes(search.toLowerCase())));
    }

    return res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    let product = null;

    if (mongoose.connection.readyState === 1) {
      try {
        product = await withDbTimeout(Product.findById(id), 500);
      } catch (e) {
        product = null;
      }
    }

    if (!product) {
      const memList = memoryStore.products && memoryStore.products.length > 0 ? memoryStore.products : defaultProducts;
      product = memList.find(p => String(p._id) === String(id));
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return res.json({ success: true, data: product });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { name, category, brand, description, suitableCrops, packSize, price, imageUrl, stockCount } = req.body;

    const prodData = {
      _id: `prod_${Date.now()}`,
      name,
      category,
      brand: brand || 'Generic',
      description: description || '',
      suitableCrops: Array.isArray(suitableCrops) ? suitableCrops : (suitableCrops ? suitableCrops.split(',') : []),
      packSize: packSize || 'Standard',
      price: Number(price) || 0,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&auto=format&fit=crop',
      shopId: req.user.id,
      stockCount: Number(stockCount) || 100,
      approvedByAdmin: true,
      isAvailable: true
    };

    let newProd = null;
    if (mongoose.connection.readyState === 1) {
      try {
        newProd = await withDbTimeout(Product.create(prodData), 500);
      } catch (e) {
        newProd = null;
      }
    }

    if (!newProd) {
      newProd = prodData;
      if (!memoryStore.products) memoryStore.products = [];
      memoryStore.products.push(newProd);
    }

    return res.status(201).json({ success: true, data: newProd });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
