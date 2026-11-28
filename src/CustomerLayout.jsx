


import { useState } from "react";
import {
  Outlet,
  useNavigate,
  Link,
  Navigate,
  useLocation,
} from "react-router-dom";
import { supabase } from "./supabase";
import "./pages/CustomerDashboard.css";

function CustomerLayout({ currentUser, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [lang, setLang] = useState("ar");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAr = lang === "ar";

  const navigateAndClose = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(isAr ? "حدث خطأ أثناء تسجيل الخروج" : "Logout failed");
      return;
    }

    localStorage.removeItem("sarfhaCurrentUser");
    onLogout?.();
    navigate("/login", { replace: true });
  };

  if (!currentUser || currentUser.role !== "customer") {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="customer-dashboard" dir={isAr ? "rtl" : "ltr"}>
      <header className="customer-header">
        <Link to="/" className="customer-brand">
          <span className="customer-brand-icon">♻</span>
          <span className="customer-brand-text">
            <strong>صرفها</strong>
            <small>Sarrafha</small>
          </span>
        </Link>

        <div className="customer-header-actions">
          <button
            className="customer-language-btn"
            onClick={() => setLang(isAr ? "en" : "ar")}
          >
            {isAr ? "EN" : "عربي"}
          </button>

          <button
            className="customer-mobile-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isAr ? "فتح القائمة" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </header>

      {isMobileMenuOpen && (
        <button
          className="customer-menu-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-label={isAr ? "إغلاق القائمة" : "Close menu"}
        />
      )}

      <aside
        className={`customer-sidebar ${
          isMobileMenuOpen ? "mobile-menu-open" : ""
        }`}
      >
        <h3>{isAr ? "القائمة الرئيسية" : "MAIN MENU"}</h3>

        <button
          className={
            location.pathname === "/customer-dashboard" ? "active" : ""
          }
          onClick={() => navigateAndClose("/customer-dashboard")}
        >
          {isAr ? "الرئيسية" : "Dashboard"}
        </button>

        <button onClick={() => navigateAndClose("/")}>
          {isAr ? "تصفح المنتجات" : "Browse Products"}
        </button>

        <button
          className={location.pathname === "/my-orders" ? "active" : ""}
          onClick={() => navigateAndClose("/my-orders")}
        >
          {isAr ? "طلباتي" : "My Orders"}
        </button>

        <button
          onClick={() => {
            navigateAndClose("/customer-dashboard");
            setTimeout(() => {
              document
                .getElementById("customer-account")
                ?.scrollIntoView({ behavior: "smooth" });
            }, 100);
          }}
        >
          {isAr ? "بيانات حسابي" : "My Account"}
        </button>

        <div className="customer-sidebar-bottom">
          <button onClick={handleLogout}>
            {isAr ? "تسجيل الخروج" : "Logout"}
          </button>
        </div>
      </aside>

      <main className="customer-content">
        <Outlet context={{ isAr, currentUser }} />
      </main>
    </div>
  );
}

export default CustomerLayout;
