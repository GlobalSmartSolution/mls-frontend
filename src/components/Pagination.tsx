import React from "react";

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

const Pagination: React.FC<Props> = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;

  function go(delta: number) {
    const next = Math.min(Math.max(1, page + delta), totalPages);
    if (next !== page) onChange(next);
  }

  return (
    <div className="mt-4 flex justify-center items-center gap-3 text-sm">
      <button
        onClick={() => go(-1)}
        disabled={page === 1}
        className="px-3 py-1 border rounded disabled:opacity-50"
      >
        Previous
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button
        onClick={() => go(1)}
        disabled={page === totalPages}
        className="px-3 py-1 border rounded disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
};

export default Pagination;
