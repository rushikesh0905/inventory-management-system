const productService = require("../services/product.service");

// CREATE PRODUCT
const createProduct = async (req, res) => {
  try {
    const product = await productService.createProduct(req.body);

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET PRODUCTS
const getProducts = async (req, res) => {
  try {
    let { page = 1, limit = 10, name, category, serialNumber } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);

    const { products, total } = await productService.getProducts({
      page,
      limit,
      name,
      category,
      serialNumber,
    });

    // FIXED — include minStock and assetType
    const response = products.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      serialNumber: p.serialNumber,
      quantity: p.quantity,
      allocated: p.allocated,
      available: p.available,
      status: p.status,
      minStock: p.minStock,       // ADDED
      assetType: p.assetType,     // ADDED
      purchaseDate: p.purchaseDate,
      createdAt: p.createdAt,
    }));

    res.json({
      success: true,
      data: response,
      pagination: {
        totalRecords: total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
        limit,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ALLOCATE PRODUCT
const allocateProductToEmployee = async (req, res) => {
  try {
    const result = await productService.allocateProductToEmployee(req.body);

    res.json({
      success: true,
      message: "Product allocated successfully",
      data: {
        ...result,
        available: result.quantity - result.allocated,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const updated = await productService.updateProduct(
      req.params.id,
      req.body
    );

    res.json({
      success: true,
      message: "Product updated successfully",
      data: updated,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required",
      });
    }

    await productService.deleteProduct(id);

    res.json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ARCHIVE PRODUCT
const archiveProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productService.archiveProduct(id);

    res.json({
      success: true,
      message: "Product archived successfully",
      data: product,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET LOW STOCK PRODUCTS
const getLowStockProducts = async (req, res) => {
  try {
    const products = await productService.getLowStockProducts();

    res.json({
      success: true,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// RETURN PRODUCT
const returnProductFromEmployee = async (req, res) => {
  try {
    const data = await productService.returnProductFromEmployee(req.body);

    res.json({
      success: true,
      data,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
  archiveProduct,
  getLowStockProducts,
  allocateProductToEmployee,
  returnProductFromEmployee,
};