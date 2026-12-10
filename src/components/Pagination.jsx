"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  itemsPerPage = 10,
  totalItems = 0,
  showJumpTo = true,
}) => {
  const [jumpPage, setJumpPage] = useState("");

  if (totalPages <= 1) return null;

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== currentPage) {
      onPageChange(newPage);
    }
  };

  const handleJumpToPage = (e) => {
    e.preventDefault();
    const page = parseInt(jumpPage);
    if (page >= 1 && page <= totalPages) {
      handlePageChange(page);
      setJumpPage("");
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5; // Show max 5 page numbers

    if (totalPages <= maxVisible) {
      // Show all pages if total pages is less than maxVisible
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      // Adjust if we're near the start
      if (currentPage <= 3) {
        endPage = 4;
      }

      // Adjust if we're near the end
      if (currentPage >= totalPages - 2) {
        startPage = totalPages - 3;
      }

      // Add ellipsis after first page if needed
      if (startPage > 2) {
        pages.push("...");
      }

      // Add pages in range
      for (let i = startPage; i <= endPage; i++) {
        if (i !== 1 && i !== totalPages) {
          pages.push(i);
        }
      }

      // Add ellipsis before last page if needed
      if (endPage < totalPages - 1) {
        pages.push("...");
      }

      // Always show last page
      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 px-2">
      {/* Items info */}
      <div className="text-sm text-mutedForeground">
        Showing {startItem} to {endItem} of {totalItems} items
      </div>

      {/* Pagination controls */}
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        {/* Previous button */}
        <button
          type="button"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className={`h-9 w-9 inline-flex items-center justify-center rounded-lg border text-xs font-medium transition-colors ${
            currentPage === 1
              ? "border-hairline bg-surface-muted text-ink-muted cursor-not-allowed opacity-60"
              : "border-hairline-strong bg-cardBackground text-ink hover:bg-cream/60 hover:text-burgundy"
          }`}
        >
          <FaChevronLeft className="w-3.5 h-3.5" />
        </button>

        {/* Page numbers */}
        <div className="flex items-center gap-1">
          {getPageNumbers().map((page, index) => {
            if (page === "...") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-2 py-1 text-mutedForeground text-xs"
                >
                  ...
                </span>
              );
            }

            const isActive = page === currentPage;

            return (
              <button
                type="button"
                key={page}
                onClick={() => handlePageChange(page)}
                className={`h-9 min-w-[36px] px-3 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                  isActive
                    ? "bg-primary text-cream"
                    : "border border-hairline bg-cardBackground text-ink hover:bg-secondaryBackground"
                }`}
              >
                {page}
              </button>
            );
          })}
        </div>

        {/* Next button */}
        <button
          type="button"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="Next page"
          className={`h-9 w-9 inline-flex items-center justify-center rounded-lg border text-xs font-medium transition-colors ${
            currentPage === totalPages
              ? "border-hairline bg-surface-muted text-ink-muted cursor-not-allowed opacity-60"
              : "border-hairline-strong bg-cardBackground text-ink hover:bg-cream/60 hover:text-burgundy"
          }`}
        >
          <FaChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Jump to page */}
      {showJumpTo && (
        <form onSubmit={handleJumpToPage} className="flex items-center gap-2">
          <span className="text-xs text-mutedForeground">Page</span>
          <input
            type="number"
            min="1"
            max={totalPages}
            value={jumpPage}
            onChange={(e) => setJumpPage(e.target.value)}
            placeholder="#"
            className="w-16 h-9 px-2.5 rounded-lg border border-hairline bg-inputBackground text-ink text-xs tabular-nums focus:outline-none focus:border-burgundy"
          />
          <button
            type="submit"
            disabled={!jumpPage || parseInt(jumpPage) < 1 || parseInt(jumpPage) > totalPages}
            className="h-9 px-3 rounded-lg bg-primary text-cream text-xs font-medium hover:bg-primaryHover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Go
          </button>
        </form>
      )}
    </div>
  );
};

export default Pagination;

