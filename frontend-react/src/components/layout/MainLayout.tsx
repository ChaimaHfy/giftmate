// Main layout with navigation (public links + authenticated links + admin links)

import type { ReactNode, FormEvent } from "react";
import { useMemo, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { Container } from "../ui/Container";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

import {
  InstagramIcon,
  FacebookIcon,
  YouTubeIcon,
  LinkedInIcon,
} from "../icons/SocialIcons";
import { GiftMateLogo } from "../icons/GiftMateLogo";

// Props accepted by the main layout component.
type MainLayoutProps = {
  // Page content rendered inside the main area of the layout.
  children: ReactNode;
};

// Links visible to all users, even when not authenticated.
const publicNavLinks = [
  { to: "/catalog", label: "Catalog" },
  { to: "/gift-boxes", label: "Gift Boxes" },
  { to: "/create-gift", label: "Create Gift" },
  { to: "/cart", label: "Cart" },
];

// Main application shell with header, navigation, content area, and footer.
export function MainLayout({ children }: MainLayoutProps) {
  // Controls the visibility of the mobile navigation menu.
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Authentication state and logout action from the auth context.
  const { isAuthenticated, user, logout } = useAuth();
  // Cart items used to compute the cart badge count.
  const { items } = useCart();
  // Router navigation helper for redirects.
  const navigate = useNavigate();

  // Check whether the current user has admin privileges.
  const isAdmin = String(user?.role || "").toUpperCase() === "ADMIN";

  // count premade gift boxes as 1 and standalone products by quantity
  const cartCount = useMemo(() => {
    // Track unique premade gift boxes to avoid counting the same box multiple times.
    const premadeBoxSlugs = new Set<string>();
    // Accumulate quantities only for standalone products.
    let standaloneCount = 0;

    for (const item of items) {
      // Premade gift boxes are counted as a single unit per box slug.
      if (item.sourceBoxSlug) {
        premadeBoxSlugs.add(item.sourceBoxSlug);
      } else {
        // Standalone products are counted using their quantity.
        standaloneCount += Number(item.quantity || 1);
      }
    }

    // Total cart count = unique premade boxes + standalone product quantities.
    return premadeBoxSlugs.size + standaloneCount;
  }, [items]);

  const navLinks = useMemo(() => {
    // Guests can only see the public navigation links.
    if (!isAuthenticated) return publicNavLinks;

    // Authenticated users also get access to the orders page.
    const links = [...publicNavLinks, { to: "/orders", label: "Orders" }];

    // Admin users see additional management links.
    if (isAdmin) {
      links.push({ to: "/admin/products", label: "Admin Products" });
      links.push({ to: "/admin/orders", label: "Admin Orders" });
    }

    return links;
  }, [isAuthenticated, isAdmin]);

  // Toggle the mobile menu open/closed state.
  function toggleMenu() {
    setIsMenuOpen((prev) => !prev);
  }

  // Close the mobile menu.
  function closeMenu() {
    setIsMenuOpen(false);
  }

  // Log out the current user, close the menu, and redirect to login.
  function handleLogout() {
    logout();
    closeMenu();
    navigate("/login");
  }

  // Newsletter submit handler
  function handleNewsletterSubmit(e: FormEvent) {
    // Prevent full page reload on form submission.
    e.preventDefault();
    
  }

  return (
    <div className="app-shell">
      {/* Topbar */}
      <div className="topbar">
        <Container>
          <div className="topbar__inner">
            <span className="topbar__note">Free shipping over €50</span>
          </div>
        </Container>
      </div>

      <header className="app-header">
        <div className="app-header-inner">
          {/* Brand click navigates to Home */}
          <Link to="/" className="app-logo" onClick={closeMenu}>
            GiftMate
          </Link>

          {/* Desktop navigation */}
          <nav className="app-nav-desktop">
            <div className="app-nav-main">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    "nav-link" + (isActive ? " nav-link-active" : "")
                  }
                >
                  {/* Show a badge only for the cart link when items are present */}
                  {link.to === "/cart" ? (
                    <span className="nav-cart">
                      <span>{link.label}</span>
                      {cartCount > 0 && (
                        <span className="nav-cart__badge">{cartCount}</span>
                      )}
                    </span>
                  ) : (
                    link.label
                  )}
                </NavLink>
              ))}
            </div>

            {/* Auth area aligned to the right */}
            <div className="app-nav-auth">
              {isAuthenticated ? (
                <>
                  {/* Show the logged-in user's name if available, otherwise email */}
                  <span className="nav-user">
                    Ciao, {user?.name ?? user?.email}
                  </span>
                  <Button variant="secondary" type="button" onClick={handleLogout}>
                    Logout
                  </Button>
                </>
              ) : (
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    "nav-link" + (isActive ? " nav-link-active" : "")
                  }
                >
                  Login/Register
                </NavLink>
              )}
            </div>
          </nav>

          {/* Mobile hamburger */}
          <button
            type="button"
            className={"hamburger" + (isMenuOpen ? " hamburger-open" : "")}
            onClick={toggleMenu}
            aria-label="Toggle navigation menu"
          >
            <span className="hamburger-line" />
            <span className="hamburger-line" />
            <span className="hamburger-line" />
          </button>
        </div>

        {/* Mobile navigation */}
        {isMenuOpen && (
          <Container>
            <nav className="app-nav-mobile">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    "nav-link" + (isActive ? " nav-link-active" : "")
                  }
                  onClick={closeMenu}
                >
                  {/* Reuse the same cart badge logic in the mobile menu */}
                  {link.to === "/cart" ? (
                    <span className="nav-cart">
                      <span>{link.label}</span>
                      {cartCount > 0 && (
                        <span className="nav-cart__badge">{cartCount}</span>
                      )}
                    </span>
                  ) : (
                    link.label
                  )}
                </NavLink>
              ))}

              {/* Mobile auth action area */}
              {isAuthenticated ? (
                <Button variant="secondary" type="button" onClick={handleLogout}>
                  Logout
                </Button>
              ) : (
                <NavLink
                  to="/login"
                  className="nav-link"
                  onClick={closeMenu}
                >
                  Login/Register
                </NavLink>
              )}
            </nav>
          </Container>
        )}
      </header>

      {/* Main page content rendered inside the layout */}
      <main className="app-main">{children}</main>

      <footer className="site-footer">
        <Container>
          <div className="site-footer__grid">
            {/* COL 1: Logo */}
            <div className="site-footer__brand">
              <div className="site-footer__logo">
                <GiftMateLogo />
              </div>
            </div>

            {/* COL 2: Links */}
            <div>
              <h3 className="site-footer__title">Links</h3>
              <div className="site-footer__links">
                <Link className="site-footer__link" to="/create-gift">
                  Build a box
                </Link>
                <Link className="site-footer__link" to="/gift-boxes">
                  Premade
                </Link>
                <Link className="site-footer__link" to="/gift-boxes">
                  Corporate
                </Link>
                <Link className="site-footer__link" to="/faq">
                  FAQ
                </Link>
                <Link className="site-footer__link" to="/privacy">
                  Privacy policy
                </Link>
              </div>

              {/* Static language selector placeholder */}
              <div style={{ marginTop: 14 }}>
                <span className="site-footer__muted" style={{ fontWeight: 800 }}>
                  EN
                </span>
                <span className="site-footer__muted" style={{ margin: "0 8px" }}>
                  |
                </span>
                <span className="site-footer__muted" style={{ fontWeight: 800 }}>
                  IT
                </span>
              </div>
            </div>

            {/* COL 3: Contact + Follow */}
            <div className="site-footer__stack">
              <div>
                <h3 className="site-footer__title">Contact us</h3>
                <div className="site-footer__contact">
                  <div className="site-footer__contactRow">
                    <span className="site-footer__icon">☎</span>
                    <span>+39 000 000 000</span>
                  </div>
                  <div className="site-footer__contactRow">
                    <span className="site-footer__icon">✉</span>
                    <span>support@giftmate.com</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="site-footer__title">Follow us</h3>
                <div className="site-footer__social">
                  {/* Social links can be replaced with real URLs later */}
                  <a href="#" aria-label="Instagram">
                    <span className="site-footer__icon">
                      <InstagramIcon />
                    </span>
                  </a>
                  <a href="#" aria-label="Facebook">
                    <span className="site-footer__icon">
                      <FacebookIcon />
                    </span>
                  </a>
                  <a href="#" aria-label="YouTube">
                    <span className="site-footer__icon">
                      <YouTubeIcon />
                    </span>
                  </a>
                  <a href="#" aria-label="LinkedIn">
                    <span className="site-footer__icon">
                      <LinkedInIcon />
                    </span>
                  </a>
                </div>
              </div>
            </div>

            {/* COL 4: Newsletter */}
            <div>
              <h3 className="site-footer__title">Newsletter</h3>
              <p className="site-footer__muted">Offers, new boxes and updates.</p>

              <form
                onSubmit={handleNewsletterSubmit}
                className="site-footer__newsletterRow"
              >
                {/* Email input for newsletter subscription */}
                <Input type="email" placeholder="Email address" required />
                <button className="site-footer__join" type="submit">
                  Join
                </button>
              </form>
            </div>
          </div>

          {/* Footer bottom area with dynamic current year */}
          <div className="site-footer__bottom">
            <span>© {new Date().getFullYear()} GiftMate</span>
          </div>
        </Container>
      </footer>
    </div>
  );
}