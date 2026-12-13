




import { useState, useEffect } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { supabase } from "../supabase";
import "./MyOrders.css";

const getStatusStep = (status) => {
  switch (status) {
    case "Pending":
      return 1;
    case "Processing":
      return 2;
    case "Delivered":
      return 3;
    default:
      return 0;
  }
};

function MyOrders({ currentUser }) {
  const navigate = useNavigate();
  const { isAr } = useOutletContext();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const [supplierReviews, setSupplierReviews] = useState([]);
const [reviewDrafts, setReviewDrafts] = useState({});
const [submittingReview, setSubmittingReview] = useState(null);


  const statusLabels = {
    Pending: isAr ? "قيد المراجعة" : "Pending",
    Processing: isAr ? "جاري التجهيز" : "Processing",
    Delivered: isAr ? "تم التسليم" : "Delivered",
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (!currentUser || currentUser.role !== "customer") {
          setLoading(false);
          return;
        }

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user || user.id !== currentUser.id) {
          throw new Error("جلسة تسجيل الدخول غير متطابقة");
        }

        const { data: ordersData, error: ordersError } =
          await supabase
            .from("orders")
            .select("*")
            .eq("customer_id", user.id)
            .order("created_at", { ascending: false });

        if (ordersError) throw ordersError;

        const allOrders = ordersData || [];

        const productIds = [
          ...new Set(
            allOrders.flatMap((order) =>
              (order.items || []).map((item) => item.id)
            )
          ),
        ];

        let productsMap = {};

        if (productIds.length > 0) {
          const { data: productsData, error: productsError } =
            await supabase
              .from("products")
              .select("id, supplier_id")
              .in("id", productIds);

          if (productsError) throw productsError;

          (productsData || []).forEach((product) => {
            productsMap[String(product.id)] = product.supplier_id;
          });
        }

        const orderIds = allOrders.map((order) => order.id);
        let statuses = [];

        if (orderIds.length > 0) {
          const { data: statusData, error: statusError } =
            await supabase
              .from("supplier_order_status")
              .select("order_id, supplier_id, status")
              .in("order_id", orderIds);

          if (statusError) throw statusError;

          statuses = statusData || [];
          console.log("Statuses:", statuses);
console.log("Products Map:", productsMap);
console.log("Orders:", allOrders);
        }

        let reviews = [];

if (orderIds.length > 0) {
  const { data: reviewsData, error: reviewsError } = await supabase
    .from("supplier_reviews")
    .select("id, order_id, supplier_id, rating, comment")
    .in("order_id", orderIds);

  if (reviewsError) throw reviewsError;

  reviews = reviewsData || [];
}

setSupplierReviews(reviews);

        const ordersWithStatuses = allOrders.map((order) => {
          const items = (order.items || []).map((item) => {
            const supplierId = productsMap[String(item.id)];

            const productStatus = statuses.find(
              (status) =>
                String(status.order_id) === String(order.id) &&
                String(status.supplier_id) === String(supplierId)
            );
return {
  ...item,
  supplier_id: supplierId,
  status: productStatus?.status || "Pending",
};
          });

          return {
            ...order,
            items,
          };
        });

        setOrders(ordersWithStatuses);
      } catch (err) {
        console.error("Fetch orders error:", err);
        setError(
          isAr
            ? "حدث خطأ أثناء تحميل الطلبات. حاولي مرة أخرى."
            : "An error occurred while loading your orders. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [currentUser, isAr]);

  const handleDeleteOrder = async (orderId) => {
    const order = orders.find(
      (item) => String(item.id) === String(orderId)
    );



    const canDelete =
      order &&
      order.items.every((item) => item.status === "Pending");

    if (!canDelete) {
      alert(
        isAr
          ? "لا يمكن حذف الطلب بعد بدء تجهيزه."
          : "You cannot delete an order after processing has started."
      );
      return;
    }

    const confirmed = window.confirm(
      isAr
        ? "هل أنتِ متأكدة من حذف هذا الطلب؟"
        : "Are you sure you want to delete this order?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(orderId);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user || user.id !== currentUser.id) {
        throw new Error("جلسة تسجيل الدخول غير متطابقة");
      }

      const { data, error: deleteError } = await supabase
        .from("orders")
        .delete()
        .eq("id", orderId)
        .eq("customer_id", user.id)
        .eq("status", "Pending")
        .select("id");

      if (deleteError) throw deleteError;

      if (!data || data.length === 0) {
        throw new Error(
          isAr
            ? "لم يتم حذف الطلب. قد تكون حالته تغيرت أو لا تملكين صلاحية حذفه."
            : "The order could not be deleted. Its status may have changed or you may not have permission."
        );
      }

      setOrders((previousOrders) =>
        previousOrders.filter(
          (order) => String(order.id) !== String(orderId)
        )
      );

      alert(isAr ? "تم حذف الطلب بنجاح" : "Order deleted successfully");
    } catch (err) {
      console.error("Delete order error:", err);
      alert(
        err.message ||
          (isAr
            ? "حدث خطأ أثناء حذف الطلب"
            : "An error occurred while deleting the order")
      );
    } finally {
      setDeletingId(null);
    }
  };




  const handleSubmitReview = async (orderId, supplierId) => {
    const reviewKey = `${orderId}_${supplierId}`;
    const draft = reviewDrafts[reviewKey] || {};

    if (!draft.rating) {
      alert(isAr ? "اختاري عدد النجوم أولاً" : "Please select a rating first");
      return;
    }

    try {
      setSubmittingReview(reviewKey);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user || user.id !== currentUser.id) {
        throw new Error("جلسة تسجيل الدخول غير متطابقة");
      }

      const { data, error: insertError } = await supabase
        .from("supplier_reviews")
        .insert({
          order_id: orderId,
          customer_id: user.id,
          supplier_id: supplierId,
          rating: draft.rating,
          comment: (draft.comment || "").trim() || null,
        })
        .select("id, order_id, supplier_id, rating, comment")
        .single();

      if (insertError) throw insertError;

      setSupplierReviews((previous) => [...previous, data]);
      setReviewDrafts((previous) => ({
        ...previous,
        [reviewKey]: {},
      }));

      alert(isAr ? "تم إرسال تقييمك بنجاح" : "Your review was submitted successfully");
    } catch (err) {
      console.error("Submit review error:", err);

      alert(
        err.code === "23505"
          ? isAr
            ? "سبق لك تقييم هذا المورد في هذا الطلب"
            : "You have already reviewed this supplier for this order"
          : err.message ||
            (isAr ? "حدث خطأ أثناء إرسال التقييم" : "Error submitting review")
      );
    } finally {
      setSubmittingReview(null);
    }
  };

  if (loading) {
    return (
      <div className="empty-orders">
        <h3>{isAr ? "جاري تحميل طلباتك..." : "Loading your orders..."}</h3>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-orders">
        <h3>{error}</h3>
        <button onClick={() => window.location.reload()}>
          {isAr ? "إعادة المحاولة" : "Try Again"}
        </button>
      </div>
    );
  }

  return (
    <div className="my-orders-page" dir={isAr ? "rtl" : "ltr"}>
      <div className="orders-content">
        <h1>{isAr ? "طلباتي السابقة" : "My Previous Orders"}</h1>

        {orders.length === 0 ? (
          <div className="empty-orders">
            <h3>
              {isAr ? "لا توجد طلبات حتى الآن" : "No orders yet"}
            </h3>
<button onClick={() => navigate("/products")}>
  {isAr ? "تصفح المنتجات" : "Browse Products"}
</button>
          </div>
        ) : (
          orders.map((order) => (
            <div className="order-card" key={order.id}>
              <div className="order-top">
                <strong>
                  {isAr ? "رقم الطلب:" : "Order ID:"} #{order.id}
                </strong>
              </div>

              <p>
                {isAr ? "تاريخ الطلب:" : "Order Date:"}{" "}
                {new Date(order.created_at).toLocaleString(
                  isAr ? "ar-EG" : "en-US"
                )}
              </p>

              <p>
                {isAr ? "الاسم:" : "Name:"} {order.customer_name}
              </p>

              <p>
                {isAr ? "رقم الهاتف:" : "Phone:"} {order.phone}
              </p>

              <p>
                {isAr ? "العنوان:" : "Address:"} {order.address}
              </p>

<div className="order-products">
  <h4>{isAr ? "المنتجات:" : "Products:"}</h4>

  {order.items.map((item, index) => (
    <div className="order-product" key={`${item.id}-${index}`}>
      <div className="order-product-info">
        <span>
          {isAr ? item.name_ar || item.name : item.name}
        </span>

        <p className="order-status">
          {isAr ? "الحالة:" : "Status:"}{" "}
          {statusLabels[item.status] || item.status}
        </p>


        <div className="order-progress">
          {[
            { step: 1, ar: "قيد المراجعة", en: "Pending" },
            { step: 2, ar: "جاري التجهيز", en: "Processing" },
            { step: 3, ar: "تم التسليم", en: "Delivered" },
          ].map((stage) => (
            <div
              key={stage.step}
              className={`progress-step ${
                getStatusStep(item.status) >= stage.step
                  ? "completed"
                  : ""
              } ${
                getStatusStep(item.status) > stage.step
                  ? "connector-completed"
                  : ""
              }`}
            >
              <span className="progress-dot"></span>
              <small>{isAr ? stage.ar : stage.en}</small>
            </div>
          ))}
        </div>
      </div>

      <span className="order-product-price">
        {item.quantity || 1} ×{" "}
        {Number(item.price).toLocaleString("en-US")}{" "}
        {isAr ? "جنيه" : "EGP"}
      </span>
    </div>
  ))}
</div>

{/* Supplier Reviews */}
<div className="supplier-reviews-section">
  <h4>{isAr ? "تقييم الموردين" : "Rate Suppliers"}</h4>

  {[...new Set(
    order.items
      .map((item) => item.supplier_id)
      .filter(Boolean)
  )].map((supplierId) => {
    const supplierItems = order.items.filter(
      (item) => item.supplier_id === supplierId
    );

    const supplierStatus = supplierItems[0]?.status;

    const existingReview = supplierReviews.find(
      (review) =>
        String(review.order_id) === String(order.id) &&
        review.supplier_id === supplierId
    );

    const reviewKey = `${order.id}_${supplierId}`;
    const draft = reviewDrafts[reviewKey] || {};

    return (
      <div className="supplier-review-card" key={supplierId}>
        {supplierStatus !== "Delivered" ? (
          <p>
            {isAr
              ? "يمكنك تقييم المورد بعد استلام الطلب."
              : "You can rate the supplier after receiving the order."}
          </p>
        ) : existingReview ? (
          <div>
            <p>
              {isAr ? "تقييمك:" : "Your rating:"}{" "}
              {"★".repeat(existingReview.rating)}
              {"☆".repeat(5 - existingReview.rating)}
            </p>

            {existingReview.comment && <p>{existingReview.comment}</p>}

            <small>
              {isAr ? "تم إرسال تقييمك بالفعل" : "Review submitted"}
            </small>
          </div>
        ) : (
          <div>
            <p>{isAr ? "قيم المورد" : "Rate this supplier"}</p>

            <div className="review-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() =>
                    setReviewDrafts((previous) => ({
                      ...previous,
                      [reviewKey]: {
                        ...previous[reviewKey],
                        rating: star,
                      },
                    }))
                  }
                  style={{
                    color:
                      star <= (draft.rating || 0) ? "#f5a623" : "#aaa",
                    fontSize: "28px",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              placeholder={
                isAr ? "تعليقك (اختياري)" : "Your comment (optional)"
              }
              value={draft.comment || ""}
              onChange={(e) =>
                setReviewDrafts((previous) => ({
                  ...previous,
                  [reviewKey]: {
                    ...previous[reviewKey],
                    comment: e.target.value,
                  },
                }))
              }
            />

            <button
              type="button"
              disabled={
                !draft.rating || submittingReview === reviewKey
              }
              onClick={() =>
                handleSubmitReview(order.id, supplierId)
              }
            >
              {submittingReview === reviewKey
                ? isAr
                  ? "جاري الإرسال..."
                  : "Submitting..."
                : isAr
                  ? "إرسال التقييم"
                  : "Submit Review"}
            </button>
          </div>
        )}
      </div>
    );
  })}
</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MyOrders;
