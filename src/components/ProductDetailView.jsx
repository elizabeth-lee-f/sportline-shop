import { useState, useEffect } from "react";
import { loadFromStorage, saveToStorage } from "../services/storage";

export function ProductDetailView({ product, currentUser, onBack, onCreateOrder }) {
  if (!product) {
    return null;
  }

  const cleanImage = product.image ? product.image.replace(/^\/?images\//, "") : "";
  const imageSrc = cleanImage ? `/images/${cleanImage}` : "/picture.png";
  const draftKey = `sportline_draft_${product.id}`;

  const [variantId, setVariantId] = useState(product.variants[0]?.id || 0);
  const [quantity, setQuantity] = useState(1);
  const [clientName, setClientName] = useState(currentUser ? currentUser.full_name : "");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = loadFromStorage(draftKey, null);
    if (saved) {
      setVariantId(saved.variantId);
      setQuantity(saved.quantity);
      setClientName(saved.clientName);
      setDeliveryDate(saved.deliveryDate);
    }
  }, [draftKey]);

  const selectedVariant = product.variants.find((v) => v.id === Number(variantId));
  const maxStock = selectedVariant ? selectedVariant.quantity : 0;

  function handleSaveDraft() {
    saveToStorage(draftKey, { variantId, quantity, clientName, deliveryDate });
    setError("");
    setMessage("Черновик заказа сохранён!");
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!selectedVariant || maxStock === 0) {
      setError("Выбранного варианта нет в наличии");
      return;
    }
    if (quantity < 1 || quantity > maxStock) {
      setError(`Укажите количество от 1 до ${maxStock} шт.`);
      return;
    }
    if (!clientName.trim()) {
      setError("Введите ФИО заказчика");
      return;
    }
    if (!deliveryDate) {
      setError("Выберите дату доставки");
      return;
    }

    const todayStr = new Date().toISOString().split("T")[0];
    if (deliveryDate < todayStr) {
      setError("Дата доставки не может быть в прошлом");
      return;
    }

    onCreateOrder({
      productId: product.id,
      productName: product.name,
      manufacturer_name: product.manufacturer_name,
      variantId: selectedVariant.id,
      size: selectedVariant.size,
      quantity: Number(quantity),
      unitPrice: product.discountedPrice,
      clientName: clientName.trim(),
      deliveryDate,
    });

    localStorage.removeItem(draftKey);
    setMessage("Заказ успешно оформлен! Остаток на складе обновлён.");
  }

  return (
    <div className="panel">
      <div className="page-bar">
        <h1>{product.name}</h1>
        <button type="button" className="btn" onClick={onBack}>
          ← Назад
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: "20px", alignItems: "start" }}>
        <img
          src={imageSrc}
          alt={product.name}
          style={{ width: "100%", borderRadius: "10px", border: "1px solid #cbd5e1" }}
        />

        <div>
          <p className="product-meta">
            Категория: <strong>{product.categoryName}</strong>
          </p>
          <p className="product-meta">
            Производитель: <strong>{product.manufacturer_name}</strong> | Состав: <strong>{product.composition}</strong>
          </p>
          <p>{product.description}</p>

          <div className="price-row" style={{ margin: "12px 0" }}>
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

          <h3>Варианты на складе:</h3>
          <ul>
            {product.variants.map((v) => (
              <li key={v.id}>
                Размер / вариант: <strong>{v.size}</strong> — в наличии <strong>{v.quantity} шт.</strong>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {!currentUser ? (
        <p className="product-meta" style={{ marginTop: "20px" }}>
          Для оформления заказа необходимо войти в систему.
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          style={{ marginTop: "20px", borderTop: "1px solid #cbd5e1", paddingTop: "16px", display: "grid", gap: "12px", maxWidth: "480px" }}
        >
          <h3>Оформление заказа</h3>

          <div>
            <label><strong>Вариант товара:</strong></label>
            <select
              className="select"
              style={{ width: "100%", marginTop: "4px" }}
              value={variantId}
              onChange={(e) => setVariantId(Number(e.target.value))}
            >
              {product.variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.size} (в наличии: {v.quantity} шт.)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label><strong>Количество (шт.):</strong></label>
            <input
              type="number"
              className="input"
              style={{ width: "100%", marginTop: "4px" }}
              min="1"
              max={maxStock || 1}
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
            />
          </div>

          <div>
            <label><strong>ФИО заказчика:</strong></label>
            <input
              type="text"
              className="input"
              style={{ width: "100%", marginTop: "4px" }}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
            />
          </div>

          <div>
            <label><strong>Дата доставки:</strong></label>
            <input
              type="date"
              className="input"
              style={{ width: "100%", marginTop: "4px" }}
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
            />
          </div>

          {error && <p style={{ color: "#dc2626", fontWeight: "bold" }}>{error}</p>}
          {message && <p style={{ color: "#15803d", fontWeight: "bold" }}>{message}</p>}

          <div className="header-actions" style={{ marginTop: "8px" }}>
            <button type="submit" className="btn btn-primary" disabled={maxStock === 0}>
              Оформить заказ
            </button>
            <button type="button" className="btn" onClick={handleSaveDraft}>
              Сохранить черновик
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
