"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import FormField from "@/components/forms/FormField";
import FormSelect from "@/components/forms/FormSelect";
import toast from "react-hot-toast";
import { productService } from "@/services/productService";

export default function AllocateProductModal({
  isOpen,
  onClose,
  product,
  employees = [],
  onAllocated,
}) {
  const [employeeId, setEmployeeId] = useState("");
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);

 const handleAllocate = async () => {
  try {
    setLoading(true);

    await productService.allocateProduct({
  employeeId: employeeId,   //  ADD THIS
  productId: product.id,
  quantity: Number(qty),
});

    toast.success("Product allocated");

    onAllocated();
    onClose();
  } catch (err) {
    toast.error(err.message);
  } finally {
    setLoading(false);
  }
};

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Allocate Product"
      description={`Allocate ${product?.name}`}
    >
      <div className="space-y-4">
        <FormSelect
          label="Employee"
          value={employeeId}
          onChange={(e) => setEmployeeId(e.target.value)}
          options={employees.map((e) => ({
            value: e.id,
            label: e.name,
          }))}
          placeholder="Select Employee"
        />

        <FormField
          label="Quantity"
          type="number"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
        />

        <Button onClick={handleAllocate} loading={loading} className="w-full">
          Allocate
        </Button>
      </div>
    </Modal>
  );
}