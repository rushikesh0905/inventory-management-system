"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import SearchBar from "@/components/ui/SearchBar";
import Button from "@/components/ui/Button";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ProductTable from "@/features/products/ProductTable";
import AddProductModal from "@/features/products/AddProductModal";
import EditProductModal from "@/features/products/EditProductModal";
import AllocateProductModal from "@/features/products/AllocateProductModal";

import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";
import { employeeService } from "@/services/employeeService";

import toast from "react-hot-toast";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [allocatingProduct, setAllocatingProduct] = useState(null);

  // ✅ FIXED FETCH
  const fetchProducts = async () => {
    try {
      const res = await productService.getProducts();

      // ✅ handle both array and paginated response
      const prods = Array.isArray(res) ? res : res.products || [];

      setProducts(
        prods.map((p) => {
          const available = p.quantity - p.allocated;

          // ✅ debug — remove after confirming
          console.log(p.name, "| available:", available, "| minStock:", p.minStock);

          let status = "Available";
          if (available <= 0) {
            status = "Out of Stock";
          } else if (available <= p.minStock) {
            status = "Low Stock";
          }

          return {
            ...p,
            category: p?.category?.name || "-",
            available,
            status,
          };
        })
      );
    } catch (err) {
      console.error("fetchProducts error:", err);
    }
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        const cats = await categoryService.getCategories();
        setCategories(cats);

        const emps = await employeeService.getEmployees();
        setEmployees(emps);

        await fetchProducts();
      } catch (err) {
        console.error("Load error:", err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const filteredProducts = products.filter((p) => {
    const search = searchTerm.toLowerCase();
    return (
      (p.name || "").toLowerCase().includes(search) ||
      (p.category || "").toLowerCase().includes(search) ||
      (p.serialNumber || "").toLowerCase().includes(search)
    );
  });

  // DELETE / ARCHIVE
  const handleDelete = async () => {
    if (!deletingProduct?.id) return;

    try {
      await productService.archiveProduct(deletingProduct.id);

      setProducts((prev) =>
        prev.filter((p) => p.id !== deletingProduct.id)
      );

      toast.success("Product archived");
      setDeletingProduct(null);
    } catch (err) {
      toast.error(err.message || "Failed to archive product");
    }
  };

  // RETURN PRODUCT
  const handleReturn = async (product) => {
    try {
      console.log("Returning:", product.id);

      await productService.returnProduct({
        productId: product.id,
      });

      toast.success("Product returned");
      await fetchProducts();
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Return failed");
    }
  };

  return (
    <section className="page-enter">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 page-enter-content">

        <PageHeader
          title="Products"
          description="Manage your inventory assets"
          action={
            <Button
              icon={<Plus size={16} />}
              onClick={() => setShowAddModal(true)}
            >
              Add Product
            </Button>
          }
        />

        <SearchBar
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search products..."
        />

        <ProductTable
          products={filteredProducts}
          loading={loading}
          onEdit={(p) => setEditingProduct({ ...p })}
          onDelete={(p) => setDeletingProduct(p)}
          onAllocate={(p) => setAllocatingProduct(p)}
          onReturn={handleReturn}
        />

        <AddProductModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          categories={categories}
          onProductAdded={(newP) =>
            setProducts((prev) => [...prev, newP])
          }
        />

        <EditProductModal
          isOpen={!!editingProduct}
          onClose={() => setEditingProduct(null)}
          product={editingProduct}
          categories={categories}
          onProductUpdated={(updated) =>
            setProducts((prev) =>
              prev.map((p) => (p.id === updated.id ? updated : p))
            )
          }
        />

        <ConfirmDialog
          isOpen={!!deletingProduct}
          onClose={() => setDeletingProduct(null)}
          onConfirm={handleDelete}
          title="Archive Product?"
          message="This product will be hidden but not deleted."
          confirmLabel="Archive"
        />

        <AllocateProductModal
          isOpen={!!allocatingProduct}
          onClose={() => setAllocatingProduct(null)}
          product={allocatingProduct}
          employees={employees}
          onAllocated={fetchProducts}
        />

      </div>
    </section>
  );
}
