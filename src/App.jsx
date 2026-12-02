import { useEffect, useState } from "react";
import rawMockData from "./data/mockData.json";
import { enrichProduct } from "./utils/catalogLogic";
import { ProductCard } from "./components/ProductCard";
import { ProductDetailView } from "./components/ProductDetailView";
import { OrdersView } from "./components/OrdersView";

const data = rawMockData.variantB;

export default function App() {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem("sportline_products");
    return saved ? JSON.parse(saved) : data.products;
  });

  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem("sportline_orders");
    return saved ? JSON.parse(saved) : data.orders;
  });

  const [user, setUser] = useState(null);
  const [loginInput, setLoginInput] = useState("");
  const [screen, setScreen] = useState("catalog");
  const [selectedId, setSelectedId] = useState(null);

  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [sortBy, setSortBy] = useState("");

  useEffect(() => {
    localStorage.setItem("sportline_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("sportline_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    document.title = `${data.companyName} — ${screen}`;
  }, [screen]);

  function handleLogin(e) {
    e.preventDefault();
    const found = data.users.find((u) => u.login === loginInput.trim());
    if (!found) {
      alert("Неверный логин");
      return;
    }
    setUser(found);
    setLoginInput("");
    setScreen("catalog");
  }

  function handleLogout() {
    setUser(null);
    setSearch("");
    setCategoryId("all");
    setSortBy("");
    setScreen("catalog");
  }

  function handleCreateOrder(orderData) {
    const newOrder = {
      id: orders.length + 1,
      user_id: user.id,
      client_full_name: orderData.clientName,
      order_date: new Date().toISOString().slice(0, 10),
      delivery_date: orderData.deliveryDate,
      status: "Новый",
      items: [
        {
          id: Date.now(),
          variant_id: orderData.variantId,
          product_id: orderData.productId,
          product_name: orderData.productName,
          manufacturer_name: orderData.manufacturer_name,
          size: orderData.size,
          quantity: orderData.quantity,
          unit_price: orderData.unitPrice,
        },
      ],
    };

    setOrders([newOrder, ...orders]);
    setProducts(
      products.map((p) =>
        p.id !== orderData.productId
          ? p
          : {
              ...p,
              variants: p.variants.map((v) =>
                v.id === orderData.variantId
                  ? { ...v, quantity: v.quantity - orderData.quantity }
                  : v
              ),
            }
      )
    );
  }

  const allProducts = products.map((p) =>
    enrichProduct(p, data.categories, orders)
  );

  const visibleProducts = allProducts
    .filter((p) => {
      if (!user) return true;
      const q = search.toLowerCase();
      const okCat = categoryId === "all" || p.category_id === Number(categoryId);
      const okText =
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.manufacturer_name.toLowerCase().includes(q) ||
        p.composition.toLowerCase().includes(q);

      return okCat && okText;
    })
    .sort((a, b) => {
      if (!user) return 0;
      if (sortBy === "asc") return a.discountedPrice - b.discountedPrice;
      if (sortBy === "desc") return b.discountedPrice - a.discountedPrice;
      return 0;
    });

  const isStaff = user && (user.role_code === "manager" || user.role_code === "admin");

  return (
    <div>
      <header className="app-header">
        <div className="brand" onClick={() => setScreen("catalog")}>
          <img src="/logo.png" alt="Логотип" />
          <div>
            <div className="brand-title">{data.companyName}</div>
            <div className="brand-subtitle">{data.catalogTitle}</div>
          </div>
        </div>

        <div className="header-actions">
          {isStaff && (
            <button className="btn" onClick={() => setScreen("orders")}>
              Заказы
            </button>
          )}

          {user ? (
            <>
              <div className="user-badge">
                <div className="user-fio">{user.full_name}</div>
                <div className="user-role">{user.role_name}</div>
              </div>
              <button className="btn" onClick={handleLogout}>
                Выйти
              </button>
            </>
          ) : (
            <button className="btn btn-primary" onClick={() => setScreen("login")}>
              Войти
            </button>
          )}
        </div>
      </header>

      <main className="container">
        {screen === "login" && (
          <div className="panel login-box">
            <div className="page-bar">
              <h1>Вход</h1>
              <button className="btn" onClick={() => setScreen("catalog")}>
                Назад
              </button>
            </div>
            <form onSubmit={handleLogin}>
              <input
                className="input"
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="Логин (client1, manager1, admin1)"
              />
              <button className="btn btn-primary" style={{ width: "100%", marginTop: 12 }}>
                Войти
              </button>
            </form>
          </div>
        )}

        {screen === "catalog" && (
          <div>
            {user && (
              <div className="panel" style={{ display: "flex", gap: 12, marginBottom: 16 }}>
                <input
                  className="input"
                  placeholder="Поиск..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <select
                  className="select"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option value="all">Все категории</option>
                  {data.categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <select
                  className="select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="">Без сортировки</option>
                  <option value="asc">Дешевле</option>
                  <option value="desc">Дороже</option>
                </select>
              </div>
            )}

            <div className="catalog-grid">
              {visibleProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onOpen={(id) => {
                    setSelectedId(id);
                    setScreen("detail");
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {screen === "detail" && (
          <ProductDetailView
            product={allProducts.find((p) => p.id === selectedId)}
            currentUser={user}
            onBack={() => setScreen("catalog")}
            onCreateOrder={handleCreateOrder}
          />
        )}

        {screen === "orders" && isStaff && (
          <OrdersView
            orders={orders}
            currentUser={user}
            onUpdateStatus={(id, status) =>
              setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)))
            }
            onDeleteOrder={(id) =>
              setOrders(orders.filter((o) => o.id !== id))
            }
            onBack={() => setScreen("catalog")}
          />
        )}
      </main>
    </div>
  );
}

