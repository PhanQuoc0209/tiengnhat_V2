"use client";

import React, { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { TableRowSkeleton } from "./LoadingSkeleton";
import { EmptyState } from "./EmptyState";
import { cn } from "@/lib/utils";

export interface ColumnDef<T> {
  id: string;
  header: string | React.ReactNode;
  cell: (item: T, index: number) => React.ReactNode;
  sortable?: boolean;
  className?: string;
  headerClassName?: string;
}

export interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  keyExtractor: (item: T) => string | number;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  pagination?: {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    pageSize?: number;
    totalItems?: number;
  };
  toolbar?: React.ReactNode;
  className?: string;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  isLoading = false,
  emptyTitle = "Không có dữ liệu",
  emptyDescription = "Chưa có bản ghi nào phù hợp với bộ lọc hiện tại.",
  emptyAction,
  pagination,
  toolbar,
  className,
}: DataTableProps<T>) {
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const handleSort = (columnId: string) => {
    if (sortColumn === columnId) {
      if (sortDirection === "asc") {
        setSortDirection("desc");
      } else {
        setSortColumn(null);
        setSortDirection("asc");
      }
    } else {
      setSortColumn(columnId);
      setSortDirection("asc");
    }
  };

  return (
    <div
      className={cn(
        "rounded-3xl bg-white border border-[#EADBCA] shadow-2xs overflow-hidden flex flex-col",
        className
      )}
    >
      {/* Optional Toolbar: Search, Filters, Add Button */}
      {toolbar && (
        <div className="p-4 sm:p-5 border-b border-[#EADBCA] bg-[#FCFAF6] flex flex-wrap items-center justify-between gap-3">
          {toolbar}
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto w-full flex-1">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          {/* Header */}
          <thead>
            <tr className="border-b border-[#EADBCA] bg-[#FCFAF6] text-[#725B30] font-bold select-none">
              {columns.map((col) => (
                <th
                  key={col.id}
                  className={cn(
                    "p-3.5 sm:p-4 text-xs font-bold tracking-wider",
                    col.headerClassName
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.id)}
                      className="inline-flex items-center gap-1.5 hover:text-[#B99B62] transition-colors cursor-pointer group"
                    >
                      <span>{col.header}</span>
                      {sortColumn === col.id ? (
                        sortDirection === "asc" ? (
                          <ArrowUp className="w-3.5 h-3.5 text-[#B99B62]" />
                        ) : (
                          <ArrowDown className="w-3.5 h-3.5 text-[#B99B62]" />
                        )
                      ) : (
                        <ArrowUpDown className="w-3.5 h-3.5 text-[#666C73]/40 group-hover:text-[#B99B62]" />
                      )}
                    </button>
                  ) : (
                    <span>{col.header}</span>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          {/* Body */}
          <tbody className="divide-y divide-[#E2E3E4]/60 text-[#34383D]">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRowSkeleton key={idx} columns={columns.length} />
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-8 text-center">
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                    action={emptyAction}
                    compact
                  />
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr
                  key={String(keyExtractor(item))}
                  className="hover:bg-[#FCFAF6] transition-colors group"
                >
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className={cn("p-3.5 sm:p-4 align-middle", col.className)}
                    >
                      {col.cell(item, index)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && pagination.totalPages > 1 && (
        <div className="p-4 border-t border-[#EADBCA] bg-[#FCFAF6] flex flex-wrap items-center justify-between gap-3 text-xs text-[#666C73]">
          <div>
            {pagination.totalItems !== undefined ? (
              <span>
                Tổng cộng: <strong className="text-[#34383D]">{pagination.totalItems}</strong> bản ghi
              </span>
            ) : (
              <span>
                Trang <strong className="text-[#34383D]">{pagination.currentPage}</strong> / {pagination.totalPages}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pagination.currentPage <= 1 || isLoading}
              onClick={() => pagination.onPageChange(pagination.currentPage - 1)}
              className="p-1.5 rounded-lg border border-[#E2E3E4] bg-white hover:bg-[#F6F2E9] text-[#34383D] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              aria-label="Trang trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-3 py-1 rounded-lg bg-white border border-[#EADBCA] font-bold text-[#725B30]">
              {pagination.currentPage}
            </span>

            <button
              type="button"
              disabled={pagination.currentPage >= pagination.totalPages || isLoading}
              onClick={() => pagination.onPageChange(pagination.currentPage + 1)}
              className="p-1.5 rounded-lg border border-[#E2E3E4] bg-white hover:bg-[#F6F2E9] text-[#34383D] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              aria-label="Trang sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
