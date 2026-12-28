export async function createOrder({
  items,
  address,
  phone,
  paymentMethod,
  idempotencyKey,
}) {
  const res = await fetch('/api/orders', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items,
      address,
      phone,
      paymentMethod,
      idempotencyKey,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Could not place order (${res.status})`);
  }
  return data;
}

export async function fetchMyOrders() {
  const res = await fetch('/api/orders/my', { credentials: 'include' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Could not load orders (${res.status})`);
  }
  return data.orders;
}

export async function fetchOrderById(id) {
  const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Could not load order (${res.status})`);
  }
  return data.order;
}
