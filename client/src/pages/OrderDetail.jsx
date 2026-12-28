import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import StatusStepper from '../components/StatusStepper';
import Button from '../components/Button';
import { fetchOrderById } from '../api/orders';
import { formatRupees } from '../data/sampleData';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let timer = null;

    const load = (isInitial = false) => {
      if (isInitial) {
        setLoading(true);
        setError('');
      }
      fetchOrderById(id)
        .then((data) => {
          if (!active) return;
          setOrder(data);
          // Poll every 10 seconds while order is active
          if (data.status !== 'DELIVERED' && data.status !== 'CANCELLED') {
            timer = setTimeout(() => load(false), 10000);
          }
        })
        .catch((err) => {
          if (!active) return;
          setError(err.message);
        })
        .finally(() => {
          if (active && isInitial) setLoading(false);
        });
    };

    load(true);

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [id]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          ← Back to My Orders
        </Link>

        {loading ? (
          <div className="mt-6 space-y-4">
            <div className="h-32 animate-pulse rounded-2xl bg-surface" />
            <div className="h-64 animate-pulse rounded-2xl bg-surface" />
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-8 text-center text-red-700">
            <p className="font-bold">Could not load order</p>
            <p className="mt-1 text-sm">{error}</p>
            <div className="mt-4">
              <Link to="/orders">
                <Button variant="outline" size="sm">
                  Back to My Orders
                </Button>
              </Link>
            </div>
          </div>
        ) : order ? (
          <div className="mt-6 space-y-6">
            <div className="rounded-3xl bg-surface p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-extrabold text-primary">
                    {order.restaurant.name}
                  </h1>
                  <p className="mt-1 text-xs text-neutral-500">
                    Order ID: <span className="font-mono">{order.id}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    Placed on{' '}
                    {new Date(order.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
                {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                  <span className="rounded-full bg-accent/20 px-3 py-1 text-xs font-semibold text-text">
                    Auto-refreshing every 10s
                  </span>
                )}
              </div>

              <div className="mt-6">
                <StatusStepper status={order.status} />
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {/* Items */}
              <section className="rounded-2xl bg-surface p-6 shadow-sm md:col-span-2">
                <h2 className="text-lg font-extrabold text-primary">Items Ordered</h2>
                <ul className="mt-4 divide-y divide-black/5 text-sm">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-4 py-3"
                    >
                      <div>
                        <p className="font-semibold text-text">
                          {item.quantity} × {item.dish.name}
                        </p>
                        <p className="text-xs text-neutral-500">
                          {item.dish.isVeg ? 'Veg' : 'Non-Veg'} •{' '}
                          {formatRupees(item.priceAtOrder)} each
                        </p>
                      </div>
                      <span className="font-bold text-primary">
                        {formatRupees(item.priceAtOrder * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-black/10 pt-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-neutral-600">Subtotal</dt>
                    <dd className="font-semibold">{formatRupees(order.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-neutral-600">Delivery fee</dt>
                    <dd className="font-semibold">
                      {order.deliveryFee === 0 ? 'FREE' : formatRupees(order.deliveryFee)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-neutral-600">GST (5%)</dt>
                    <dd className="font-semibold">{formatRupees(order.tax)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-black/10 pt-2 text-base font-extrabold text-primary">
                    <dt>Total paid</dt>
                    <dd>{formatRupees(order.total)}</dd>
                  </div>
                </dl>
              </section>

              {/* Delivery details */}
              <aside className="h-fit rounded-2xl bg-surface p-6 shadow-sm text-sm">
                <h2 className="text-lg font-extrabold text-primary">Delivery Details</h2>
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Address
                    </p>
                    <p className="mt-0.5 text-neutral-700">{order.address}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Phone
                    </p>
                    <p className="mt-0.5 text-neutral-700">{order.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                      Payment Method
                    </p>
                    <p className="mt-0.5 font-semibold text-text">
                      {order.paymentMethod === 'UPI' ? 'Mock UPI' : 'Cash on Delivery'}
                    </p>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}

