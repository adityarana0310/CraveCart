import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import { fetchMyOrders } from '../api/orders';
import { formatRupees } from '../data/sampleData';

const STATUS_STYLES = {
  PLACED: 'bg-amber-50 text-amber-800',
  PREPARING: 'bg-blue-50 text-blue-800',
  OUT_FOR_DELIVERY: 'bg-indigo-50 text-indigo-800',
  DELIVERED: 'bg-emerald-50 text-emerald-800',
  CANCELLED: 'bg-red-50 text-red-700',
};

function formatStatus(status) {
  return status.replaceAll('_', ' ');
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchMyOrders()
      .then((data) => {
        if (active) setOrders(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-primary">
              My Orders
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              Newest orders appear first. Click an order to track its live status.
            </p>
          </div>
          <Link to="/menu">
            <Button variant="outline" size="sm">
              Order again
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface" />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl bg-red-50 p-6 text-sm text-red-700">
            Could not load orders: {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-surface p-12 text-center shadow-sm">
            <p className="text-xl font-bold text-primary">No orders yet</p>
            <p className="mt-2 text-sm text-neutral-600">
              Place your first order from our menu to track it here.
            </p>
            <div className="mt-6">
              <Link to="/menu">
                <Button variant="accent" size="lg">
                  Browse Menu
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {orders.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="flex flex-col gap-3 rounded-2xl bg-surface p-5 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-base font-extrabold text-primary">
                    {order.restaurant.name}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {new Date(order.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                    {' • '}
                    {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      STATUS_STYLES[order.status] || 'bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    {formatStatus(order.status)}
                  </span>
                  <span className="text-base font-extrabold text-text">
                    {formatRupees(order.total)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

