export function OrdersView({ orders, currentUser, onUpdateStatus, onDeleteOrder, onBack }) {
  const isAdmin = currentUser?.role_code === "admin";

  return (
    <div className="panel">
      <div className="page-bar">
        <h1>Управление заказами ({currentUser.role_name})</h1>
        <button type="button" className="btn" onClick={onBack}>
          ← Назад
        </button>
      </div>

      {orders.length === 0 ? (
        <p>Заказов пока нет.</p>
      ) : (
        <div style={{ display: "grid", gap: "16px" }}>
          {orders.map((order) => {
            const totalSum = order.items.reduce(
              (sum, item) => sum + item.unit_price * item.quantity,
              0
            );

            return (
              <article key={order.id} className="panel" style={{ border: "1px solid #cbd5e1" }}>
                <div className="page-bar">
                  <h3>Заказ №{order.id} — {order.client_full_name}</h3>
                  <strong>{order.status || "Новый"}</strong>
                </div>

                <p className="product-meta">
                  Дата заказа: <strong>{order.order_date}</strong>
                  {order.delivery_date && <> | Доставка: <strong>{order.delivery_date}</strong></>}
                </p>

                <ul>
                  {order.items.map((item, idx) => (
                    <li key={idx}>
                      {item.product_name} (размер/вариант: {item.size}) — {item.quantity} шт. × {item.unit_price} ₽
                    </li>
                  ))}
                </ul>

                <p><strong>Итого: {totalSum} ₽</strong></p>

                <div className="header-actions" style={{ marginTop: "12px" }}>
                  <label>
                    Статус:{" "}
                    <select
                      className="select"
                      value={order.status || "Новый"}
                      disabled={!isAdmin}
                      onChange={(e) => onUpdateStatus(order.id, e.target.value)}
                    >
                      <option value="Новый">Новый</option>
                      <option value="В обработке">В обработке</option>
                      <option value="Завершён">Завершён</option>
                    </select>
                  </label>

                  {isAdmin && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        if (window.confirm(`Удалить заказ №${order.id}?`)) {
                          onDeleteOrder(order.id);
                        }
                      }}
                    >
                      Удалить заказ
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

