export function enrichProduct(product, categories, orders) {
  //общий остаток
  const totalStock = product.variants.reduce((sum, v) => sum + v.quantity, 0);
  //проверка, был ли заказ этого товара в прошлом месяце
  const today = new Date();
  const prevMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const orderedLastMonth = orders.some((order) => {
    const d = new Date(order.order_date);
    const isPrevMonth =
      d.getFullYear() === prevMonthDate.getFullYear() &&
      d.getMonth() === prevMonthDate.getMonth();

    return isPrevMonth && order.items.some((item) => item.product_id === product.id);
  });

  //скидка 25, если в прошлом месяце не заказывали
  const discountPercent = orderedLastMonth ? 0 : 25;
  const discountedPrice = Math.round(product.base_price * (1 - discountPercent / 100));

  //название категории
  const category = categories.find((c) => c.id === product.category_id);

  return {
    ...product,
    categoryName: category ? category.name : "Без категории",
    totalStock,
    stockLabel: totalStock > 5 ? "много" : "мало",
    isLowStock: totalStock <= 3,
    discountPercent,
    discountedPrice,
  };
}
