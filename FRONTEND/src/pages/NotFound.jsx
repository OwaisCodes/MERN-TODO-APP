import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <main className="not-found">
      <h1>404</h1>
      <h2>Page not found</h2>
      <p>The page you're looking for doesn't exist.</p>
      <Link to="/dashboard">Go to dashboard</Link>
    </main>
  );
};

export default NotFound;