const Pagination = ({ pagination, onPage }) => {
  if (!pagination || pagination.pages <= 1) return null;

  const { page, pages } = pagination;

  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-gray-800">
      <span className="text-gray-500 text-sm">
        Page {page} of {pages} ({pagination.total.toLocaleString()} total)
      </span>
      <div className="flex gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
          className="px-3 py-1.5 rounded bg-gray-800 text-gray-300 text-sm disabled:opacity-40 hover:bg-gray-700 transition"
        >
          Prev
        </button>
        <button
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className="px-3 py-1.5 rounded bg-gray-800 text-gray-300 text-sm disabled:opacity-40 hover:bg-gray-700 transition"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;