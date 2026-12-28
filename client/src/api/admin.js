async function adminFetch(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function fetchAdminOrders(status = 'ALL') {
  const query = status && status !== 'ALL' ? `?status=${encodeURIComponent(status)}` : '';
  return adminFetch(`/api/admin/orders${query}`);
}

export function updateOrderStatus(orderId, status) {
  return adminFetch(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function fetchAdminDishes() {
  return adminFetch('/api/admin/dishes');
}

export function createAdminDish(payload) {
  return adminFetch('/api/admin/dishes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminDish(dishId, payload) {
  return adminFetch(`/api/admin/dishes/${encodeURIComponent(dishId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

