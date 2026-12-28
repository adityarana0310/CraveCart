import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import DishCard from '../components/DishCard';
import Button from '../components/Button';
import { fetchCategories, fetchDishes } from '../api/catalog';
import { useCart } from '../context/CartContext';

export default function Menu() {
  const { addItem } = useCart();
  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      fetchDishes({
        search,
        category,
        veg: vegOnly ? true : undefined,
      })
        .then((data) => {
          if (active) setDishes(data);
        })
        .catch((err) => {
          if (active) setError(err.message);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, vegOnly]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-primary">
              Full Menu
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              Search dishes, filter by category, or switch to veg-only.
            </p>
          </div>
          <span className="text-sm font-semibold text-neutral-500">
            {loading ? 'Loading...' : `${dishes.length} ${dishes.length === 1 ? 'dish' : 'dishes'}`}
          </span>
        </div>

        {/* Search & Veg Filter */}
        <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-surface p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search biryani, pizza, paneer, restaurant..."
            aria-label="Search dishes"
            className="w-full rounded-full border border-black/10 bg-background px-5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 sm:max-w-md"
          />

          <button
            type="button"
            onClick={() => setVegOnly((prev) => !prev)}
            aria-pressed={vegOnly}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              vegOnly
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-black/10 bg-background text-text hover:bg-black/5'
            }`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                vegOnly ? 'bg-emerald-600' : 'bg-neutral-400'
              }`}
            />
            Veg Only
          </button>
        </div>

        {/* Category Chips */}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button
            variant={category === 'All' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setCategory('All')}
          >
            All
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={category === cat.name ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setCategory(cat.name)}
            >
              <span>{cat.icon}</span>
              {cat.name}
            </Button>
          ))}
        </div>

        {/* Results */}
        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface" />
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl bg-red-50 p-6 text-sm text-red-700">
            Could not load menu: {error}
          </div>
        ) : dishes.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-surface p-12 text-center shadow-sm">
            <p className="text-lg font-bold text-primary">No matching dishes</p>
            <p className="mt-1 text-sm text-neutral-600">
              Try clearing your search or turning off the Veg Only filter.
            </p>
            <div className="mt-5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                  setVegOnly(false);
                }}
              >
                Reset filters
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((dish) => (
              <DishCard key={dish.id} dish={dish} onAdd={addItem} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

