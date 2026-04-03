"use client";

import DataTable from "@/components/ui/DataTable";
import StatusBadge from "@/components/ui/StatusBadge";
import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/outline";
import { getProductStatusClasses } from "@/utils/helpers";

export default function ProductTable({
  products = [],
  loading = false,
  onEdit,
  onDelete,
  onAllocate,
  onReturn,
}) {
  const columns = [
    {
      key: "name",
      label: "Product Name",
      render: (row) => (
        <span className="font-medium text-text-primary">
          {row.name || "-"}
        </span>
      ),
    },

    {
      key: "category",
      label: "Category",
      render: (row) => (
        <span className="text-text-secondary">
          {row.category || "-"}
        </span>
      ),
    },

    //  NEW — ASSET TYPE COLUMN
    {
      key: "assetType",
      label: "Asset Type",
      render: (row) => (
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full ${
            row.assetType === "HARDWARE"
              ? "bg-blue-100 text-blue-700"
              : row.assetType === "SOFTWARE"
              ? "bg-purple-100 text-purple-700"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {row.assetType || "-"}
        </span>
      ),
    },

    { key: "serialNumber", label: "Serial Number" },

    {
      key: "quantity",
      label: "Quantity",
      render: (row) => row.quantity ?? 0,
    },

    {
      key: "allocated",
      label: "Allocated",
      render: (row) => row.allocated ?? 0,
    },

    {
      key: "available",
      label: "Available",
      render: (row) => {
        const available =
          row.available ?? (row.quantity ?? 0) - (row.allocated ?? 0);
        return available;
      },
    },

    {
      key: "status",
      label: "Status",
      render: (row) => {
        const available =
          row.available ?? (row.quantity ?? 0) - (row.allocated ?? 0);

        let status = row.status;

        if (!status) {
          if (available <= 0) {
            status = "Out of Stock";
          } else if (available <= (row.minStock ?? 0)) {
            status = "Low Stock";
          } else {
            status = "Available";
          }
        }

        return (
          <StatusBadge
            text={status}
            className={getProductStatusClasses(status)}
          />
        );
      },
    },

    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex gap-2">

          {/* EDIT */}
          <button
            onClick={() => onEdit(row)}
            className="p-1.5 rounded-md text-text-muted hover:text-accent hover:bg-accent-light"
          >
            <PencilSquareIcon className="w-4 h-4" />
          </button>

          {/* DELETE */}
          <button
            onClick={() => onDelete(row)}
            disabled={row.allocated > 0}
            className={`p-1.5 rounded-md transition ${
              row.allocated > 0
                ? "text-gray-300 cursor-not-allowed"
                : "text-text-muted hover:text-red-600 hover:bg-red-50"
            }`}
          >
            <TrashIcon className="w-4 h-4" />
          </button>

          {/* ALLOCATE */}
          <button
            onClick={() => onAllocate && onAllocate(row)}
            className="p-1.5 rounded-md text-blue-600 hover:bg-blue-50"
          >
            Allocate
          </button>

          {/* RETURN — only show if allocated > 0 */}
          {row.allocated > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReturn && onReturn(row);
              }}
              className="p-1.5 rounded-md text-green-600 hover:bg-green-50"
            >
              Return
            </button>
          )}

        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="bg-surface border border-border border-b-0 rounded-t-xl px-6 py-4 shadow-[var(--shadow-card)]">
        <h2 className="text-base font-semibold text-text-primary">
          All Products ({products.length})
        </h2>
        <p className="text-sm text-text-secondary mt-0.5">
          Manage your inventory assets and track stock levels
        </p>
      </div>

      <DataTable
        columns={columns}
        data={products}
        loading={loading}
        emptyMessage="No products found."
      />
    </div>
  );
}