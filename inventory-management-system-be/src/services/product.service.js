const prisma = require("../config/prisma");

// CREATE PRODUCT
const createProduct = async (data) => {
  const {
    name,
    categoryId,
    quantity,
    minStock,
    serialNumber,
    purchaseDate,
    assetType,
  } = data;

  if (!categoryId || typeof categoryId !== "string") {
    throw new Error("Valid categoryId (UUID) is required");
  }

  return prisma.product.create({
    data: {
      name,
      categoryId,
      quantity: Number(quantity),
      minStock: minStock ? Number(minStock) : 0,
      serialNumber,
      assetType: assetType || "HARDWARE", //Added
      allocated: 0,
      purchaseDate: purchaseDate ? new Date(purchaseDate) : null
    }
  });
};

// GET PRODUCTS
const getProducts = async ({ page, limit, name, category, serialNumber }) => {
  const skip = (page - 1) * limit;

  const where = {
    isDeleted: false,
    AND: [
      name && { name: { contains: name, mode: "insensitive" } },
      serialNumber && {
        serialNumber: { contains: serialNumber, mode: "insensitive" }
      },
      category && {
        category: {
          name: { contains: category, mode: "insensitive" }
        }
      }
    ].filter(Boolean)
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      include: { category: true },
      orderBy: { createdAt: "desc" }
    }),
    prisma.product.count({ where })
  ]);

  const updatedProducts = products.map(product => {
    const available = product.quantity - product.allocated;

    let status = "Available";

    if (available <= 0) {
      status = "Out of Stock";
    } else if (available <= product.minStock) {
      status = "Low Stock";
    }

    return {
      ...product,
      available,
      status
    };
  });

  return { products: updatedProducts, total };
};

// UPDATE PRODUCT
const updateProduct = async (id, data) => {
  if (!id) throw new Error("Product ID is required");

  const updateData = {};

  if (data.name !== undefined) updateData.name = data.name;
  if (data.serialNumber !== undefined)
    updateData.serialNumber = data.serialNumber;

  if (data.categoryId !== undefined) {
    if (typeof data.categoryId !== "string") {
      throw new Error("Invalid categoryId");
    }
    updateData.categoryId = data.categoryId;
  }

  if (data.quantity !== undefined)
    updateData.quantity = Number(data.quantity);

  if (data.minStock !== undefined)
    updateData.minStock = Number(data.minStock);

  if (data.purchaseDate !== undefined)
    updateData.purchaseDate = new Date(data.purchaseDate);

  //  ADD THIS 
  if (data.assetType !== undefined) updateData.assetType = data.assetType;

  if (Object.keys(updateData).length === 0) {
    throw new Error("No valid fields to update");
  }

  return prisma.product.update({
    where: { id },
    data: updateData
  });
};

//  ALLOCATE PRODUCT
const allocateProductToEmployee = async (data) => {
  const { employeeId, productId, quantity = 1 } = data;

  if (!employeeId || !productId) {
    throw new Error("employeeId and productId are required");
  }

  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: productId },
    });

    if (!product) throw new Error("Product not found");

    const available = product.quantity - product.allocated;

    if (available < quantity) {
      throw new Error("Not enough stock available");
    }

    // create employee asset entries
    for (let i = 0; i < quantity; i++) {
      await tx.employeeAsset.create({
        data: {
          employeeId,
          productId,
        },
      });
    }

    // update allocated
    const updatedProduct = await tx.product.update({
      where: { id: productId },
      data: {
        allocated: { increment: quantity },
      },
    });

    //  LOW STOCK LOGIC
    const updatedAvailable =
      updatedProduct.quantity - updatedProduct.allocated;

    console.log("📊 Available:", updatedAvailable);
    console.log("📊 MinStock:", updatedProduct.minStock);

    if (
      updatedProduct.minStock > 0 &&
      updatedAvailable <= updatedProduct.minStock
    ) {
      console.log("⚠️ LOW STOCK TRIGGERED");

      const existing = await tx.notification.findFirst({
        where: {
          type: "LOW_STOCK",
          message: {
            contains: updatedProduct.name,
          },
          isRead: false,
        },
      });

      if (!existing) {
        await tx.notification.create({
          data: {
            title: "Low Stock Alert",
            message: `${updatedProduct.name} is low on stock. Only ${updatedAvailable} left.`,
            type: "LOW_STOCK",
            isRead: false,
          },
        });

        console.log(" Notification created");
      } else {
        console.log(" Notification already exists");
      }
    }

    return updatedProduct;
  });
};

//  RETURN PRODUCT
const returnProductFromEmployee = async (data) => {
  const { productId } = data;

  if (!productId) {
    throw new Error("productId is required");
  }

  return prisma.$transaction(async (tx) => {
    const asset = await tx.employeeAsset.findFirst({
      where: { productId },
    });

    if (!asset) {
      throw new Error("No allocated asset found");
    }

    await tx.employeeAsset.delete({
      where: { id: asset.id },
    });

    const updatedProduct = await tx.product.update({
      where: { id: productId },
      data: {
        allocated: { decrement: 1 },
      },
    });

    const updatedAvailable =
      updatedProduct.quantity - updatedProduct.allocated;

    console.log(" After Return Available:", updatedAvailable);

    //  REMOVE LOW STOCK NOTIFICATION IF FIXED
    if (updatedAvailable > updatedProduct.minStock) {
      await tx.notification.deleteMany({
        where: {
          type: "LOW_STOCK",
          message: {
            contains: updatedProduct.name,
          },
          isRead: false,
        },
      });

      console.log(" Low stock notification cleared");
    }

    return updatedProduct;
  });
};

// DELETE PRODUCT
const deleteProduct = async (id) => {
  const product = await prisma.product.findUnique({
    where: { id },
    select: { allocated: true },
  });

  if (!product) throw new Error("Product not found");

  if (product.allocated > 0) {
    throw new Error("Cannot delete allocated product");
  }

  return prisma.product.delete({
    where: { id },
  });
};

// ARCHIVE PRODUCT
const archiveProduct = async (productId) => {
  const product = await prisma.product.findUnique({
    where: { id: productId }
  });

  if (!product) throw new Error("Product not found");

  if (product.allocated > 0) {
    throw new Error("Cannot archive allocated product");
  }

  return prisma.product.update({
    where: { id: productId },
    data: { isDeleted: true }
  });
};

// LOW STOCK PRODUCTS
const getLowStockProducts = async () => {
  const products = await prisma.product.findMany({
    where: { isDeleted: false },
    include: { category: true },
  });

  return products
    .map((product) => {
      const available = product.quantity - product.allocated;

      if (available <= product.minStock) {
        return {
          ...product,
          available,
          status: "Low Stock",
        };
      }

      return null;
    })
    .filter(Boolean);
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