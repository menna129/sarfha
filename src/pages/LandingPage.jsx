


import { useState } from "react";
import { Link } from "react-router-dom";

function LandingPage() {
  const [isAr, setIsAr] = useState(true);

  return (
    <div
      className={`landing-page ${isAr ? "arabic" : "english"}`}
      dir={isAr ? "rtl" : "ltr"}
    >
      <header className="landing-navbar">
        <Link to="/" className="landing-brand">
          <span>♻</span>
          <div>
            <strong>صرفها</strong>
            <small>SARRAFHA</small>
          </div>
        </Link>

        <nav>
          <a href="#landing-home">{isAr ? "الرئيسية" : "Home"}</a>
          <a href="#landing-about">{isAr ? "عن صرفها" : "About Us"}</a>
        </nav>

        <div className="landing-nav-actions">
          <button onClick={() => setIsAr(!isAr)}>
            {isAr ? "EN" : "عربي"}
          </button>
          <Link to="/login">
            {isAr ? "تسجيل الدخول" : "Login"}
          </Link>
        </div>
      </header>

      <main>
        <section className="landing-hero" id="landing-home">
          <div className="landing-hero-content">
            <span className="landing-eyebrow">
              {isAr
                ? "تسوّق بذكاء • قلّل الهدر"
                : "SHOP SMART • REDUCE WASTE"}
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

            <div className="landing-hero-actions">
              <Link to="/signup" className="landing-primary-btn">
                {isAr ? "انضم إلى صرفها" : "Join Sarrafha"}
              </Link>
<Link
  to="/signup"
  state={{ role: "supplier", from: "add-product" }}
  className="landing-secondary-btn"
>
  {isAr ? "صرفها الآن" : "Shop Now"}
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

        <section className="landing-about" id="landing-about">
          <span className="landing-eyebrow">
            {isAr ? "عن صرفها" : "ABOUT SARRAFHA"}
          </span>

          <h2>
            {isAr
              ? "معاً نحو عالم أقل هدراً"
              : "Together Towards a World with Less Waste"}
          </h2>

          <p>
            {isAr
              ? "صرفها منصة بتربط الموردين بالعملاء، وبتحول المنتجات الفائضة إلى فرص مفيدة للطرفين، من خلال توفير منتجات بأسعار مناسبة وتقليل الهدر."
              : "Sarrafha connects suppliers with customers, turning surplus products into valuable opportunities through affordable prices and waste reduction."}
          </p>
        </section>
      </main>

      <footer className="landing-footer">
        <strong>♻ صرفها | Sarrafha</strong>
        <span>© 2026 Sarrafha. All rights reserved.</span>
      </footer>
    </div>
  );
}

export default LandingPage;
