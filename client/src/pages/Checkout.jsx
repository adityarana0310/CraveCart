import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import { useCart } from '../context/CartContext';
import { createOrder } from '../api/orders';
import { formatRupees } from '../data/sampleData';

export default function Checkout() {
  const { cart, subtotalPaise, deliveryFeePaise, taxPaise, totalPaise, clearCart } =
    useCart();

  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  // Stable key for this checkout attempt so double-clicks cannot create duplicates
  const idempotencyKeyRef = useRef(crypto.randomUUID());

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || cart.items.length === 0) return;

    setError('');
    setSubmitting(true);
    try {
      const payload = {
        items: cart.items.map((item) => ({
          dishId: item.id,
          quantity: item.quantity,
        })),
        address,
        phone,
        paymentMethod,
        idempotencyKey: idempotencyKeyRef.current,
      };

      const data = await createOrder(payload);
      setPlacedOrder(data.order);
      clearCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {placedOrder ? (
          <div className="rounded-3xl bg-surface p-8 text-center shadow-sm">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
              ✓
            </span>
            <h1 className="mt-4 text-3xl font-extrabold text-primary">
              Order Placed!
            </h1>
            <p className="mt-2 text-sm text-neutral-600">
              Order ID: <span className="font-mono font-semibold">{placedOrder.id}</span>
            </p>
            <div className="mx-auto mt-6 max-w-md rounded-2xl bg-background p-5 text-left text-sm">
              <p className="font-bold text-primary">{placedOrder.restaurant.name}</p>
              <p className="mt-1 text-neutral-600">
                Payment: {placedOrder.paymentMethod === 'UPI' ? 'Mock UPI' : 'Cash on Delivery'}
              </p>
              <p className="mt-1 text-neutral-600">Status: {placedOrder.status}</p>
              <p className="mt-3 text-base font-extrabold text-primary">
                Total charged: {formatRupees(placedOrder.total)}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to={`/orders/${placedOrder.id}`}>
                <Button variant="accent">Track Order</Button>
              </Link>
              <Link to="/orders">
                <Button variant="primary">My Orders</Button>
              </Link>
              <Link to="/menu">
                <Button variant="outline">Order more</Button>
              </Link>
            </div>
          </div>
        ) : cart.items.length === 0 ? (
          <div className="rounded-3xl bg-surface p-12 text-center shadow-sm">
            <h1 className="text-2xl font-extrabold text-primary">Your cart is empty</h1>
            <p className="mt-2 text-sm text-neutral-600">
              Add dishes to your cart before checking out.
            </p>
            <div className="mt-6">
              <Link to="/menu">
                <Button variant="accent">Browse Menu</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-2">
              <h1 className="text-3xl font-extrabold text-primary">Checkout</h1>
              <p className="mt-1 text-sm text-neutral-600">
                Totals are verified securely on the server before your order is saved.
              </p>

              {error && (
                <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <form
                onSubmit={handleSubmit}
                className="mt-6 space-y-5 rounded-2xl bg-surface p-6 shadow-sm"
              >
                <div>
                  <label htmlFor="address" className="block text-sm font-semibold">
                    Delivery Address
                  </label>
                  <textarea
                    id="address"
                    rows={3}
                    required
                    minLength={5}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Flat / House No., Street, Landmark, City"
                    className="mt-1.5 w-full rounded-xl border border-black/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="mt-1.5 w-full rounded-xl border border-black/15 bg-background px-4 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div>
                  <span className="block text-sm font-semibold">Payment Method (Mock)</span>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {[
                      { value: 'CASH', label: 'Cash on Delivery' },
                      { value: 'UPI', label: 'Mock UPI' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPaymentMethod(opt.value)}
                        className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                          paymentMethod === opt.value
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-black/10 bg-background text-text hover:bg-black/5'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  className="w-full"
                  disabled={submitting}
                >
                  {submitting ? 'Placing order...' : `Place Order • ${formatRupees(totalPaise)}`}
                </Button>
              </form>
            </div>

            <aside className="h-fit rounded-2xl bg-surface p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-primary">Order Summary</h2>
              <p className="mt-1 text-xs font-medium text-neutral-500">
                {cart.restaurantName}
              </p>

              <ul className="mt-4 space-y-2 text-sm">
                {cart.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-2">
                    <span className="text-neutral-700">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="font-semibold">
                      {formatRupees(item.pricePaise * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-black/10 pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Subtotal</dt>
                  <dd className="font-semibold">{formatRupees(subtotalPaise)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Delivery</dt>
                  <dd className="font-semibold">
                    {deliveryFeePaise === 0 ? 'FREE' : formatRupees(deliveryFeePaise)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-600">GST (5%)</dt>
                  <dd className="font-semibold">{formatRupees(taxPaise)}</dd>
                </div>
                <div className="flex justify-between border-t border-black/10 pt-2 text-base font-extrabold text-primary">
                  <dt>Total</dt>
                  <dd>{formatRupees(totalPaise)}</dd>
                </div>
              </dl>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

