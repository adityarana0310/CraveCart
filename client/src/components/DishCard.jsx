import { Link } from 'react-router-dom';
import Button from './Button';
import { formatRupees } from '../data/sampleData';

export default function DishCard({ dish, onAdd }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.05)] transition-all hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)]">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-background">
        <img
          src={dish.imageUrl}
          alt={dish.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
            dish.isVeg
              ? 'bg-emerald-50 text-emerald-800'
              : 'bg-red-50 text-red-700'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              dish.isVeg ? 'bg-emerald-600' : 'bg-red-600'
            }`}
          />
          {dish.isVeg ? 'Veg' : 'Non-Veg'}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-surface/95 px-2.5 py-1 text-xs font-bold text-text shadow-sm">
          ★ {dish.rating}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div>
          <h3 className="text-base font-bold text-text leading-snug">
            {dish.name}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-neutral-500">
            {dish.restaurantId ? (
              <Link
                to={`/restaurants/${dish.restaurantId}`}
                className="hover:text-primary hover:underline"
              >
                {dish.restaurant}
              </Link>
            ) : (
              dish.restaurant
            )}{' '}
            • {dish.calories} kcal
          </p>
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm text-neutral-600">
          {dish.description}
        </p>

        <div className="mt-auto flex items-center justify-between pt-5">
          <span className="text-lg font-extrabold text-primary">
            {formatRupees(dish.pricePaise)}
          </span>
          <Button
            variant="primary"
            size="sm"
            onClick={() => onAdd?.(dish)}
            aria-label={`Add ${dish.name} to cart`}
          >
            + Add
          </Button>
        </div>
      </div>
    </article>
  );
}
