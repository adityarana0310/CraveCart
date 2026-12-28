import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import CategoryCard from '../components/CategoryCard';
import DishCard from '../components/DishCard';
import ReviewCard from '../components/ReviewCard';
import Footer from '../components/Footer';
import { fetchCategories, fetchDishes } from '../api/catalog';
import { useCart } from '../context/CartContext';
import { REVIEWS } from '../data/sampleData';

export default function Home() {
  const { addItem } = useCart();
  const [categories, setCategories] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([fetchCategories(), fetchDishes()])
      .then(([catData, dishData]) => {
        if (!active) return;
        setCategories(catData);
        setDishes(dishData);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredDishes =
    selectedCategory === 'All'
      ? dishes.slice(0, 6)
      : dishes.filter((dish) => dish.category === selectedCategory);

  const handleCategoryClick = (name) => {
    setSelectedCategory((prev) => (prev === name ? 'All' : name));
  };

  return (
    <div id="home" className="min-h-screen flex flex-col bg-background text-text">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 lg:px-8 lg:pt-8">
          <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-white shadow-sm sm:px-10 sm:py-14 lg:px-14 lg:py-16">
            <div className="grid items-center gap-10 lg:grid-cols-2">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-accent">
                  <span className="h-2 w-2 rounded-full bg-accent" />
                  Fresh food, delivered in 25 mins
                </span>

                <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                  Delicious meals,{' '}
                  <span className="text-accent">delivered hot</span> to your door.
                </h1>

                <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
                  Order from your favorite local kitchens on CraveCart. Browse curated
                  categories, filter veg dishes easily, and track every order live.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link to="/menu">
                    <Button variant="accent" size="lg">
                      Explore Menu
                    </Button>
                  </Link>
                  <a href="#categories">
                    <Button
                      variant="outline"
                      size="lg"
                      className="border-white/30 bg-transparent text-white hover:bg-white/10"
                    >
                      Browse Categories
                    </Button>
                  </a>
                </div>

                <div className="mt-8 flex flex-wrap gap-6 border-t border-white/15 pt-6 text-sm">
                  <div>
                    <p className="text-xl font-extrabold text-accent">30+</p>
                    <p className="text-xs text-white/70">Curated Dishes</p>
                  </div>
                  <div>
                    <p className="text-xl font-extrabold text-accent">25 min</p>
                    <p className="text-xs text-white/70">Avg. Delivery</p>
                  </div>
                  <div>
                    <p className="text-xl font-extrabold text-accent">4.8 ★</p>
                    <p className="text-xs text-white/70">Customer Rating</p>
                  </div>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-md lg:max-w-none">
                <div className="overflow-hidden rounded-2xl bg-white/10 p-2 shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80"
                    alt="Freshly prepared gourmet bowls and dishes"
                    className="aspect-[4/3] w-full rounded-xl object-cover"
                  />
                </div>
                <div className="mt-3 inline-flex items-center gap-2 rounded-2xl bg-surface px-4 py-2.5 text-text shadow-lg sm:absolute sm:-bottom-4 sm:-left-4 sm:mt-0">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/20 text-base">
                    ⚡
                  </span>
                  <div className="text-left">
                    <p className="text-xs font-bold leading-tight">Free delivery</p>
                    <p className="text-[11px] text-neutral-500">On orders above ₹299</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section id="categories" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
                Browse by category
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                Tap a category to filter the dishes below.
              </p>
            </div>
            {selectedCategory !== 'All' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedCategory('All')}
              >
                Show popular picks
              </Button>
            )}
          </div>

          {loading ? (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-32 animate-pulse rounded-2xl bg-surface" />
              ))}
            </div>
          ) : error ? (
            <div className="mt-6 rounded-2xl bg-red-50 p-6 text-sm text-red-700">
              Could not load categories: {error}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  isActive={selectedCategory === category.name}
                  onClick={handleCategoryClick}
                />
              ))}
            </div>
          )}
        </section>

        {/* Popular Dishes */}
        <section id="dishes" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
                {selectedCategory === 'All' ? 'Popular dishes' : `${selectedCategory} picks`}
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                Live menu from Supabase with transparent ₹ pricing.
              </p>
            </div>
            <Link to="/menu">
              <Button variant="outline" size="sm">
                View full menu →
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-surface" />
              ))}
            </div>
          ) : error ? (
            <div className="mt-6 rounded-2xl bg-red-50 p-6 text-sm text-red-700">
              Could not load dishes: {error}
            </div>
          ) : filteredDishes.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-surface p-10 text-center text-sm text-neutral-600">
              No dishes found in this category.
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDishes.map((dish) => (
                <DishCard key={dish.id} dish={dish} onAdd={addItem} />
              ))}
            </div>
          )}
        </section>

        {/* Reviews */}
        <section id="reviews" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-primary sm:text-3xl">
              What food lovers say
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Sample customer reviews from our community.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </section>

        {/* Promo Banner */}
        <section className="mx-auto max-w-7xl px-4 pt-4 pb-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-accent px-6 py-10 text-text shadow-sm sm:flex-row sm:items-center sm:px-12 sm:py-12">
            <div className="max-w-xl">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Hungry right now?
              </h2>
              <p className="mt-2 text-sm font-medium text-text/80 sm:text-base">
                Browse all 30 dishes from 5 local kitchens and build your order in seconds.
              </p>
            </div>
            <Link to="/menu">
              <Button variant="primary" size="lg">
                Order Now
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
