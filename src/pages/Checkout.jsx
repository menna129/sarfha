

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Checkout.css";
import { supabase } from "../supabase";

function Checkout({ cart, setCart }) {
  const navigate = useNavigate();

  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sarfhaCurrentUser"));
    } catch {
      return null;
    }
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [name, setName] = useState(currentUser?.name || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * Number(item.quantity || 1),
    0
  );

  const handleConfirmOrder = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    if (!currentUser || currentUser.role !== "customer") {
      alert("سجلي الدخول بحساب عميل الأول");
      navigate("/login");
      return;
    }

    if (cart.length === 0) {
      alert("السلة فارغة");
      navigate("/");
      return;
    }

    if (paymentMethod === "card" && (!cardNumber || !expiryDate || !cvv)) {
      alert("يرجى إدخال بيانات البطاقة التجريبية");
      return;
    }

    try {
      setIsSubmitting(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user || user.id !== currentUser.id) {
        alert("انتهت جلسة تسجيل الدخول، سجلي الدخول مرة أخرى");
        navigate("/login");
        return;
      }

      // Keep product IDs as strings. Do not convert UUIDs with Number().
      const orderItems = cart.map((item) => ({
        id: String(item.id),
        quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
      }));

      // The database function validates stock, calculates prices,
      // deducts quantities, and creates the order atomically.
      const { data: orderId, error } = await supabase.rpc(
        "create_order_with_stock",
        {
          p_customer_name: name.trim(),
          p_email: user.email || "",
          p_phone: phone.trim(),
          p_address: address.trim(),
          p_payment_method: paymentMethod,
          p_items: orderItems,
        }
      );

      if (error) {
        console.error("Order RPC error:", error);

        const message = error.message || "";

        if (message.includes("Not enough stock")) {
          alert(
            "عذرًا، الكمية المطلوبة من أحد المنتجات غير متوفرة حاليًا. راجعي السلة وحاولي مرة أخرى."
          );
          return;
        }

        if (message.includes("was not found")) {
          alert("أحد المنتجات لم يعد متاحًا. احذفيه من السلة وحاولي مرة أخرى.");
          return;
        }

        if (
          message.includes("Please login first") ||
          message.includes("Customer account required")
        ) {
          alert("انتهت جلسة تسجيل الدخول أو الحساب ليس حساب عميل.");
          navigate("/login");
          return;
        }

        throw error;
      }

      console.log("Order created successfully:", orderId);
      setCart([]);
      alert("تم تأكيد طلبك وخصم الكمية من المخزون بنجاح!");
      navigate("/my-orders");
    } catch (error) {
      console.error("Order error:", error);
      alert("حدث خطأ أثناء تأكيد الطلب. حاولي مرة أخرى.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentUser || currentUser.role !== "customer") {
    return (
      <div className="checkout-page">
        <div className="checkout-card">
          <h2 className="checkout-login-title">
            تسجيل الدخول مطلوب لإتمام الطلب
          </h2>
          <p>
            منتجاتك موجودة في السلة. سجّلي الدخول بحساب عميل
            عشان تكملي بيانات الطلب وتأكيد الشراء.
          </p>
          <button
            className="confirm-order-btn"
            onClick={() =>
              navigate("/login", { state: { from: "/checkout" } })
            }
          >
            تسجيل الدخول والمتابعة
          </button>
          <button
            type="button"
            className="back-btn"
            onClick={() => navigate("/products")}
          >
            العودة للتسوق
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-card">
        <h1>إتمام الطلب</h1>
        <p>يرجى مراجعة البيانات واختيار طريقة الدفع</p>

        <form onSubmit={handleConfirmOrder}>
          <label>الاسم بالكامل</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>رقم الموبايل</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <label>العنوان بالتفصيل</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

          <h3>طريقة الدفع</h3>

          <label className="payment-option">
            <input
              type="radio"
              value="cod"
              checked={paymentMethod === "cod"}
              onChange={() => setPaymentMethod("cod")}
            />
            الدفع عند الاستلام
          </label>

          <label className="payment-option">
            <input
              type="radio"
              value="card"
              checked={paymentMethod === "card"}
              onChange={() => setPaymentMethod("card")}
            />
            الدفع بالبطاقة (تجريبي)
          </label>

          {paymentMethod === "card" && (
            <div className="card-fields">
              <label>رقم البطاقة التجريبي</label>
              <input
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="0000 0000 0000 0000"
              />

              <label>تاريخ الانتهاء</label>
              <input
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                placeholder="MM/YY"
              />

              <label>CVV تجريبي</label>
              <input
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                placeholder="123"
              />

              <small>
                لا تستخدم بيانات بطاقة حقيقية. عملية الدفع هنا تجريبية فقط.
              </small>
            </div>
          )}

          <div className="checkout-total">
            الإجمالي: {total.toLocaleString("en-US")} جنيه
          </div>

          <button
            type="submit"
            className="confirm-order-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? "جاري تأكيد الطلب..." : "تأكيد الطلب"}
          </button>

          <button
            type="button"
            className="back-btn"
            onClick={() => navigate("/")}
            disabled={isSubmitting}
          >
            العودة للتسوق
          </button>
        </form>
      </div>
    </div>
  );
}

export default Checkout;
