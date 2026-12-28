import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-text">
      <Navbar />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <span className="text-6xl font-extrabold text-primary">404</span>
        <h1 className="mt-4 text-2xl font-extrabold text-text">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          The page you are looking for does not exist or may have been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/">
            <Button variant="primary">Back to Home</Button>
          </Link>
          <Link to="/menu">
            <Button variant="accent">Browse Menu</Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}

