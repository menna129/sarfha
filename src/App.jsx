



import Signup from "./pages/Signup";
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import "./App.css";
import Login from "./pages/Login";
import Beauty from "./pages/Beauty";
import Medicine from "./pages/Medicine";
import ResetPassword from "./pages/ResetPassword";
import SupplierDashboard from "./pages/SupplierDashboard";
import AddProduct from "./pages/AddProduct";
import CustomerDashboard from "./pages/CustomerDashboard";
import Checkout from "./pages/Checkout";
import MyOrders from "./pages/MyOrders";
import SupplierLayout from "./SupplierLayout";
import { supabase, testSupabaseConnection } from "./supabase";
import CustomerLayout from "./CustomerLayout";
import ChatBot from "./ChatBot";
import {
  Recycle,
  Wallet,
  Handshake,
  Target,
  Eye,
  Heart,
  Bell
} from "lucide-react";
import LandingPage from "./pages/LandingPage";



const products = [
  {
    id: 1,
    name: "Extra Virgin Olive oil",
    ar: "زيت زيتون بكر ممتاز",
    category: "Food",
    categoryAr: "منتجات غذائية",
    oldPrice: 250,
    price: 150,
    discount: "40%",
    expiry: "30 Nov 2026",
    icon: "🫒",
    image: "Olive-oil.png",
  },
  {
    id: 2,
    name: "Fresh Bakery Box",
    ar: "علبة مخبوزات طازجة",
    category: "Food",
    categoryAr: "منتجات غذائية",
    oldPrice: 180,
    price: 90,
    discount: "50%",
    expiry: "15 Nov 2026",
    icon: "🥐",
    image: "croisant.png",
  },
  {
    id: 3,
    name: "Electric Blender",
    ar: "خلاط كهربائي",
    category: "Electronics",
    categoryAr: "أجهزة كهربائية",
    oldPrice: 1200,
    price: 850,
    discount: "29%",
    expiry: "New",
    icon: "🔌",
    image: "Blender.png",
  },
  {
    id: 4,
    name: "Organic Honey",
    ar: "عسل نحل طبيعي",
    category: "Food",
    categoryAr: "منتجات غذائية",
    oldPrice: 320,
    price: 220,
    discount: "31%",
    expiry: "20 Dec 2026",
    icon: "🍯",
    image: "Honey.png",
  },
  {
    id: 5,
    name: "Industrial Meat Grinder",
    ar: "مفرمة لحوم صناعية",
    category: "Electronics",
    categoryAr: "أجهزة مطبخ",
    oldPrice: 22000,
    price: 18500,
    discount: "16%",
    expiry: "New",
    icon: "🥩",
    image: "Meat-Grinder.png",
  },
  {
    id: 6,
    name: "Ariston Water Heater",
    ar: "سخان مياه أريستون",
    category: "Electronics",
    categoryAr: "أجهزة منزلية",
    oldPrice: 4800,
    price: 4000,
    discount: "17%",
    expiry: "New",
    icon: "🚿",
    image: "Ariston-Heater.png",
  },
  {
    id: 7,
    name: "Electric Waffle Maker",
    ar: "ماكينة وافل كهربائية",
    category: "Electronics",
    categoryAr: "أجهزة مطبخ",
    oldPrice: 1800,
    price: 1500,
    discount: "17%",
    expiry: "New",
    icon: "🧇",
    image: "Waffle-Maker.png",
  },
  {
    id: 8,
    name: "Keplin Soup Maker",
    ar: "جهاز تحضير الشوربة Keplin",
    category: "Electronics",
    categoryAr: "أجهزة مطبخ",
    oldPrice: 6000,
    price: 5000,
    discount: "17%",
    expiry: "New",
    icon: "🥣",
    image: "Keplin-Soup-Maker.png",
  },
  {
    id: 9,
    name: "KitchenAid Artisan Mixer",
    ar: "عجان كيتشن إيد أرتيزان",
    category: "Electronics",
    categoryAr: "أجهزة مطبخ",
    oldPrice: 54000,
    price: 45000,
    discount: "17%",
    expiry: "New",
    icon: "🍰",
    image: "KitchenAid-Mixer.png",
  },
  {
    id: 10,
    name: "Folding Ironing Board",
    ar: "ترابيزة مكواة قابلة للطي",
    category: "Electronics",
    categoryAr: "مستلزمات منزلية",
    oldPrice: 1450,
    price: 1200,
    discount: "17%",
    expiry: "New",
    icon: "👕",
    image: "Ironing-Board.png",
  },
  {
    id: 11,
    name: "LED Desk Lamp",
    ar: "مصباح مكتب LED",
    category: "Electronics",
    categoryAr: "إضاءة ومستلزمات مكتبية",
    oldPrice: 950,
    price: 800,
    discount: "16%",
    expiry: "New",
    icon: "💡",
    image: "Desk-Lamp.png",
  },
  {
    id: 13,
    name: "Dell Laptop",
    ar: "لابتوب Dell",
    category: "Electronics",
    categoryAr: "أجهزة إلكترونية",
    oldPrice: 30000,
    price: 25000,
    discount: "17%",
    expiry: "New",
    icon: "💻",
    image: "Dell-Laptop.png",
  },
  {
    id: 14,
    name: "Mini Refrigerator",
    ar: "ثلاجة ميني صغيرة",
    category: "Electronics",
    categoryAr: "أجهزة منزلية",
    oldPrice: 10800,
    price: 9000,
    discount: "17%",
    expiry: "New",
    icon: "🧊",
    image: "Mini-Fridge.png",
  },
  ];
  
function getProductImageSrc(image) {
  if (!image) return "";

  if (
    image.startsWith("data:") ||
    image.startsWith("http://") ||
    image.startsWith("https://")
  ) {
    return image;
  }

return `${import.meta.env.BASE_URL}${image}`;
}

function HomePage({ cart, setCart, currentUser }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
const [supplierProducts] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("sarfha_supplier_products") || "[]"
    );
  } catch {
    return [];
  }
});

const [dbProducts, setDbProducts] = useState([]);
const [supplierRatings, setSupplierRatings] = useState({});

const [supplierReviews, setSupplierReviews] = useState([]);
const [selectedSupplierId, setSelectedSupplierId] = useState(null);
const favoriteStorageKey = `sarfha_favorites_${currentUser?.id || "guest"}`;
const [favoriteIds, setFavoriteIds] = useState(() => {
  try {
    return JSON.parse(localStorage.getItem(favoriteStorageKey) || "[]");
  } catch {
    return [];
  }
});
const [showFavorites, setShowFavorites] = useState(false);
const [notifications, setNotifications] = useState([]);
const [showNotifications, setShowNotifications] = useState(false);

// Keep favorites separate for each signed-in account.
useEffect(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(favoriteStorageKey) || "[]");
    setFavoriteIds(Array.isArray(saved) ? saved : []);
  } catch {
    setFavoriteIds([]);
  }
}, [favoriteStorageKey]);

useEffect(() => {
  try {
    localStorage.setItem(favoriteStorageKey, JSON.stringify(favoriteIds));
  } catch (error) {
    console.error("Could not save favorites:", error);
  }
}, [favoriteIds, favoriteStorageKey]);

function toggleFavorite(product) {
  setFavoriteIds((current) => {
    const exists = current.some((id) => String(id) === String(product.id));
    return exists
      ? current.filter((id) => String(id) !== String(product.id))
      : [...current, product.id];
  });
}

async function markNotificationRead(notificationId) {
  if (!currentUser?.id) return;

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId)
    .eq("user_id", currentUser.id);

  if (error) {
    console.error("Could not mark notification as read:", error.message);
    return;
  }

  setNotifications((current) => current.map((item) =>
    String(item.id) === String(notificationId) ? { ...item, is_read: true } : item
  ));
}

useEffect(() => {
  let isMounted = true;
  let channel;

  async function loadNotifications() {
    if (!currentUser?.id || currentUser.role !== "customer") {
      if (isMounted) setNotifications([]);
      return;
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("id, user_id, title_ar, title_en, message_ar, message_en, product_id, is_read, created_at")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading notifications:", error.message);
      return;
    }
    if (isMounted) setNotifications(data || []);
  }

  loadNotifications();

  if (currentUser?.id && currentUser.role === "customer") {
    channel = supabase
      .channel(`customer-notifications-${currentUser.id}`)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "notifications",
        filter: `user_id=eq.${currentUser.id}`,
      }, (payload) => {
        if (isMounted) {
          setNotifications((current) => [payload.new, ...current]);
        }
      })
      .subscribe();
  }

  return () => {
    isMounted = false;
    if (channel) supabase.removeChannel(channel);
  };
}, [currentUser?.id, currentUser?.role]);

useEffect(() => {
  let isMounted = true;

  async function loadSupplierRatings() {
    const { data, error } = await supabase
      .from("supplier_reviews")
      .select("id, supplier_id, rating, comment, created_at");

    if (error) {
      console.error("Error loading supplier ratings:", error.message);
      return;
    }

    if (isMounted) {
      setSupplierReviews(data || []);
    }

    const ratingsMap = {};
    (data || []).forEach((review) => {
      if (!review.supplier_id) return;

      if (!ratingsMap[review.supplier_id]) {
        ratingsMap[review.supplier_id] = { total: 0, count: 0 };
      }

      ratingsMap[review.supplier_id].total += Number(review.rating) || 0;
      ratingsMap[review.supplier_id].count += 1;
    });

    Object.keys(ratingsMap).forEach((supplierId) => {
      const item = ratingsMap[supplierId];
      item.average = item.count ? item.total / item.count : 0;
    });

    if (isMounted) setSupplierRatings(ratingsMap);
  }

  loadSupplierRatings();

  return () => {
    isMounted = false;
  };
}, []);

useEffect(() => {
  let isMounted = true;

  async function loadProducts() {
    const [
      { data: productsData, error: productsError },
      { data: suppliersData, error: suppliersError },
    ] = await Promise.all([
      supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("supplier_profiles")
        .select("user_id, business_name_ar, business_name_en"),
    ]);

    if (productsError) {
      console.error("Error loading products:", productsError.message);
      return;
    }

    if (suppliersError) {
      console.error("Error loading suppliers:", suppliersError.message);
      return;
    }

    if (isMounted) {
      const supplierMap = Object.fromEntries(
        (suppliersData || []).map((supplier) => [
          supplier.user_id,
          supplier,
        ])
      );

      const formattedProducts = (productsData || [])
        .filter((product) => product.supplier_id)
        .map((product) => {
          const supplier = supplierMap[product.supplier_id];

          return {
            ...product,
            ar: product.name_ar || product.name,
            business_name_ar:
              supplier?.business_name_ar || "متجر صرفها",
            business_name_en:
              supplier?.business_name_en || "Sarrafha Store",
            oldPrice: Number(product.old_price || product.price),
            price: Number(product.price),
            categoryAr:
              product.category === "Food"
                ? "منتجات غذائية"
                : product.category === "Beauty"
                ? "تجميل وعناية"
                : "أجهزة كهربائية",
            icon:
              product.category === "Food"
                ? "🥐"
                : product.category === "Beauty"
                ? "💄"
                : "🔌",
            image: product.image || "",
          };
        });

      setDbProducts(formattedProducts);
    }
  }

  loadProducts();

  return () => {
    isMounted = false;
  };
}, []);

const allProducts =
  dbProducts.length > 0 || supplierProducts.length > 0
    ? [...dbProducts, ...supplierProducts]
    : products;

  const [lang, setLang] = useState("ar");
  const [category, setCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showCart, setShowCart] = useState(false);


const isAr = lang === "ar";
const categoryProducts =
  category === "All"
    ? allProducts
    : category === "Beauty"
    ? allProducts.filter(
        (p) => p.category === "Beauty" && p.subcategory !== "BeautyDevices"
      )
    : category === "BeautyDevices"
    ? allProducts.filter(
        (p) => p.category === "Beauty" && p.subcategory === "BeautyDevices"
      )
    : category === "Kids"
    ? allProducts.filter((p) => p.category?.trim() === "Kids")
    : allProducts.filter((p) => p.category === category);

const normalizedSearch = searchTerm.trim().toLocaleLowerCase();
const filteredProducts = categoryProducts.filter((product) => {
  const matchesSearch = [product.name, product.ar, product.category, product.categoryAr]
    .filter(Boolean)
    .some((value) => value.toLocaleLowerCase().includes(normalizedSearch));
  const matchesFavorites = !showFavorites || favoriteIds.some(
    (id) => String(id) === String(product.id)
  );
  return matchesSearch && matchesFavorites;
});

const productCategoryOrder = ["Food", "Electronics", "Beauty", "Kids", "Medicine"];

const groupedProducts = productCategoryOrder
  .map((groupKey) => ({
    key: groupKey,
    title: isAr
      ? ({
          Food: "قسم المنتجات الغذائية",
          Electronics: "قسم الأجهزة المنزلية والإلكترونية",
          Beauty: "قسم مستحضرات التجميل والعناية",
          Kids: "قسم مستلزمات الأطفال",
          Medicine: "قسم الأدوية",
        }[groupKey])
      : ({
          Food: "Food Products",
          Electronics: "Home & Electronics",
          Beauty: "Beauty & Personal Care",
          Kids: "Baby & Kids Supplies",
          Medicine: "Medicine",
        }[groupKey]),
    items: filteredProducts.filter((product) =>
      groupKey === "BeautyDevices"
        ? product.category === "Beauty" && product.subcategory === "BeautyDevices"
        : product.category === groupKey
    ),
  }))
  .filter((group) => group.key === "Medicine" || group.items.length > 0)
  return (
  <div className={`${isAr ? "app arabic" : "app english"} catalog-page`} dir={isAr ? "rtl" : "ltr"}>

<header className={`navbar ${menuOpen ? "menu-open" : ""}`}>
  <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
    <span className="brand-icon">♻</span>
    <span>
      <strong>صرفها</strong>
      <small>Sarrafha</small>
    </span>
  </Link>

  <button
    className="menu-toggle"
    type="button"
    onClick={() => setMenuOpen(!menuOpen)}
    aria-label="Toggle menu"
  >
    {menuOpen ? "✕" : "☰"}
  </button>
<nav>
  <Link to="/" onClick={() => setMenuOpen(false)}>
    {isAr ? "الرئيسية" : "Home"}
  </Link>

  <Link to="/products" onClick={() => setMenuOpen(false)}>
    {isAr ? "المنتجات" : "Products"}
  </Link>

  <Link to="/medicine" onClick={() => setMenuOpen(false)}>
    {isAr ? "الأدوية" : "Medicine"}
  </Link>

  <Link to="/#landing-about" onClick={() => setMenuOpen(false)}>
    {isAr ? "عن صرفها" : "About Us"}
  </Link>
</nav>
  <div className="nav-actions">
    <button
      className="language-btn"
      onClick={() => {
        setLang(isAr ? "en" : "ar");
        setMenuOpen(false);
      }}
    >
      {isAr ? "EN" : "عربي"}
    </button>

    {currentUser?.role !== "supplier" && (
      <>
        <button
          type="button"
          className="language-btn"
          onClick={() => {
            setShowFavorites((value) => !value);
            setCategory("All");
            setSearchTerm("");
            setMenuOpen(false);
            document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
          }}
          aria-label={isAr ? "عرض المفضلة" : "Show favorites"}
          title={isAr ? "مفضلتي" : "My Favorites"}
        >
          {isAr ? "المفضلة" : "Favorites"} ({favoriteIds.length})
        </button>

        <div className="notification-wrap" style={{ position: "relative" }}>
          <button
            type="button"
            className="language-btn notification-trigger"
            onClick={() => setShowNotifications((value) => !value)}
            aria-label={isAr ? "الإشعارات" : "Notifications"}
            title={isAr ? "الإشعارات" : "Notifications"}
          >
            <Bell size={18} />
            <span>{isAr ? "الإشعارات" : "Alerts"}</span>
            {notifications.filter((item) => !item.is_read).length > 0 && (
              <span className="notification-count">
                {notifications.filter((item) => !item.is_read).length}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              className="notification-dropdown"
              dir={isAr ? "rtl" : "ltr"}
              style={{
                position: "absolute",
                top: "calc(100% + 10px)",
                insetInlineEnd: 0,
                width: "min(340px, 85vw)",
                maxHeight: "380px",
                overflowY: "auto",
                zIndex: 1200,
                background: "#fff",
                border: "1px solid #e1e9dc",
                borderRadius: "14px",
                boxShadow: "0 12px 35px rgba(0,0,0,.14)",
                padding: "14px",
                color: "#173d30"
              }}
            >
              <strong>{isAr ? "إشعارات العروض" : "Offer Notifications"}</strong>
              {notifications.length === 0 ? (
                <p style={{ margin: "14px 0 4px", color: "#718078", fontSize: "13px" }}>
                  {isAr ? "مفيش إشعارات جديدة حاليًا." : "No notifications yet."}
                </p>
              ) : notifications.map((notification) => (
                <button
                  type="button"
                  key={notification.id}
                  onClick={() => {
                    markNotificationRead(notification.id);
                    const relatedProduct = allProducts.find(
                      (product) => String(product.id) === String(notification.product_id)
                    );
                    if (relatedProduct) setSelectedProduct(relatedProduct);
                    setShowNotifications(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "start",
                    border: 0,
                    borderRadius: "9px",
                    padding: "10px",
                    marginTop: "8px",
                    background: notification.is_read ? "#f7f8f5" : "#edf5e9",
                    color: "inherit",
                    cursor: "pointer"
                  }}
                >
                  <strong style={{ display: "block", fontSize: "13px" }}>
                    {isAr ? (notification.title_ar || "عرض جديد") : (notification.title_en || "New offer")}
                  </strong>
                  <span style={{ display: "block", fontSize: "12px", marginTop: "4px" }}>
                    {isAr ? (notification.message_ar || "") : (notification.message_en || "")}
                  </span>
                  <small style={{ color: "#718078" }}>
                    {notification.created_at ? new Date(notification.created_at).toLocaleDateString(isAr ? "ar-EG" : "en-US") : ""}
                  </small>
                </button>
              ))}
            </div>
          )}
        </div>
      </>
    )}

    <button
      className="cart-btn"
      onClick={() => {
        setShowCart(true);
        setMenuOpen(false);
      }}
    >
      🛒 {isAr ? "السلة" : "Cart"} (
      {cart.reduce((sum, item) => sum + (item.quantity || 1), 0)})
    </button>

    {currentUser ? (
      <Link
        to={
          currentUser.role === "supplier"
            ? "/supplier-dashboard"
            : "/customer-dashboard"
        }
        className="login-btn"
        onClick={() => setMenuOpen(false)}
      >
        {isAr ? "حسابي" : "My Account"}
      </Link>
    ) : (
      <Link
        to="/login"
        className="login-btn"
        onClick={() => setMenuOpen(false)}
      >
        {isAr ? "تسجيل الدخول" : "Login"}
      </Link>
    )}
  </div>
</header>

{!showFavorites && <section id="mobile-categories" className="mobile-discovery" aria-label={isAr ? "البحث والتصنيفات" : "Search and categories"}>
  <div className="catalog-welcome">
    <span className="catalog-welcome-kicker">{isAr ? "تسوّق بذكاء مع صرفها" : "SMARTER SHOPPING WITH SARFHA"}</span>
    <h1>{isAr ? "كل اللي محتاجاه.. في مكان واحد" : "Everything you need, in one place"}</h1>
    <p>{isAr ? "اكتشف منتجات متنوعة بأسعار أقل، واختار من عروض بتدي للمنتجات فرصة جديدة." : "Discover a variety of products at better prices and give surplus items a second chance."}</p>
  </div>
  <div className="mobile-search-wrap">
    <span className="mobile-search-icon" aria-hidden="true">⌕</span>
    <input
      type="search"
      value={searchTerm}
      onChange={(event) => {
        setSearchTerm(event.target.value);
        setCategory("All");
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
        }
      }}
      placeholder={isAr ? "بتدور على إيه؟" : "What are you looking for?"}
      aria-label={isAr ? "ابحث عن منتج" : "Search products"}
    />
    <button
      type="button"
      className="search-camera"
      aria-label={isAr ? "البحث بالصور غير متاح" : "Image search unavailable"}
      title={isAr ? "البحث بالصور غير متاح حاليًا" : "Image search is not available yet"}
      onClick={() => alert(isAr ? "البحث بالصور غير متاح حاليًا" : "Image search is not available yet")}
    >
      ▣
    </button>
  </div>

  <div className="mobile-category-heading">
    <h2>{isAr ? "تسوّق حسب القسم" : "Shop by category"}</h2>
    <button type="button" onClick={() => { setCategory("All"); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}>
      {isAr ? "عرض الكل" : "View all"}
    </button>
  </div>

  <div className="mobile-category-grid">
    {[
      { value: "Electronics", icon: "📱", ar: "الإلكترونيات", en: "Electronics" },
      { value: "Food", icon: "🥐", ar: "الأغذية", en: "Food" },
      { value: "Beauty", icon: "🧴", ar: "لوازم الجمال", en: "Beauty & Care" },
      { value: "Kids", icon: "🧸", ar: "الأطفال", en: "Kids" },
      { value: "Medicine", icon: "💊", ar: "الأدوية", en: "Medicine" },
      { value: "BeautyDevices", icon: "💆", ar: "أجهزة التجميل", en: "Beauty Devices" },
      { value: "All", icon: "🏠", ar: "المنزل والمطبخ", en: "Home & Kitchen" },
    ].map((item) => (
      <button
        type="button"
        className={`mobile-category-card ${category === item.value ? "selected" : ""}`}
        key={item.value}
        onClick={() => {
  if (item.value === "Medicine") {
    navigate("/medicine");
    setMenuOpen(false);
    return;
  }

  setCategory(item.value);
  setSearchTerm("");
  document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
}}
      >
        <span className="mobile-category-art" aria-hidden="true">{item.icon}</span>
        <strong>{isAr ? item.ar : item.en}</strong>
      </button>
    ))}
  </div>
</section>}

  {showCart && (
    <div className="modal-overlay">
      <div className="product-modal">
        <h2>{isAr ? "سلة التسوق" : "Shopping Cart"}</h2>

        {cart.length === 0 ? (
          <p>{isAr ? "السلة فارغة" : "Your cart is empty"}</p>
        ) : (
          <>
         {cart.map((item, index) => (
  <div className="cart-item" key={item.id}>
    <span>{isAr ? item.ar : item.name}</span>

    <strong>
      {item.price * (item.quantity || 1)} {isAr ? "جنيه" : "EGP"}
    </strong>
<div className="quantity-controls">
  <button
    type="button"
    className="quantity-btn"
    
onClick={() => {
      const availableStock = Number(item.availableStock);

      if (
        Number.isFinite(availableStock) &&
        item.quantity >= availableStock
      ) {
        alert(
          isAr
            ? `الكمية المتاحة ${availableStock} فقط`
            : `Only ${availableStock} items are available`
        );
        return;
      }

      setCart((currentCart) =>
        currentCart.map((cartItem, cartIndex) =>
          cartIndex === index
            ? { ...cartItem, quantity: (Number(cartItem.quantity) || 1) + 1 }
            : cartItem
        )
      );
    }}

    aria-label="Increase quantity"
  >
    +
  </button>

  <span className="quantity-number">
    {item.quantity || 1}
  </span>

  <button
    type="button"
    className="quantity-btn"
    onClick={() =>
      setCart(cart.map((p, i) =>
        i === index
          ? { ...p, quantity: Math.max(1, (p.quantity || 1) - 1) }
          : p
      ))
    }
    aria-label="Decrease quantity"
  >
    −
  </button>

  <button
    type="button"
    className="cart-remove-btn"
    onClick={() =>
      setCart(cart.filter((_, i) => i !== index))
    }
  >
    {isAr ? "حذف" : "Remove"}
  </button>
</div>
  </div>
))}

<div className="cart-total-section">
  <h3>
    {isAr ? "الإجمالي: " : "Total: "}
    {cart.reduce(
      (sum, item) => sum + item.price * (item.quantity || 1),
      0
    )}{" "}
    {isAr ? "جنيه" : "EGP"}
  </h3>

  <Link
    to="/checkout"
    className="buy-btn"
    onClick={() => setShowCart(false)}
  >
    {isAr ? "إتمام الطلب" : "Checkout"}
  </Link>
</div>

          </>
        )}

        <button className="modal-back" onClick={() => setShowCart(false)}>
          {isAr ? "إغلاق" : "Close"}
        </button>
      </div>
    </div>
  )}

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              ✦ {isAr ? "تسوّق بذكاء • قلّل الهدر" : "SHOP SMART • REDUCE WASTE"}
            </span>

            <h1>
              {isAr
                ? "اللي غيرك شايفه فائض، أنت تشوفه فرصة."
                : "What others see as surplus, you see as an opportunity."}
            </h1>

            <p>
              {isAr
                ? "اكتشف منتجات بجودة جيدة وأسعار أقل، وساعدنا نحول الفائض إلى قيمة بدل الهدر."
                : "Discover quality products at lower prices and help us turn surplus into value instead of waste."}
            </p>

            <div className="hero-actions">
              <a href="#products" className="primary-btn">
                {isAr ? "اكتشف المنتجات ←" : "Explore Products →"}
              </a>
              <a href="#about" className="secondary-btn">
                {isAr ? "اعرف أكتر" : "Learn More"}
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <strong>40%</strong>
                <span>{isAr ? "متوسط التوفير" : "Average Savings"}</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>{isAr ? "فرص أقل للهدر" : "Less Waste"}</span>
              </div>
            </div>
          </div>

        <div className="hero-visual">

  <img
    className="hero-showcase-image"
    src={`${import.meta.env.BASE_URL}sarfha-home-hero.jpg`}
    alt={isAr ? "منتجات صرفها" : "Sarrafha products"}
  />

  <div className="floating-card">
    <span>🌿</span>
    <div>
      <strong>{isAr ? "أنقذ منتجاً اليوم" : "Save a product today"}</strong>
      <small>{isAr ? "اشتري بذكاء ووفّر" : "Shop smart and save"}</small>
    </div>
  </div>
</div>


        </section>

        <section className="features">
          <div>
            
            <span>♻</span>
            <strong>{isAr ? "تقليل الهدر" : "Less Waste"}</strong>
          </div>
          <div>
            <span>🏷</span>
            <strong>{isAr ? "أسعار أقل" : "Better Prices"}</strong>
          </div>
          <div>
            <span>🤝</span>
            <strong>{isAr ? "فرص أفضل" : "Better Opportunities"}</strong>
          </div>
        </section>


        <section className="products-section" id="products">
          {!showFavorites && <div className="section-heading">
            <div>
              <span className="eyebrow">{isAr ? "اختيارات تستاهل" : "WORTH A LOOK"}</span>
              <h2>{isAr ? "كتالوج المنتجات حسب الأقسام" : "Product Catalog by Category"}</h2>
              <p>{isAr ? "اختار القسم المناسب وتصفّح المنتجات المتاحة." : "Choose a category and browse the available products."}</p>
            </div>
            <div className="desktop-catalog-search">
              <span aria-hidden="true">⌕</span>
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => { setSearchTerm(event.target.value); setCategory("All"); }}
                placeholder={isAr ? "بتدور على إيه؟" : "What are you looking for?"}
                aria-label={isAr ? "ابحث عن منتج" : "Search products"}
              />
            </div>
          </div>}
{!showFavorites && <div className="filters">
  {[
    ["All", isAr ? "الكل" : "All"],
    ["Food", isAr ? "الأغذية" : "Food"],
    ["Electronics", isAr ? "الأجهزة الكهربائية" : "Electronics"],
    ["Beauty", isAr ? "الجمال والعناية" : "Beauty & Care"],
    ["BeautyDevices", isAr ? "أجهزة التجميل" : "Beauty Devices"],
    ["Kids", isAr ? "مستلزمات الأطفال" : "Baby & Kids Supplies"],
    ["Medicine", isAr ? "الأدوية" : "Medicine"],
  ].map(([value, label]) => (
    <button
      key={value}
      className={category === value ? "filter active" : "filter"}
     onClick={() => {
  if (value === "Medicine") {
    navigate("/medicine");
    return;
  }

  setCategory(value);
}}
    >
      {label}
    </button>
  ))}
</div>}

          {showFavorites && (
            <div className="browse-sections-heading">
              <div>
                <span className="eyebrow">{isAr ? "قائمتك الخاصة" : "YOUR SAVED LIST"}</span>
                <h2>{isAr ? "منتجاتي المفضلة" : "My Favorites"}</h2>
                <p>{isAr ? `${filteredProducts.length} منتج محفوظ` : `${filteredProducts.length} saved products`}</p>
              </div>
            </div>
          )}
{!showFavorites && (
  <div className="browse-sections-heading">
    <div>
      <span className="eyebrow">
        {isAr ? "اكتشف عروض صرفها" : "DISCOVER SARFHA OFFERS"}
      </span>
      <h2>{isAr ? "تسوّق حسب القسم" : "Shop by Category"}</h2>
    </div>
  </div>
)}
<div className="product-category-groups">
  {groupedProducts.filter((group) => !showFavorites || group.items.length > 0).map((group) => (
    <section className="product-category-group" key={group.key}>
      {!showFavorites && (
        <div className="product-category-heading">
          <h3>{group.title}</h3>
          <button
            type="button"
            className="view-category-products"
            onClick={() => {
              if (group.key === "Medicine") {
                navigate("/medicine");
                return;
              }
              setCategory(group.key);
              setSearchTerm("");
              document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            {group.key === "Medicine"
              ? (isAr ? "عرض الأدوية ←" : "View Medicine →")
              : (isAr ? "عرض كل منتجات القسم ←" : "View all category products →")}
          </button>
        </div>
      )}
      <div className="product-grid">
        {(showFavorites || category === group.key
          ? group.items
          : group.items.slice(0, 3)
        ).map((product) => (
          <article className="product-card" key={product.id}>
            <div className="product-image" style={{ position: "relative" }}>
              <img
                className="product-photo"
                src={getProductImageSrc(product.image)}
                alt={isAr ? product.ar : product.name}
              />

              <button
                type="button"
                onClick={() => toggleFavorite(product)}
                aria-label={favoriteIds.some((id) => String(id) === String(product.id))
                  ? (isAr ? "إزالة من المفضلة" : "Remove from favorites")
                  : (isAr ? "إضافة للمفضلة" : "Add to favorites")}
                title={favoriteIds.some((id) => String(id) === String(product.id))
                  ? (isAr ? "إزالة من المفضلة" : "Remove from favorites")
                  : (isAr ? "إضافة للمفضلة" : "Add to favorites")}
                style={{
                  position: "absolute",
                  top: "12px",
                  insetInlineEnd: "12px",
                  zIndex: 2,
                  width: "38px",
                  height: "38px",
                  borderRadius: "50%",
                  border: "1px solid #e4e9e2",
                  background: "#fff",
                  color: favoriteIds.some((id) => String(id) === String(product.id)) ? "#d94b62" : "#527064",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  boxShadow: "0 2px 8px rgba(0,0,0,.10)"
                }}
              >
                <Heart size={19} fill={favoriteIds.some((id) => String(id) === String(product.id)) ? "currentColor" : "none"} />
              </button>

              {product.discount && (
                <span className="product-discount">
                  {isAr
                    ? `خصم ${product.discount}`
                    : `${product.discount} OFF`}
                </span>
              )}
  
            </div>

            <div className="product-info">
              <small>
                {isAr ? product.categoryAr : product.category}
              </small>

              <h3>{isAr ? product.ar : product.name}</h3>

              <p className="product-store-name">
                {isAr
                  ? (product.business_name_ar || "متجر صرفها")
                  : (product.business_name_en || "Sarrafha Store")}
              </p>

              {(() => {
                const supplierId = product.supplier_id || product.supplierId;
                const rating = supplierId ? supplierRatings[supplierId] : null;

                return (
                  <button
                    type="button"
                    className="product-supplier-rating"
                    onClick={() => {
                      if (supplierId) setSelectedSupplierId(supplierId);
                    }}
                    disabled={!supplierId}
                    aria-label={isAr ? "عرض تقييمات المورد" : "View supplier reviews"}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      margin: "5px 0 10px",
                      padding: 0,
                      fontSize: "13px",
                      color: "#527064",
                      background: "transparent",
                      border: "none",
                      fontFamily: "inherit",
                      textAlign: "start",
                      cursor: supplierId ? "pointer" : "default",
                    }}
                  >
                    {rating?.count > 0 ? (
                      <>
                        <span style={{ color: "#f5b323", letterSpacing: "1px" }}>
                          {"★".repeat(Math.round(rating.average))}
                          {"☆".repeat(5 - Math.round(rating.average))}
                        </span>
                        <strong style={{ color: "#244d3c" }}>
                          {rating.average.toFixed(1)}/5
                        </strong>
                        <span>
                          ({rating.count} {isAr ? "تقييم" : "reviews"})
                        </span>
                        <span>{isAr ? "عرض التقييمات" : "View reviews"}</span>
                      </>
                    ) : (
                      <span>
                        {isAr ? "لا توجد تقييمات للمورد بعد" : "No supplier ratings yet"}
                      </span>
                    )}
                  </button>
                );
              })()}

              <div className="price-row">
                <strong>
                  {product.price} {isAr ? "ج.م" : "EGP"}
                </strong>

                {Number(product.oldPrice) > Number(product.price) && (
                  <del>
                    {product.oldPrice} {isAr ? "ج.م" : "EGP"}
                  </del>
                )}
              </div>

              <p className="expiry">
                ⏳ {isAr ? "الصلاحية / الحالة:" : "Expiry / Condition:"} {product.expiry}
              </p>

              {product.quantity !== undefined && product.quantity !== null && (
                <p
                  className={`product-stock ${Number(product.quantity) <= 0 ? "out-of-stock" : ""}`}
                  style={{
                    color: Number(product.quantity) <= 0 ? "#b42318" : "#287653",
                    fontSize: "13px",
                    fontWeight: 700,
                    margin: "8px 0",
                  }}
                >
                  {Number(product.quantity) > 0
                    ? (isAr
                        ? `الكمية المتاحة: ${product.quantity}`
                        : `Available: ${product.quantity}`)
                    : (isAr ? "نفد المخزون" : "Out of stock")}
                </p>
              )}

              <button
                className="buy-btn"
                onClick={() => setSelectedProduct(product)}
              >
                {isAr ? "عرض التفاصيل" : "View Details"}
              </button>
            </div>
          </article>
               ))}

        {group.key === "Medicine" && group.items.length === 0 && (
          <p className="no-products-message">
            {isAr
              ? "قريبًا، سيتم إضافة منتجات الأدوية."
              : "Medicine products will be available soon."}
          </p>
        )}
      </div>
    </section>
  ))}
        
  {showFavorites && filteredProducts.length === 0 && (
    <p className="no-products-message">
      {isAr ? "لسه مفيش منتجات في المفضلة. اضغطي على القلب لحفظ المنتجات." : "No favorites yet. Tap the heart to save products."}
    </p>
  )}
  {groupedProducts.length === 0 && (
    <p className="no-products-message">
      {isAr
        ? "مفيش منتجات مطابقة لبحثك حالياً."
        : "No products match your search right now."}
    </p>
  )}
</div>
</section>
{selectedSupplierId && (
  <div
    className="modal-overlay"
    onClick={() => setSelectedSupplierId(null)}
  >
    <div
      className="product-modal supplier-reviews-modal"
      onClick={(event) => event.stopPropagation()}
      style={{ maxHeight: "80vh", overflowY: "auto" }}
      role="dialog"
      aria-modal="true"
      aria-label={isAr ? "تقييمات المورد" : "Supplier reviews"}
    >
      <button
        type="button"
        className="modal-close"
        onClick={() => setSelectedSupplierId(null)}
        aria-label={isAr ? "إغلاق" : "Close"}
      >
        ×
      </button>

      <h2>{isAr ? "تقييمات المورد" : "Supplier Reviews"}</h2>

      {(() => {
        const reviews = supplierReviews
          .filter(
            (review) =>
              String(review.supplier_id) === String(selectedSupplierId)
          )
          .sort(
            (a, b) =>
              new Date(b.created_at || 0) - new Date(a.created_at || 0)
          );

        const rating = supplierRatings[selectedSupplierId];

        return (
          <>
            {rating?.count > 0 && (
              <div style={{ marginBottom: "18px", textAlign: "center" }}>
                <strong style={{ fontSize: "25px", color: "#244d3c" }}>
                  {rating.average.toFixed(1)}/5
                </strong>
                <div style={{ color: "#f5b323", fontSize: "24px" }}>
                  {"★".repeat(Math.round(rating.average))}
                  {"☆".repeat(5 - Math.round(rating.average))}
                </div>
                <small>
                  {rating.count} {isAr ? "تقييم" : "reviews"}
                </small>
              </div>
            )}

            {reviews.length === 0 ? (
              <p>
                {isAr
                  ? "لا توجد تقييمات أو تعليقات لهذا المورد حتى الآن."
                  : "This supplier has no reviews yet."}
              </p>
            ) : (
              reviews.map((review) => (
                <div className="supplier-review-card" key={review.id}>
                  <div style={{ color: "#f5b323", fontSize: "22px" }}>
                    {"★".repeat(Number(review.rating) || 0)}
                    {"☆".repeat(5 - (Number(review.rating) || 0))}
                  </div>
                  <strong>{review.rating}/5</strong>
                  <p>
                    {review.comment ||
                      (isAr ? "بدون تعليق" : "No comment")}
                  </p>
                  {review.created_at && (
                    <small>
                      {new Date(review.created_at).toLocaleDateString(
                        isAr ? "ar-EG" : "en-US"
                      )}
                    </small>
                  )}
                </div>
              ))
            )}
          </>
        );
      })()}
    </div>
  </div>
)}

{selectedProduct && (
  <div className="modal-overlay">
    <div className="product-modal">

      <button
        className="modal-close"
        onClick={() => setSelectedProduct(null)}
      >
        ×
      </button>

<div className="modal-image">
  <img
   src={

getProductImageSrc(selectedProduct.image)

}
    alt={selectedProduct.name}
    onError={(e) => {
      e.currentTarget.style.display = "none";
    }}
  />

  <span className="discount">
    {selectedProduct.discount === "New"
      ? (isAr ? "جديد" : "New")
      : `-${selectedProduct.discount}`}
  </span>
</div>


      <div className="modal-content">
        <small>
          {isAr
            ? selectedProduct.categoryAr
            : selectedProduct.category}
        </small>

        <h2>
          {isAr
            ? selectedProduct.ar
            : selectedProduct.name}
        </h2>

        <p className="product-store-name" style={{ fontSize: "14px", fontWeight: 600, color: "#287653", margin: "8px 0 6px" }}>
          {isAr
            ? (selectedProduct.business_name_ar || "متجر صرفها")
            : (selectedProduct.business_name_en || "Sarrafha Store")}
        </p>
        <p className="supplier-delivery-note" style={{ fontSize: "13px", color: "#527064", margin: "0 0 14px", fontWeight: 500 }}>
          {isAr ? "مباشرة من المورد إلى العميل" : "Directly from Supplier to Customer"}
        </p>

        <div className="price-row">
          <strong>
            {selectedProduct.price} {isAr ? "ج.م" : "EGP"}
          </strong>
          <del>
            {selectedProduct.oldPrice} {isAr ? "ج.م" : "EGP"}
          </del>
        </div>

        <p>
          {isAr ? "الصلاحية / الحالة: " : "Expiry / Condition: "}
          {selectedProduct.expiry}
        </p>

        {selectedProduct.quantity !== undefined && selectedProduct.quantity !== null && (
          <p
            className={`product-stock ${Number(selectedProduct.quantity) <= 0 ? "out-of-stock" : ""}`}
            style={{
              color: Number(selectedProduct.quantity) <= 0 ? "#b42318" : "#287653",
              fontSize: "13px",
              fontWeight: 700,
              margin: "10px 0",
            }}
          >
            {Number(selectedProduct.quantity) > 0
              ? (isAr
                  ? `الكمية المتاحة: ${selectedProduct.quantity}`
                  : `Available: ${selectedProduct.quantity}`)
              : (isAr ? "نفد المخزون" : "Out of stock")}
          </p>
        )}

        <p>
          {isAr
            ? "منتج متاح ضمن عروض صرفها. اغتنم الفرصة ووفر في مشترياتك."
            : "Available through Sarfha offers. Shop smart and save."}
            </p>
     <button
          className="buy-btn"
          disabled={
            selectedProduct.quantity !== undefined &&
            selectedProduct.quantity !== null &&
            Number(selectedProduct.quantity) <= 0
          }
          onClick={() => {
            if (!currentUser) {
              navigate("/login");
              return;
            }

            const hasStockLimit =
              selectedProduct.quantity !== undefined &&
              selectedProduct.quantity !== null &&
              Number.isFinite(Number(selectedProduct.quantity));
            const availableStock = hasStockLimit
              ? Number(selectedProduct.quantity)
              : null;

            if (hasStockLimit && availableStock <= 0) {
              alert(isAr ? "عذرًا، المنتج نفد من المخزون" : "Sorry, this product is out of stock");
              return;
            }

            const existing = cart.find(
              (item) => String(item.id) === String(selectedProduct.id)
            );
            const currentQuantity = existing
              ? Number(existing.quantity) || 1
              : 0;

            if (hasStockLimit && currentQuantity >= availableStock) {
              alert(
                isAr
                  ? `عذرًا، المتاح ${availableStock} فقط وقد أضفتِه بالفعل إلى السلة.`
                  : `Sorry, only ${availableStock} available and you already added it to your cart.`
              );
              return;
            }

            if (existing) {
              setCart((currentCart) =>
                currentCart.map((item) =>
                  String(item.id) === String(selectedProduct.id)
                    ? {
                        ...item,
                        quantity: currentQuantity + 1,
                        ...(hasStockLimit ? { availableStock } : {}),
                      }
                    : item
                )
              );
            } else {
              setCart((currentCart) => [
                ...currentCart,
                {
                  ...selectedProduct,
                  quantity: 1,
                  ...(hasStockLimit ? { availableStock } : {}),
                },
              ]);
            }

            alert(isAr ? "تمت الإضافة للسلة" : "Added to cart");
            setSelectedProduct(null);
          }}
        >
          {selectedProduct.quantity !== undefined &&
          selectedProduct.quantity !== null &&
          Number(selectedProduct.quantity) <= 0
            ? (isAr ? "نفد المخزون" : "Out of Stock")
            : (isAr ? "أضف إلى السلة" : "Add to Cart")}
        </button>

        <button
          className="modal-back"
          onClick={() => setSelectedProduct(null)}
        >
          {isAr ? "إغلاق" : "Close"}
        </button>
      </div>
    </div>
  </div>
)}

<section className="about-section" id="about">
  <span className="eyebrow">
    {isAr ? "عن صرفها" : "ABOUT SARRAFHA"}
  </span>

  <h2>
    {isAr ? "معاً نحو عالم أقل هدراً" : "Together Towards a World with Less Waste"}
  </h2>

  <p>
    {isAr
      ? "صرفها منصة بتربط الموردين بالعملاء، وبتحول المنتجات الفائضة إلى فرص مفيدة للطرفين، من خلال توفير منتجات بأسعار مناسبة وتقليل الهدر."
      : "Sarrafha is a platform that connects suppliers with customers, turning surplus products into valuable opportunities through affordable prices and waste reduction."}
  </p>
</section>

<section className="about-mission-vision">
  <div className="about-info-card">
    <h3>{isAr ? "رسالتنا" : "Our Mission"}</h3>
    <p>
      {isAr
        ? "نهدف إلى تقليل هدر المنتجات من خلال ربط الموردين بالعملاء، وتوفير فرص بيع وشراء بأسعار مناسبة."
        : "Our mission is to reduce product waste by connecting suppliers with customers and creating affordable buying and selling opportunities."}
    </p>
  </div>

  <div className="about-info-card">
    <h3>{isAr ? "رؤيتنا" : "Our Vision"}</h3>
    <p>
      {isAr
        ? "نسعى إلى مستقبل أكثر استدامة، تصبح فيه المنتجات الفائضة فرصة للاستفادة بدلاً من أن تكون مصدراً للهدر."
        : "We envision a more sustainable future where surplus products become opportunities for reuse instead of sources of waste."}
    </p>
  </div>
</section>
  
<h2>
  {isAr ? "ليه تختار صرفها؟" : "Why Choose Sarrafha?"}
</h2>

<div className="about-features">
  <div className="about-feature-card">
    <span className="about-feature-icon">
      <Recycle size={28} strokeWidth={1.8} />
    </span>
    <h3>{isAr ? "تقليل الهدر" : "Reduce Waste"}</h3>
    <p>
      {isAr
        ? "نساعد على الاستفادة من المنتجات الفائضة بدلاً من التخلص منها."
        : "We help make use of surplus products instead of letting them go to waste."}
    </p>
  </div>

  <div className="about-feature-card">
    <span className="about-feature-icon">
      <Wallet size={28} strokeWidth={1.8} />
    </span>
    <h3>{isAr ? "توفير المال" : "Save Money"}</h3>
    <p>
      {isAr
        ? "نوفر للعملاء منتجات بأسعار أقل ومناسبة لميزانيتهم."
        : "We offer customers products at lower prices that fit their budgets."}
    </p>
  </div>

  <div className="about-feature-card">
    <span className="about-feature-icon">
      <Handshake size={28} strokeWidth={1.8} />
    </span>
    <h3>{isAr ? "دعم الموردين" : "Support Suppliers"}</h3>
    <p>
      {isAr
        ? "نساعد الموردين على بيع منتجاتهم وتقليل خسائرهم."
        : "We help suppliers sell their products and reduce losses."}
    </p>
  </div>
</div>

<section className="about-contact">
  <span className="eyebrow">
    {isAr ? "تواصل معنا" : "GET IN TOUCH"}
  </span>

  <h2>
    {isAr ? "محتاج مساعدة؟" : "Need Help?"}
  </h2>

  <p>
    {isAr
      ? "لو عندك أي سؤال أو استفسار، تواصل معانا عبر البريد الإلكتروني، وفريقنا هيساعدك."
      : "If you have any questions, contact us by email and our team will be happy to help."}
  </p>

  <a
    href="mailto:sarrafhasupport@gmail.com"
    className="about-contact-button"
  >
    {isAr ? "تواصل معانا" : "Contact Us"}
  </a>

  <p className="about-contact-email">sarrafhasupport@gmail.com</p>
</section>
</main>

<footer>
  <div className="brand footer-brand">
    <span className="brand-icon">♻</span>
    <span><strong>صرفها</strong><small>Sarrafha</small></span>
  </div>
  <p>© 2026 Sarrafha. {isAr ? "جميع الحقوق محفوظة." : "All rights reserved."}</p>
</footer>

<nav className="mobile-bottom-nav" aria-label={isAr ? "التنقل الرئيسي" : "Main navigation"}>
  <a href="#home" className="bottom-nav-item" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
    <span aria-hidden="true">⌂</span><small>{isAr ? "الرئيسية" : "Home"}</small>
  </a>
  <a href="#mobile-categories" className="bottom-nav-item" onClick={(event) => { event.preventDefault(); document.querySelector(".mobile-discovery")?.scrollIntoView({ behavior: "smooth" }); }}>
    <span aria-hidden="true">▦</span><small>{isAr ? "الفئات" : "Categories"}</small>
  </a>
  <a href="#home" className="bottom-nav-item bottom-nav-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Sarrafha">
    <span aria-hidden="true">♻</span>
  </a>
  <Link to={currentUser ? (currentUser.role === "supplier" ? "/supplier-dashboard" : "/customer-dashboard") : "/login"} className="bottom-nav-item bottom-nav-account">
    <span aria-hidden="true">♙</span><small>{isAr ? "حسابي" : "Account"}</small>
  </Link>
  <button type="button" className="bottom-nav-item bottom-nav-cart" onClick={() => setShowCart(true)}>
    <span aria-hidden="true">🛒<i>{cart.reduce((sum, item) => sum + (item.quantity || 1), 0)}</i></span><small>{isAr ? "السلة" : "Cart"}</small>
  </button>
</nav>

<ChatBot
  products={allProducts}
  isAr={isAr}
  setCart={setCart}
/>

</div>
  );
}

function App() {

  useEffect(() => {
    testSupabaseConnection();
  }, []);

  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
useEffect(() => {
  let isMounted = true;

  async function checkAuth() {
    try {
      const { data, error } = await supabase.auth.getSession();

      if (error) throw error;

      const user = data.session?.user;

      if (!user) {
        if (isMounted) setCurrentUser(null);
        return;
      }

      const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();

      if (roleError) throw roleError;

      if (isMounted) {
        setCurrentUser({
          ...user,
          role: roleData?.role || user.user_metadata?.role || null,
        });
      }
    } catch (error) {
      console.error("Auth check error:", error.message);
      if (isMounted) setCurrentUser(null);
    } finally {
      if (isMounted) setAuthLoading(false);
    }
  }

  checkAuth();

  return () => {
    isMounted = false;
  };
}, []);
const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sarrafha_cart")) || [];
    } catch (error) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("sarrafha_cart", JSON.stringify(cart));
  }, [cart]);

 
  return (

<BrowserRouter
  basename={import.meta.env.DEV ? "/" : "/sarfha"}
>    {authLoading ? (
      <div style={{ textAlign: "center", padding: "50px" }}>
        جاري التحقق من تسجيل الدخول...
      </div>
    ) : (



<Routes>
  <Route path="/" element={<LandingPage currentUser={currentUser} />} />

  <Route
    path="/products"
    element={
      <HomePage
        cart={cart}
        setCart={setCart}
        currentUser={currentUser}
      />
    }
  />

  <Route
    path="/login"
    element={<Login onLogin={setCurrentUser} />}
  />

  <Route path="/reset-password" element={<ResetPassword />} />
  <Route path="/signup" element={<Signup />} />

  <Route
    path="/beauty"
    element={<Beauty cart={cart} setCart={setCart} />}
  />

  <Route
    path="/medicine"
    element={<Medicine cart={cart} setCart={setCart} />}
  />

  <Route
    element={
      <SupplierLayout
        currentUser={currentUser}
        onLogout={() => setCurrentUser(null)}
      />
    }
  >
    <Route
      path="/supplier-dashboard"
      element={<SupplierDashboard />}
    />
    <Route path="/add-product" element={<AddProduct />} />
  </Route>

  <Route
    element={
      <CustomerLayout
        currentUser={currentUser}
        onLogout={() => setCurrentUser(null)}
      />
    }
  >
    <Route
      path="/customer-dashboard"
      element={<CustomerDashboard currentUser={currentUser} />}
    />

    <Route
      path="/my-orders"
      element={<MyOrders currentUser={currentUser} />}
    />
  </Route>

  <Route
    path="/checkout"
    element={<Checkout cart={cart} setCart={setCart} />}
  />
</Routes>
      )}
    </BrowserRouter>
  );
}
  
export default App;