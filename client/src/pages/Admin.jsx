import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import {
  createAdminDish,
  fetchAdminDishes,
  fetchAdminOrders,
  updateAdminDish,
  updateOrderStatus,
} from '../api/admin';
import { fetchCategories, fetchRestaurants } from '../api/catalog';
import { formatRupees } from '../data/sampleData';

const STATUS_FILTERS = [
  'ALL',
  'PLACED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

const NEXT_STATUSES = {
  PLACED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

const EMPTY_FORM = {
  restaurantId: '',
  categoryId: '',
  name: '',
  description: '',
  priceRupees: '',
  calories: '',
  isVeg: true,
  imageUrl: '',
};

export default function Admin() {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dishes, setDishes] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadOrders = async (status = statusFilter) => {
    const data = await fetchAdminOrders(status);
    setOrders(data.orders);
  };

  const loadDishesAndMeta = async () => {
    const [dishData, restData, catData] = await Promise.all([
      fetchAdminDishes(),
      fetchRestaurants(),
      fetchCategories(),
    ]);
    setDishes(dishData.dishes);
    setRestaurants(restData);
    setCategories(catData);
    setForm((prev) => ({
      ...prev,
      restaurantId: prev.restaurantId || restData[0]?.id || '',
      categoryId: prev.categoryId || catData[0]?.id || '',
    }));
  };

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([loadOrders(statusFilter), loadDishesAndMeta()])
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleFilterChange = async (nextFilter) => {
    setStatusFilter(nextFilter);
    setError('');
    try {
      await loadOrders(nextFilter);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStatusUpdate = async (orderId, nextStatus) => {
    setError('');
    try {
      await updateOrderStatus(orderId, nextStatus);
      await loadOrders(statusFilter);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleAvailability = async (dish) => {
    setError('');
    try {
      await updateAdminDish(dish.id, { isAvailable: !dish.isAvailable });
      await loadDishesAndMeta();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditDish = (dish) => {
    setEditingId(dish.id);
    setForm({
      restaurantId: dish.restaurantId,
      categoryId: dish.categoryId,
      name: dish.name,
      description: dish.description,
      priceRupees: String(dish.price / 100),
      calories: String(dish.calories),
      isVeg: dish.isVeg,
      imageUrl: dish.imageUrl,
    });
    setTab('dishes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      restaurantId: restaurants[0]?.id || '',
      categoryId: categories[0]?.id || '',
    });
  };

  const handleSaveDish = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        restaurantId: form.restaurantId,
        categoryId: form.categoryId,
        name: form.name,
        description: form.description,
        price: Math.round(Number(form.priceRupees) * 100),
        calories: Number(form.calories),
        isVeg: Boolean(form.isVeg),
        imageUrl: form.imageUrl,
      };
      if (editingId) {
        await updateAdminDish(editingId, payload);
      } else {
        await createAdminDish(payload);
      }
      handleCancelEdit();
      await loadDishesAndMeta();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-primary">Admin Dashboard</h1>
            <p className="mt-1 text-sm text-neutral-600">
              Manage orders, update statuses, and maintain dishes.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant={tab === 'orders' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTab('orders')}
            >
              Orders ({orders.length})
            </Button>
            <Button
              variant={tab === 'dishes' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTab('dishes')}
            >
              Dishes ({dishes.length})
            </Button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-8 h-64 animate-pulse rounded-2xl bg-surface" />
        ) : tab === 'orders' ? (
          <section className="mt-6">
            <div className="flex flex-wrap gap-2">
              {STATUS_FILTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleFilterChange(s)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    statusFilter === s
                      ? 'bg-primary text-white'
                      : 'bg-surface text-neutral-600 hover:bg-black/5'
                  }`}
                >
                  {s.replaceAll('_', ' ')}
                </button>
              ))}
            </div>

            {orders.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-surface p-10 text-center text-sm text-neutral-600">
                No orders found for this status.
              </div>
            ) : (
              <div className="mt-6 overflow-x-auto rounded-2xl bg-surface shadow-sm">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="border-b border-black/10 bg-background/60 text-xs uppercase tracking-wider text-neutral-500">
                    <tr>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Restaurant</th>
                      <th className="px-4 py-3">Items</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5">
                    {orders.map((order) => (
                      <tr key={order.id} className="align-top">
                        <td className="px-4 py-3">
                          <p className="font-semibold text-text">{order.user.name}</p>
                          <p className="text-xs text-neutral-500">{order.user.email}</p>
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {order.restaurant.name}
                        </td>
                        <td className="px-4 py-3 text-xs text-neutral-700">
                          {order.items
                            .map((i) => `${i.quantity}× ${i.dish.name}`)
                            .join(', ')}
                        </td>
                        <td className="px-4 py-3 font-bold text-primary">
                          {formatRupees(order.total)}
                        </td>
                        <td className="px-4 py-3 text-xs text-neutral-500">
                          {new Date(order.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-background px-2.5 py-1 text-xs font-bold text-primary">
                            {order.status.replaceAll('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {(NEXT_STATUSES[order.status] || []).map((next) => (
                              <Button
                                key={next}
                                variant={next === 'CANCELLED' ? 'outline' : 'accent'}
                                size="sm"
                                className="px-3 py-1 text-xs"
                                onClick={() => handleStatusUpdate(order.id, next)}
                              >
                                {next === 'CANCELLED'
                                  ? 'Cancel'
                                  : `→ ${next.replaceAll('_', ' ')}`}
                              </Button>
                            ))}
                            {(NEXT_STATUSES[order.status] || []).length === 0 && (
                              <span className="text-xs text-neutral-400">Final</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          <section className="mt-6 grid gap-8 lg:grid-cols-3">
            {/* Add / Edit dish form */}
            <form
              onSubmit={handleSaveDish}
              className="h-fit space-y-3 rounded-2xl bg-surface p-6 shadow-sm"
            >
              <h2 className="text-lg font-extrabold text-primary">
                {editingId ? 'Edit Dish' : 'Add New Dish'}
              </h2>

              <select
                required
                value={form.restaurantId}
                onChange={(e) => setForm({ ...form, restaurantId: e.target.value })}
                className="w-full rounded-xl border border-black/15 bg-background px-3 py-2 text-sm"
              >
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>

              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="w-full rounded-xl border border-black/15 bg-background px-3 py-2 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                required
                placeholder="Dish name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-black/15 bg-background px-3 py-2 text-sm"
              />

              <textarea
                rows={2}
                required
                placeholder="Short description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-black/15 bg-background px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  placeholder="Price (₹)"
                  value={form.priceRupees}
                  onChange={(e) => setForm({ ...form, priceRupees: e.target.value })}
                  className="w-full rounded-xl border border-black/15 bg-background px-3 py-2 text-sm"
                />
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="Calories"
                  value={form.calories}
                  onChange={(e) => setForm({ ...form, calories: e.target.value })}
                  className="w-full rounded-xl border border-black/15 bg-background px-3 py-2 text-sm"
                />
              </div>

              <input
                type="url"
                required
                placeholder="Image URL"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full rounded-xl border border-black/15 bg-background px-3 py-2 text-sm"
              />

              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={form.isVeg}
                  onChange={(e) => setForm({ ...form, isVeg: e.target.checked })}
                />
                Vegetarian dish
              </label>

              <div className="flex gap-2 pt-2">
                <Button type="submit" variant="primary" size="sm" className="flex-1" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Dish'}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" size="sm" onClick={handleCancelEdit}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>

            {/* Dish list (no hard delete) */}
            <div className="space-y-3 lg:col-span-2">
              {dishes.map((dish) => (
                <article
                  key={dish.id}
                  className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="h-16 w-20 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1">
                    <p className="font-bold text-text">
                      {dish.name}{' '}
                      <span className="text-xs font-normal text-neutral-500">
                        ({dish.restaurant.name} • {dish.category.name})
                      </span>
                    </p>
                    <p className="text-xs text-neutral-600">
                      {formatRupees(dish.price)} • {dish.calories} kcal •{' '}
                      {dish.isVeg ? 'Veg' : 'Non-Veg'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="px-3 py-1 text-xs"
                      onClick={() => handleEditDish(dish)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant={dish.isAvailable ? 'accent' : 'primary'}
                      size="sm"
                      className="px-3 py-1 text-xs"
                      onClick={() => handleToggleAvailability(dish)}
                    >
                      {dish.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}

