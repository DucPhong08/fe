'use client';

import type { ReactNode } from 'react';
import type { SortOrder } from '@/types/api';
import { DataTable, type DataTableColumn } from './data-table';

export interface TableColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  headerClassName?: string;
  cellClassName?: string;
  render: (row: T) => ReactNode;
}

export interface TablePaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  canNext?: boolean;
  rowCount?: number;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

export interface BaseTableProps<T> {
  columns: readonly TableColumn<T>[];
  rows: readonly T[];
  getRowKey: (row: T) => string;
  isLoading?: boolean;
  skeletonRowCount?: number;
  error?: string | null;
  onRetry?: () => void;
  sortField?: string;
  sortOrder?: SortOrder;
  onSortChange?: (field: string) => void;
  emptyMessage?: string;
  searchQuery?: string;
  hasActiveFilter?: boolean;
  onClearFilters?: () => void;
  pagination?: TablePaginationProps;
  caption?: string;
  tableClassName?: string;
}

export function BaseTable<T>({
  columns,
  rows,
  getRowKey,
  isLoading = false,
  skeletonRowCount = 5,
  error = null,
  onRetry,
  sortField,
  sortOrder = 'asc',
  onSortChange,
  emptyMessage,
  searchQuery,
  hasActiveFilter,
  onClearFilters,
  pagination,
  caption,
  tableClassName,
}: BaseTableProps<T>) {
  const mappedColumns: DataTableColumn<T>[] = columns.map((col) => ({
    id: col.key,
    header: col.header,
    sortable: col.sortable,
    align: col.align,
    headerClassName: col.headerClassName,
    cellClassName: col.cellClassName,
    cell: col.render,
  }));

  return (
    <DataTable
      columns={mappedColumns}
      rows={rows}
      getRowKey={getRowKey}
      isLoading={isLoading}
      skeletonRowCount={skeletonRowCount}
      error={error}
      onRetry={onRetry}
      sortField={sortField}
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      emptyMessage={emptyMessage}
      searchValue={searchQuery}
      hasActiveFilter={hasActiveFilter}
      onClearFilters={onClearFilters}
      pagination={pagination}
      caption={caption}
      tableClassName={tableClassName}
    />
  );
}
