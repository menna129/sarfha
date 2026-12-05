


import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import "./Medicine.css";

function getImageSrc(image) {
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

function Medicine({ cart, setCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState(
    localStorage.getItem("language") || "ar"
  );

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const isAr = lang === "ar";

  useEffect(() => {
    const fetchMedicines = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("category", "Medicine")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Medicine fetch error:", error);
        setProducts([]);
      } else {
        setProducts(data || []);
      }

      setLoading(false);
    };

    fetchMedicines();
  }, []);

  const filteredProducts = products.filter((product) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      (product.name || "").toLowerCase().includes(searchText) ||
      (product.name_ar || "").toLowerCase().includes(searchText) ||
      (product.pharmacy_name || "").toLowerCase().includes(searchText);

    const matchesCategory =
      activeCategory === "All" ||
      product.subcategory === activeCategory;

    return matchesSearch && matchesCategory;
  });

  const addToCart = (product) => {
    setCart((prev) => [...prev, product]);

    setSelectedProduct(null);

    alert(isAr ? "تمت الإضافة للسلة" : "Added to cart");
  };

  return (
    <div className="medicine-page" dir={isAr ? "rtl" : "ltr"}>

      <section className="medicine-header">
        <div className="medicine-hero-content">
          <span className="medicine-kicker">
            {isAr ? "صحتك تهمنا" : "YOUR HEALTH MATTERS"}
          </span>

          <h1>
            {isAr ? "قسم الأدوية" : "Medicine Store"}
          </h1>

          <p>
            {isAr
              ? "ابحث عن الأدوية والمنتجات الصحية بسهولة، واكتشفي المنتجات المتاحة."
              : "Find medicines and healthcare products easily."}
          </p>

          <div className="medicine-search-box">
            <span>⌕</span>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                isAr
                  ? "ابحث باسم الدواء أو الصيدلية..."
                  : "Search for medicine or pharmacy..."
              }
            />
          </div>
        </div>
      </section>

<section className="medicine-categories">
  <h2>
    {isAr ? "تصفح حسب التصنيف" : "Browse by Category"}
  </h2>

  <div className="medicine-category-list">

    <button
      type="button"
      className={activeCategory === "All" ? "active" : ""}
      onClick={() => setActiveCategory("All")}
    >
      {isAr ? "عرض كل الأدوية" : "All Medicines"}
    </button>

    {[
      {
        value: "ColdFlu",
        ar: "البرد والإنفلونزا",
        en: "Cold & Flu",
      },
      {
        value: "PainRelief",
        ar: "مسكنات الألم",
        en: "Pain Relief",
      },
      {
        value: "Vitamins",
        ar: "الفيتامينات",
        en: "Vitamins",
      },
      {
        value: "DigestiveHealth",
        ar: "صحة الجهاز الهضمي",
        en: "Digestive Health",
      },
      {
        value: "Allergy",
        ar: "الحساسية",
        en: "Allergy",
      },
      {
        value: "FirstAid",
        ar: "الإسعافات الأولية",
        en: "First Aid",
      },
    ].map((category) => (
      <button
        key={category.value}
        type="button"
        className={
          activeCategory === category.value ? "active" : ""
        }
        onClick={() => setActiveCategory(category.value)}
      >
        {isAr ? category.ar : category.en}
      </button>
    ))}

  </div>
</section>


<section
  className="medicine-products"
  id="medicine-products"
>
  <div className="medicine-products-heading">
    <span>
      {isAr ? "اكتشف المنتجات" : "DISCOVER PRODUCTS"}
    </span>

  </div>

  {loading ? (
    <p className="medicine-empty">
      {isAr ? "جاري تحميل الأدوية..." : "Loading medicines..."}
    </p>
  ) : filteredProducts.length === 0 ? (
    <div className="medicine-empty">
      <span>💊</span>

      <h3>
        {isAr
          ? "لا توجد منتجات متاحة حاليًا"
          : "No products available"}
      </h3>

      <p>
        {isAr
          ? "تصفحي الأدوية والمنتجات الصحية المتاحة لدينا."
          : "Browse our available medicines and healthcare products."}
      </p>
    </div>
  ) : (
    <div className="medicine-grid">
      {filteredProducts.map((product) => (
        <div className="medicine-card" key={product.id}>
          {product.image && (
            <img
              src={getImageSrc(product.image)}
              alt={product.name}
            />
          )}

          <div className="medicine-card-content">
            <h3>
              {isAr
                ? product.name_ar || product.name
                : product.name}
            </h3>

            <p className="medicine-pharmacy">
              {isAr ? "تابع لصيدلية: " : "Pharmacy: "}
              {product.pharmacy_name ||
                (isAr ? "غير محدد" : "Not specified")}
            </p>

            <p className="medicine-price">
              {product.price} {isAr ? "جنيه" : "EGP"}
            </p>

            <button
              type="button"
              onClick={() => setSelectedProduct(product)}
            >
              {isAr ? "عرض التفاصيل" : "View Details"}
            </button>
          </div>
        </div>
      ))}
    </div>
  )}
</section>


      {selectedProduct && (
        <div
          className="medicine-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="medicine-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="medicine-close"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>

            {selectedProduct.image && (
              <img
                src={getImageSrc(selectedProduct.image)}
                alt={selectedProduct.name}
              />
            )}

            <h2>
              {isAr
                ? selectedProduct.name_ar || selectedProduct.name
                : selectedProduct.name}
            </h2>

            <p>
              {isAr ? "الصيدلية: " : "Pharmacy: "}
              {selectedProduct.pharmacy_name ||
                (isAr ? "غير محدد" : "Not specified")}
            </p>

            <p>
              {isAr ? "السعر: " : "Price: "}
              {selectedProduct.price} {isAr ? "جنيه" : "EGP"}
            </p>

            <p>
              {isAr ? "الكمية المتاحة: " : "Available quantity: "}
              {selectedProduct.quantity}
            </p>

            <p>
              {isAr ? "الصلاحية: " : "Expiry: "}
              {selectedProduct.expiry || "—"}
            </p>

            <button
              type="button"
              onClick={() => addToCart(selectedProduct)}
            >
              {isAr ? "إضافة إلى السلة" : "Add to Cart"}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Medicine;
