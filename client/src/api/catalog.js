async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  return res.json();
}

export function fetchCategories() {
  return fetchJson('/api/categories');
}

export function fetchRestaurants() {
  return fetchJson('/api/restaurants');
}

export function fetchRestaurantById(id) {
  return fetchJson(`/api/restaurants/${encodeURIComponent(id)}`);
}

export function fetchDishes({ search = '', category = '', veg = undefined } = {}) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (category && category !== 'All') params.set('category', category);
  if (veg === true) params.set('veg', 'true');
  if (veg === false) params.set('veg', 'false');

  const query = params.toString();
  return fetchJson(query ? `/api/dishes?${query}` : '/api/dishes');
}

