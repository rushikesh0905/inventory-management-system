/**
 * ============================================================
 * PRODUCT SERVICE — All product-related API calls
 * ============================================================
 */

import { apiClient } from "./api";

export const productService = {
  getProducts: async () => {
    const res = await apiClient("/products", { method: "GET" });
    const json = await res.json();

    if (!res.ok) throw new Error(json.message || "Failed to fetch products");

    return json.data || [];
  },

  createProduct: async (productData) => {
    const res = await apiClient("/products", {
      method: "POST",
      body: JSON.stringify(productData),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Failed to add product");
    }

    const result = await res.json();
    return result.data;
  },

  updateProduct: async (id, productData) => {
    const res = await apiClient(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify(productData),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Update failed");
    }

    return true;
  },

  deleteProduct: async (id) => {
    const res = await apiClient(`/products/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Failed to delete product");
    }

    return true;
  },

  archiveProduct: async (id) => {
    const res = await apiClient(`/products/archive/${id}`, {
      method: "PATCH",
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Failed to archive product");
    }

    const result = await res.json();
    return result.data;
  },

  getLowStockProducts: async () => {
    const res = await apiClient("/products/low-stock", {
      method: "GET",
    });

    const json = await res.json();

    if (!res.ok) throw new Error(json.message || "Failed to fetch low stock");

    return json.data || [];
  },

  allocateProduct: async (data) => {
    const res = await apiClient("/products/allocate", {
      method: "POST",
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) throw new Error(json.message || "Allocation failed");

    return json.data;
  },

  // 🔥🔥🔥 FIXED — INSIDE OBJECT
  returnProduct: async (data) => {
    const res = await apiClient("/products/return", {
      method: "POST",
      body: JSON.stringify(data),
    });

    const json = await res.json();

    if (!res.ok) throw new Error(json.message || "Return failed");

    return json.data;
  },
};