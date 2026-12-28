import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DishCard from '../components/DishCard';
import Button from '../components/Button';
import { fetchRestaurantById } from '../api/catalog';
import { useCart } from '../context/CartContext';

export default function Restaurant() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchRestaurantById(id)
      .then((data) => {
        if (active) setRestaurant(data);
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
  }, [id]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/menu"
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          ← Back to menu
        </Link>

        {loading ? (
          <div className="mt-6 space-y-6">
            <div className="h-56 animate-pulse rounded-3xl bg-surface" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-8 text-center text-red-700">
            <p className="font-bold">Could not load restaurant</p>
            <p className="mt-1 text-sm">{error}</p>
            <div className="mt-4">
              <Link to="/menu">
                <Button variant="outline" size="sm">
                  Browse menu
                </Button>
              </Link>
            </div>
          </div>
        ) : restaurant ? (
          <>
            <div className="mt-6 overflow-hidden rounded-3xl bg-surface shadow-sm">
              <div className="grid md:grid-cols-3">
                <div className="aspect-[16/9] md:aspect-auto md:col-span-1">
                  <img
                    src={restaurant.imageUrl}
                    alt={restaurant.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-2">
                  <span
                    className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      restaurant.isOpen
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        restaurant.isOpen ? 'bg-emerald-600' : 'bg-neutral-400'
                      }`}
                    />
                    {restaurant.isOpen ? 'Open now' : 'Currently closed'}
                  </span>
                  <h1 className="mt-3 text-3xl font-extrabold text-primary">
                    {restaurant.name}
                  </h1>
                  <div className="mt-3 flex flex-wrap gap-5 text-sm font-medium text-neutral-600">
                    <span>★ {restaurant.rating} rating</span>
                    <span>• {restaurant.deliveryMinutes} min delivery</span>
                    <span>• {restaurant.dishes.length} dishes available</span>
                  </div>
                </div>
              </div>
            </div>

            <section className="mt-10">
              <h2 className="text-2xl font-extrabold text-primary">Menu</h2>
              {restaurant.dishes.length === 0 ? (
                <div className="mt-4 rounded-2xl bg-surface p-10 text-center text-sm text-neutral-600">
                  No dishes are currently available from this restaurant.
                </div>
              ) : (
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {restaurant.dishes.map((dish) => (
                    <DishCard key={dish.id} dish={dish} onAdd={addItem} />
                  ))}
                </div>
              )}
            </section>
          </>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}

