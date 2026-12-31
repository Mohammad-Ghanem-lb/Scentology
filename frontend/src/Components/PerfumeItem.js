function PerfumeItem({
  image,
  name,
  category,
  price,
  rating,
  description,
  topNotes,
  middleNotes,
  baseNotes,
  isAdmin = false,
  onEdit,
  onDelete,
  onAddToCart,
}) {
  const formattedPrice =
    price !== undefined && price !== null && price !== ""
      ? Number(price).toFixed(2)
      : "0.00";

  const publicBase = (process.env.PUBLIC_URL || "").replace(/\/+$/, "");
  const cleanImage = (image || "").trim().replace(/^\/+/, "");
  const fallbackImage = `${publicBase}/imagination.jpg`;

  const resolvedImage = !cleanImage
    ? fallbackImage
    : cleanImage.startsWith("http://") ||
        cleanImage.startsWith("https://") ||
        cleanImage.startsWith("data:")
      ? cleanImage
      : `${publicBase}/${cleanImage}`;

  const handleImageError = (e) => {
    if (e.currentTarget.dataset.fallbackApplied) return;
    e.currentTarget.dataset.fallbackApplied = "1";
    e.currentTarget.onerror = null;
    e.currentTarget.src = fallbackImage;
  };

  return (
    <div className="card shadow-sm border-0 h-100">
      <img
        src={resolvedImage}
        alt={name || "Perfume"}
        className="card-img-top"
        style={{ height: "220px", objectFit: "cover" }}
        onError={handleImageError}
      />

      <div className="card-body d-flex flex-column text-center p-4">
        <h5 className="card-title fw-bold text-dark mb-1">{name}</h5>
        {category && (
          <span className="badge bg-secondary mb-2 align-self-center">
            {category}
          </span>
        )}

        <div className="d-flex justify-content-between align-items-center my-2 fs-6">
          <span className="fw-bold text-dark">${formattedPrice}</span>
          {rating !== undefined && rating !== null && rating !== "" && (
            <span className="text-warning">★ {rating}</span>
          )}
        </div>

        {description && (
          <p className="card-text text-muted small mb-3 text-start">
            {description}
          </p>
        )}

        {(topNotes || middleNotes || baseNotes) && (
          <div className="border-top pt-2 mt-auto text-start extra-small">
            {topNotes && (
              <p className="mb-1 text-secondary small">
                <strong>Top:</strong> {topNotes}
              </p>
            )}
            {middleNotes && (
              <p className="mb-1 text-secondary small">
                <strong>Middle:</strong> {middleNotes}
              </p>
            )}
            {baseNotes && (
              <p className="mb-0 text-secondary small">
                <strong>Base:</strong> {baseNotes}
              </p>
            )}
          </div>
        )}

        {onAddToCart && (
          <button
            type="button"
            className="btn btn-dark btn-sm mt-3"
            onClick={onAddToCart}
          >
            Add to Cart
          </button>
        )}

        {isAdmin && (onEdit || onDelete) && (
          <div className="d-flex gap-2 justify-content-center mt-3 pt-2 border-top">
            {onEdit && (
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={onEdit}
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={onDelete}
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default PerfumeItem;