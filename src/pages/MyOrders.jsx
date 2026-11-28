


import { useState, useEffect } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { supabase } from "../supabase";
import "./MyOrders.css";

function MyOrders({ currentUser }) {
  const navigate = useNavigate();
  const { isAr } = useOutletContext();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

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
        }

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

            <button onClick={() => navigate("/")}>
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
                  <div
                    className="order-product"
                    key={`${item.id}-${index}`}
                  >
                    <div>
                      <span>{isAr ? item.name_ar || item.name : item.name}</span>

                      <p className="order-status">
                        {isAr ? "الحالة:" : "Status:"}{" "}
                        {statusLabels[item.status] || item.status}
                      </p>
                    </div>

                    <span>
                      {item.quantity || 1} ×{" "}
                      {Number(item.price).toLocaleString("en-US")}{" "}
                      {isAr ? "جنيه" : "EGP"}
                    </span>
                  </div>
                ))}
              </div>

              <p>
                {isAr ? "طريقة الدفع:" : "Payment Method:"}{" "}
                {order.payment_method === "cod"
                  ? isAr
                    ? "الدفع عند الاستلام"
                    : "Cash on Delivery"
                  : isAr
                    ? "بطاقة تجريبية"
                    : "Test Card"}
              </p>

              <h3>
                {isAr ? "الإجمالي:" : "Total:"}{" "}
                {Number(order.total).toLocaleString("en-US")}{" "}
                {isAr ? "جنيه" : "EGP"}
              </h3>

              {order.status === "Pending" &&
                order.items.every(
                  (item) => item.status === "Pending"
                ) && (
                  <button
                    type="button"
                    className="delete-order-btn"
                    disabled={deletingId === order.id}
                    onClick={() => handleDeleteOrder(order.id)}
                  >
                    {deletingId === order.id
                      ? isAr
                        ? "جاري الحذف..."
                        : "Deleting..."
                      : isAr
                        ? "حذف الطلب"
                        : "Delete Order"}
                  </button>
                )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MyOrders;
