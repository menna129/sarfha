

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

// Icons used in About section
function SectionIcon({ type }) {
  const icons = {
    mission: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" />
      </>
    ),
    vision: (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    waste: (
      <>
        <path d="m7 7 2-3 2 3" />
        <path d="M9 4h4a5 5 0 0 1 4.5 7" />
        <path d="m17 17-2 3-2-3" />
        <path d="M15 20h-4a5 5 0 0 1-4.5-7" />
        <path d="m4 11 3 1-1 3" />
        <path d="M7 12a5 5 0 0 1 2-5" />
      </>
    ),
    money: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="12" cy="12" r="3" />
        <path d="M7 9h.01M17 15h.01" />
      </>
    ),
    suppliers: (
      <>
        <path d="M3 10h18l-2-6H5l-2 6Z" />
        <path d="M5 10v10h14V10" />
        <path d="M9 20v-6h6v6" />
        <path d="M3 10a3 3 0 0 0 6 0" />
        <path d="M9 10a3 3 0 0 0 6 0" />
        <path d="M15 10a3 3 0 0 0 6 0" />
      </>
    ),
  };

  return (
    <div className="landing-card-icon" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {icons[type] || icons.mission}
      </svg>
    </div>
  );
}

function LandingPage({ currentUser }) {
  const [isAr, setIsAr] = useState(true);

  useEffect(() => {
    if (window.location.hash === "#landing-about") {
      document.getElementById("landing-about")?.scrollIntoView({
        behavior: "smooth",
      });
    }
  }, []);

  return (
    <div
      className={`landing-page ${isAr ? "arabic" : "english"}`}
      dir={isAr ? "rtl" : "ltr"}
    >
      {/* Navbar */}
      <header className="landing-navbar">
        <Link to="/" className="landing-brand">
          <div>
            <strong>صرفها</strong>
            <small>SARRAFHA</small>
          </div>
        </Link>

        <nav>
          <a href="#landing-home">{isAr ? "الرئيسية" : "Home"}</a>
          <Link to="/products">{isAr ? "المنتجات" : "Products"}</Link>
          <a href="#landing-about">{isAr ? "عن صرفها" : "About Us"}</a>
        </nav>

        <div className="landing-nav-actions">
          <button
            type="button"
            onClick={() => setIsAr(!isAr)}
            aria-label={isAr ? "Switch to English" : "التبديل إلى العربية"}
          >
            {isAr ? "EN" : "عربي"}
          </button>
          <Link
            to={
              currentUser
                ? currentUser.role === "supplier"
                  ? "/supplier-dashboard"
                  : "/customer-dashboard"
                : "/login"
            }
          >
            {currentUser
              ? isAr ? "حسابي" : "My Account"
              : isAr ? "تسجيل الدخول" : "Login"}
          </Link>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="landing-hero" id="landing-home">
          <div className="landing-hero-content">
            <span className="landing-eyebrow">
              {isAr ? "تسوق بذكاء، قلل الهدر" : "SHOP SMART, REDUCE WASTE"}
            </span>
            <h1>
              {isAr
                ? "اللي غيرك شايفه فائض، أنت تشوفه فرصة."
                : "What Others See as Surplus, You See as an Opportunity."}
            </h1>
            <p>
              {isAr
                ? "اكتشف منتجات بجودة جيدة وأسعار أقل، وساهم في تقليل الهدر من خلال منصة تربط الموردين بالعملاء."
                : "Discover quality products at better prices and help reduce waste through a platform connecting suppliers with customers."}
            </p>
            <div className="landing-hero-actions">
              <Link to="/signup" className="landing-primary-btn">
                {isAr ? "انضم إلى صرفها" : "Join Sarrafha"}
              </Link>
              <Link to="/add-product" className="landing-secondary-btn">
                {isAr ? "صرفها الآن" : "Sarrafha Now"}
              </Link>
            </div>
          </div>
          <div className="landing-hero-image">
            <img
              src={`${import.meta.env.BASE_URL}hero-showcase.png`}
              alt="Sarrafha products"
            />
          </div>
        </section>

        {/* How It Works */}
        <section
          className="how-it-works-section"
          id="how-it-works"
          style={{
            padding: "56px 5%",
            margin: "28px auto",
            maxWidth: "1200px",
            textAlign: "center",
          }}
        >
          <span className="landing-eyebrow">
            {isAr ? "آلية العمل" : "HOW IT WORKS"}
          </span>
          <h2 style={{ margin: "10px 0 12px", color: "#173d30" }}>
            {isAr
              ? "من المورد إلى العميل مباشرة"
              : "Directly from Supplier to Customer"}
          </h2>
          <p style={{ maxWidth: "680px", margin: "0 auto 30px", lineHeight: 1.8 }}>
            {isAr
              ? "صرفها بتربط الموردين بالعملاء؛ المنتج يفضل لدى المورد، وهو المسؤول عن تجهيز الطلب وشحنه مباشرة للعميل."
              : "Sarrafha connects suppliers with customers. Products remain with the supplier, who prepares and ships each order directly to the customer."}
          </p>
          <div
            className="how-it-works-steps"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: "18px",
              maxWidth: "950px",
              margin: "0 auto",
            }}
          >
            <div className="how-step-card" style={{ background: "#f6f7f1", border: "1px solid #e1e9dc", borderRadius: "18px", padding: "24px 18px" }}>
              <div style={{ fontSize: "34px", marginBottom: "10px" }}>🏪</div>
              <h3 style={{ color: "#173d30", margin: "0 0 8px" }}>
                {isAr ? "1. المورد يعرض" : "1. Supplier Lists"}
              </h3>
              <p style={{ margin: 0, lineHeight: 1.7 }}>
                {isAr
                  ? "المورد يضيف منتجاته الفائضة وتفاصيلها على صرفها."
                  : "The supplier lists surplus products and their details on Sarrafha."}
              </p>
            </div>
            <div className="how-step-card" style={{ background: "#f6f7f1", border: "1px solid #e1e9dc", borderRadius: "18px", padding: "24px 18px" }}>
              <div style={{ fontSize: "34px", marginBottom: "10px" }}>🛍️</div>
              <h3 style={{ color: "#173d30", margin: "0 0 8px" }}>
                {isAr ? "2. العميل يطلب" : "2. Customer Orders"}
              </h3>
              <p style={{ margin: 0, lineHeight: 1.7 }}>
                {isAr
                  ? "العميل يتصفح المنتجات ويختار العرض المناسب له."
                  : "The customer browses the products and chooses a suitable offer."}
              </p>
            </div>
            <div className="how-step-card" style={{ background: "#f6f7f1", border: "1px solid #e1e9dc", borderRadius: "18px", padding: "24px 18px" }}>
              <div style={{ fontSize: "34px", marginBottom: "10px" }}>📦</div>
              <h3 style={{ color: "#173d30", margin: "0 0 8px" }}>
                {isAr ? "3. المورد يجهّز ويشحن" : "3. Supplier Prepares & Ships"}
              </h3>
              <p style={{ margin: 0, lineHeight: 1.7 }}>
                {isAr
                  ? "المورد يجهز الطلب ويرسله مباشرة إلى العميل."
                  : "The supplier prepares the order and ships it directly to the customer."}
              </p>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="landing-about" id="landing-about">
          <span className="landing-eyebrow">
            {isAr ? "عن صرفها" : "ABOUT SARRAFHA"}
          </span>
          <h2>
            {isAr
              ? "معاً نحو عالم أقل هدراً"
              : "Together Towards a World with Less Waste"}
          </h2>
          <p className="landing-about-intro">
            {isAr
              ? "صرفها منصة بتربط الموردين بالعملاء، وبتحول المنتجات الفائضة إلى فرص مفيدة للطرفين، من خلال توفير منتجات بأسعار مناسبة وتقليل الهدر."
              : "Sarrafha connects suppliers with customers, turning surplus products into valuable opportunities through affordable prices and waste reduction."}
          </p>

          {/* Mission & Vision */}
          <div className="landing-mission-vision">
            <div className="landing-info-card">
              <SectionIcon type="mission" />
              <h3>{isAr ? "رسالتنا" : "Our Mission"}</h3>
              <p>
                {isAr
                  ? "تقليل هدر المنتجات من خلال ربط الموردين بالعملاء وتوفير منتجات جيدة بأسعار مناسبة."
                  : "To reduce product waste by connecting suppliers with customers and making quality products more affordable."}
              </p>
            </div>
            <div className="landing-info-card">
              <SectionIcon type="vision" />
              <h3>{isAr ? "رؤيتنا" : "Our Vision"}</h3>
              <p>
                {isAr
                  ? "بناء مستقبل أكثر استدامة، تصبح فيه المنتجات الفائضة فرصاً بدلاً من أن تتحول إلى نفايات."
                  : "To build a more sustainable future where surplus products become opportunities instead of waste."}
              </p>
            </div>
          </div>

          {/* Why Choose Sarrafha */}
          <div className="landing-why">
            <h2>{isAr ? "لماذا تختار صرفها؟" : "Why Choose Sarrafha?"}</h2>
            <div className="landing-why-grid">
              <div className="landing-why-card">
                <SectionIcon type="waste" />
                <h3>{isAr ? "تقليل الهدر" : "Reduce Waste"}</h3>
                <p>
                  {isAr
                    ? "نساعد في الاستفادة من المنتجات الفائضة بدلاً من التخلص منها."
                    : "We help give surplus products a second chance instead of throwing them away."}
                </p>
              </div>
              <div className="landing-why-card">
                <SectionIcon type="money" />
                <h3>{isAr ? "توفير المال" : "Save Money"}</h3>
                <p>
                  {isAr
                    ? "احصل على منتجات بأسعار مخفضة ومناسبة لميزانيتك."
                    : "Find useful products at discounted prices that fit your budget."}
                </p>
              </div>
              <div className="landing-why-card">
                <SectionIcon type="suppliers" />
                <h3>{isAr ? "دعم الموردين" : "Support Suppliers"}</h3>
                <p>
                  {isAr
                    ? "نمنح الموردين فرصة لبيع منتجاتهم وتقليل خسائرهم."
                    : "We help suppliers sell their surplus products and reduce losses."}
                </p>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="landing-contact">
            <div className="landing-contact-info">
              <h2>{isAr ? "تواصل معنا" : "Get in Touch"}</h2>
              <p>
                {isAr
                  ? "لديك سؤال أو اقتراح؟ يسعدنا التواصل معك."
                  : "Have a question or suggestion? We'd love to hear from you."}
              </p>
            </div>
            <a
              className="landing-email-link"
              href="mailto:sarrafhasupport@gmail.com"
              dir="ltr"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              <span>sarrafhasupport@gmail.com</span>
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="landing-footer">
        <strong>صرفها | Sarrafha</strong>
        <span>© 2026 Sarrafha. All rights reserved.</span>
      </footer>
    </div>
  );
}

export default LandingPage;
