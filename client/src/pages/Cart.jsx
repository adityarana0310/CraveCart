import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import { useCart } from '../context/CartContext';
import { formatRupees } from '../data/sampleData';

export default function Cart() {
  const {
    cart,
    subtotalPaise,
    deliveryFeePaise,
    taxPaise,
    totalPaise,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-primary">
              Your Cart
            </h1>
            {cart.restaurantName && (
              <p className="mt-1 text-sm text-neutral-600">
                Ordering from{' '}
                <Link
                  to={`/restaurants/${cart.restaurantId}`}
                  className="font-semibold text-primary hover:underline"
                >
                  {cart.restaurantName}
                </Link>
              </p>
            )}
          </div>

          {cart.items.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearCart}>
              Clear cart
            </Button>
          )}
        </div>

        {cart.items.length === 0 ? (
          <div className="mt-10 rounded-3xl bg-surface p-12 text-center shadow-sm">
            <p className="text-xl font-bold text-primary">Your cart is empty</p>
            <p className="mt-2 text-sm text-neutral-600">
              Explore our menu and add your favorite dishes to get started.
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
          <div className="mt-8 grid gap-8 lg:grid-cols-3">
            {/* Items */}
            <div className="space-y-4 lg:col-span-2">
              {cart.items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl bg-surface p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-20 w-24 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1">
                    <h2 className="font-bold text-text">{item.name}</h2>
                    <p className="text-xs text-neutral-500">
                      {item.isVeg ? 'Veg' : 'Non-Veg'} • {formatRupees(item.pricePaise)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center gap-2 rounded-full bg-background p-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-sm font-bold shadow-sm cursor-pointer hover:bg-black/5"
                      >
                        −
                      </button>
                      <span className="min-w-6 text-center text-sm font-bold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-sm font-bold shadow-sm cursor-pointer hover:bg-black/5"
                      >
                        +
                      </button>
                    </div>

                    <span className="min-w-20 text-right text-sm font-extrabold text-primary">
                      {formatRupees(item.pricePaise * item.quantity)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {/* Bill Summary */}
            <aside className="h-fit rounded-2xl bg-surface p-6 shadow-sm">
              <h2 className="text-lg font-extrabold text-primary">Bill Summary</h2>

              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Subtotal</dt>
                  <dd className="font-semibold">{formatRupees(subtotalPaise)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-600">Delivery fee</dt>
                  <dd className="font-semibold">
                    {deliveryFeePaise === 0 ? (
                      <span className="text-emerald-700">FREE</span>
                    ) : (
                      formatRupees(deliveryFeePaise)
                    )}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-neutral-600">GST (5%)</dt>
                  <dd className="font-semibold">{formatRupees(taxPaise)}</dd>
                </div>
                <div className="flex justify-between border-t border-black/10 pt-3 text-base font-extrabold text-primary">
                  <dt>Total</dt>
                  <dd>{formatRupees(totalPaise)}</dd>
                </div>
              </dl>

              {subtotalPaise < 29900 && (
                <p className="mt-3 text-xs text-neutral-500">
                  Add {formatRupees(29900 - subtotalPaise)} more for free delivery.
                </p>
              )}

              <Link to="/checkout">
                <Button variant="accent" className="mt-6 w-full">
                  Proceed to Checkout
                </Button>
              </Link>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

