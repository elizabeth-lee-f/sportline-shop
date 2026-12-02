export function ProductCard({ product, onOpen }) {
  const cleanImage = product.image ? product.image.replace(/^\/?images\//, "") : "";
  const imageSrc = cleanImage ? `/images/${cleanImage}` : "/picture.png";

  return (
    <article
      className={`product-card ${product.isLowStock ? "low-stock" : ""}`}
      onClick={() => onOpen(product.id)}
      style={{ cursor: "pointer" }}
    >
      <img
        src={imageSrc}
        alt={product.name}
        style={{ width: "160px", height: "120px", objectFit: "contain", flexShrink: 0 }}
      />

      <div className="product-body">
        <div className="product-meta">{product.categoryName}</div>
        <h3 className="product-title">{product.name}</h3>
        <p className="product-meta">{product.description}</p>
        <p className="product-meta">Производитель: {product.manufacturer_name}</p>
        <p className="product-meta">Состав: {product.composition}</p>
        <p className="product-meta">
          Остаток: <strong>{product.stockLabel}</strong> ({product.totalStock} шт.)
        </p>

        <div className="price-row">
          {product.discountPercent > 0 ? (
            <>
              <span className="price-old">{product.base_price} ₽</span>
              <span className="price-current">{product.discountedPrice} ₽</span>
              <span className="discount-badge">-{product.discountPercent}%</span>
            </>
          ) : (
            <span className="price-current">{product.base_price} ₽</span>
          )}
        </div>
      </div>
    </article>
  );
}
