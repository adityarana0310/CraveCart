export default function Footer() {
  return (
    <footer className="bg-primary text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-text font-extrabold">
                C
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                Crave<span className="text-accent">Cart</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              Fresh, chef-crafted meals delivered straight to your doorstep.
              Built as an academic full-stack project with React, Express, Prisma &amp; Supabase.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-accent">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li><a href="#home" className="hover:text-white">Home</a></li>
              <li><a href="#categories" className="hover:text-white">Categories</a></li>
              <li><a href="#dishes" className="hover:text-white">Popular Dishes</a></li>
              <li><a href="#reviews" className="hover:text-white">Reviews</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-accent">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li><a href="#home" className="hover:text-white">Sign in</a></li>
              <li><a href="#home" className="hover:text-white">Create account</a></li>
              <li><a href="#home" className="hover:text-white">Track order</a></li>
              <li><a href="#home" className="hover:text-white">Admin dashboard</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-accent">
              Demo Info
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>Mon – Sun: 10 AM – 11 PM</li>
              <li>Payments: Cash &amp; Mock UPI</li>
              <li>support@cravecart.demo</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/65 sm:flex-row">
          <p>© {new Date().getFullYear()} CraveCart. Academic project — not a commercial service.</p>
          <p>Designed with Tailwind CSS &amp; Plus Jakarta Sans.</p>
        </div>
      </div>
    </footer>
  );
}

