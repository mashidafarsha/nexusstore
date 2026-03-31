import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isDeleted: { $ne: true } }).populate('vendor', 'name vendorDetails');
  res.json(products);
});

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('vendor', 'name vendorDetails');

  if (product) {
    res.json(product);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Get vendor's products
// @route   GET /api/products/vendor/me
// @access  Private/Vendor
const getMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ vendor: req.user._id, isDeleted: { $ne: true } });
  res.json(products);
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Vendor
const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    price,
    description,
    category,
    countInStock,
    arModelUrl
  } = req.body;

  // Handle image: prioritize Cloudinary file path if available
  let imageUrl = 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&q=80&w=600';
  
  if (req.file && req.file.path) {
    imageUrl = req.file.path;
  } else if (req.body.imageUrl && req.body.imageUrl.trim() !== '') {
    imageUrl = req.body.imageUrl;
  }

  const product = new Product({
    name,
    price: Number(price),
    description,
    imageUrl,
    category,
    countInStock: Number(countInStock),
    arModelUrl,
    vendor: req.user._id,
  });

  const createdProduct = await product.save();
  res.status(201).json(createdProduct);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Vendor
const updateProduct = asyncHandler(async (req, res) => {
  const {
    name,
    price,
    description,
    imageUrl,
    category,
    countInStock,
    arModelUrl,
    status
  } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    // Check if the user is the owner or an admin
    if (product.vendor.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      res.status(401);
      throw new Error('Not authorized to update this product');
    }

    product.name = name || product.name;
    product.description = description || product.description;
    product.category = category || product.category;
    product.status = status || product.status;
    product.arModelUrl = arModelUrl || product.arModelUrl;

    // Type casting and validation
    if (price !== undefined) product.price = Number(price);
    if (countInStock !== undefined) product.countInStock = Number(countInStock);

    // Image update logic: prioritize Cloudinary path if a new file is uploaded
    if (req.file && req.file.path) {
      product.imageUrl = req.file.path;
    } else if (imageUrl !== undefined && imageUrl.trim() !== '') {
      product.imageUrl = imageUrl;
    }

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Vendor/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    if (product.vendor.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
      res.status(401);
      throw new Error('Not authorized to delete this product');
    }

    product.isDeleted = true;
    await product.save();
    res.json({ message: 'Product removed' });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Toggle Featured
// @route   PATCH /api/products/:id/featured
// @access  Private/Admin
const toggleFeatured = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    product.isFeatured = !product.isFeatured;
    await product.save();
    res.json({ message: `Product featured status: ${product.isFeatured}` });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

export {
  getProducts,
  getProductById,
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleFeatured
};
