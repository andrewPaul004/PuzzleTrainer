/**
 * Pagination Component
 *
 * Reusable pagination control for lists with many items. Shows page buttons
 * with intelligent truncation, Previous/Next navigation, and result count.
 *
 * @module pagination
 */

'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Props for Pagination component
 */
export interface PaginationProps {
  /** Current page number (1-indexed) */
  currentPage: number;
  /** Total number of pages */
  totalPages: number;
  /** Callback when page changes */
  onPageChange: (page: number) => void;
  /** Total number of items across all pages */
  total: number;
  /** Number of items per page */
  pageSize: number;
}

/**
 * Generate array of page numbers with truncation for display
 *
 * Logic:
 * - If <= 7 pages: Show all pages [1, 2, 3, 4, 5, 6, 7]
 * - Otherwise: Show first, last, current, and neighbors with ellipsis
 *   Examples:
 *   - Page 1 of 20: [1, 2, 3, '...', 20]
 *   - Page 7 of 20: [1, '...', 6, 7, 8, '...', 20]
 *   - Page 19 of 20: [1, '...', 18, 19, 20]
 */
function getPaginationPages(currentPage: number, totalPages: number): (number | '...')[] {
  const pages: (number | '...')[] = [];

  if (totalPages <= 7) {
    // Show all pages
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    // Always show first page
    pages.push(1);

    // Show ellipsis if gap between 1 and current-1
    if (currentPage > 3) {
      pages.push('...');
    }

    // Show current and neighbors (currentPage-1, currentPage, currentPage+1)
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      if (i !== 1 && i !== totalPages) {
        pages.push(i);
      }
    }

    // Show ellipsis if gap between current+1 and last
    if (currentPage < totalPages - 2) {
      pages.push('...');
    }

    // Always show last page
    if (totalPages > 1) {
      pages.push(totalPages);
    }
  }

  return pages;
}

/**
 * Pagination Component
 *
 * Displays pagination controls with Previous/Next buttons, page numbers with
 * smart truncation, and "Showing X-Y of Z items" text.
 *
 * @example
 * ```tsx
 * <Pagination
 *   currentPage={2}
 *   totalPages={10}
 *   onPageChange={(page) => setPage(page)}
 *   total={500}
 *   pageSize={50}
 * />
 * ```
 */
export const Pagination = React.memo(function PaginationComponent({
  currentPage,
  totalPages,
  onPageChange,
  total,
  pageSize,
}: PaginationProps) {
  // Calculate display range
  const start = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, total);

  // Get page buttons to render
  const pages = getPaginationPages(currentPage, totalPages);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' && currentPage > 1) {
      onPageChange(currentPage - 1);
    } else if (e.key === 'ArrowRight' && currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  if (totalPages === 0) {
    return null; // No pagination needed for empty results
  }

  return (
    <nav
      aria-label="Pagination navigation"
      className="flex flex-col items-center gap-4 md:flex-row md:justify-between"
      onKeyDown={handleKeyDown}
    >
      {/* Result count */}
      <p className="text-sm text-muted-foreground" data-testid="pagination-info">
        Showing {start}-{end} of {total} {total === 1 ? 'session' : 'sessions'}
      </p>

      {/* Page controls */}
      <div className="flex items-center gap-2">
        {/* Previous button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Go to previous page"
          data-testid="pagination-previous"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="ml-1">Previous</span>
        </Button>

        {/* Page numbers */}
        <div className="flex items-center gap-1">
          {pages.map((page, idx) => {
            if (page === '...') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  className="px-2 text-sm text-muted-foreground"
                  aria-hidden="true"
                >
                  ...
                </span>
              );
            }

            const isCurrentPage = page === currentPage;

            return (
              <Button
                key={page}
                variant={isCurrentPage ? 'default' : 'outline'}
                size="sm"
                onClick={() => onPageChange(page)}
                aria-label={`Go to page ${page}`}
                aria-current={isCurrentPage ? 'page' : undefined}
                data-testid={`pagination-page-${page}`}
                className="min-w-[40px]"
              >
                {page}
              </Button>
            );
          })}
        </div>

        {/* Next button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Go to next page"
          data-testid="pagination-next"
        >
          <span className="mr-1">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
});

Pagination.displayName = 'Pagination';
