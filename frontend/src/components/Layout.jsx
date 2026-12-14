import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { useCart } from "../cart/CartContext.jsx";
import styles from "./Layout.module.css";

function temaInitiala() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function navClass({ isActive }) {
  return isActive ? `${styles.link} ${styles.active}` : styles.link;
}

export default function Layout() {
  const [tema, setTema] = useState(temaInitiala);
  const { user, logout } = useAuth();
  const { produse: cos } = useCart();
  const navigate = useNavigate();

  function handleTema() {
    const noua = tema === "dark" ? "light" : "dark";
    setTema(noua);
    document.documentElement.dataset.theme = noua;
  }

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <>
      <header className={styles.header}>
        <div className={styles.inner}>
          <Link to="/shop" className={styles.logo}>
            PhotoGear Store
          </Link>
          <div className={styles.actions}>
            <nav className={styles.nav} data-testid="nav">
              <NavLink to="/shop" className={navClass}>
                Shop
              </NavLink>
              <NavLink to="/cos" className={navClass}>
                Cart
                {cos.length > 0 && <span className={styles.cartCount}>{cos.length}</span>}
              </NavLink>
              {user && (
                <>
                  <NavLink to="/" end className={navClass}>
                    My Listings
                  </NavLink>
                  <NavLink to="/comenzi" className={navClass}>
                    My Orders
                  </NavLink>
                </>
              )}
              <NavLink to="/despre" className={navClass}>
                About
              </NavLink>
              {user ? (
                <>
                  <span className={styles.user}>{user.nume}</span>
                  <button
                    className={styles.logout}
                    onClick={handleLogout}
                    data-testid="logout"
                  >
                    Log Out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className={navClass}>
                    Log In
                  </NavLink>
                  <NavLink to="/register" className={navClass}>
                    Sign Up
                  </NavLink>
                </>
              )}
            </nav>
            <button
              className={styles.themeToggle}
              onClick={handleTema}
              aria-pressed={tema === "dark"}
            >
              {tema === "dark" ? "Light Mode" : "Dark Mode"}
            </button>
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        PhotoGear Store · Web Technologies Project
      </footer>
    </>
  );
}
