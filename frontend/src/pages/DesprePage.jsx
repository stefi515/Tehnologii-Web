import { Link } from "react-router-dom";

export default function DesprePage() {
  return (
    <section className="panel">
      <h2>About PhotoGear Store</h2>
      <p>
        PhotoGear Store is a marketplace for cameras, lenses, lighting, tripods and
        film classics, built step by step throughout the semester for the Web
        Technologies course.
      </p>

      <h3>For buyers</h3>
      <ul>
        <li>
          Browse the <Link to="/shop">Shop</Link> without an account: search, filter by
          category, condition and price, and sort the results.
        </li>
        <li>Add products to the cart; the cart is kept in your browser.</li>
        <li>
          Log in to place an order. Prices and the total are calculated on the server,
          and the products you buy are marked as sold.
        </li>
      </ul>

      <h3>For sellers</h3>
      <ul>
        <li>Each seller manages only their own listings: add, edit, delete, stock.</li>
        <li>Listings have a price, brand, description, specs and an uploaded photo.</li>
      </ul>

      <p>
        Stack: React, Vite, React Router, CSS Modules, Node.js, Express, MariaDB,
        JWT authentication, Multer for uploads, Docker Compose with nginx.
      </p>
      <p className="info">
        Product photos in the demo data are free photos from Pexels.
      </p>
    </section>
  );
}
