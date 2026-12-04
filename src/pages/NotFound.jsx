import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="container-x py-24 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-3 text-3xl font-extrabold">Page not found</h1>
      <p className="mt-3 text-slate-600">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </section>
  );
}
