


import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./SupplierDashboard.css";
import { supabase } from "../supabase";

function SupplierDashboard({ isAr = true, onLogout }) {
  const navigate = useNavigate();

  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sarfhaCurrentUser"));
    } catch {
      return null;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const location = useLocation();
const activeSection =
  new URLSearchParams(location.search).get("section") || "dashboard";
  const [editingProductId, setEditingProductId] = useState(null);
  const [image, setImage] = useState("");
const [supplierProducts, setSupplierProducts] = useState([]);
const [loadingProducts, setLoadingProducts] = useState(true);
const [supplierOrders, setSupplierOrders] = useState([]);
const [loadingOrders, setLoadingOrders] = useState(true);
const [orderStatuses, setOrderStatuses] = useState({});
const [updatingOrder, setUpdatingOrder] = useState(null);
const [openStatusOrder, setOpenStatusOrder] = useState(null);
const [salesPeriod, setSalesPeriod] = useState("all");
const [supplierReviews, setSupplierReviews] = useState([]);
const [loadingReviews, setLoadingReviews] = useState(true);
const [reviewsError, setReviewsError] = useState("");


useEffect(() => {
  const fetchSupplierProducts = async () => {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        setSupplierProducts([]);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("supplier_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      setSupplierProducts(
        data.map((product) => ({
          ...product,
          ar: product.name_ar,
          oldPrice: product.old_price,
        }))
      );
    } catch (error) {
      console.error("Error loading supplier products:", error);
    } finally {
      setLoadingProducts(false);
    }
  };

  fetchSupplierProducts();
}, []);

useEffect(() => {
  const fetchSupplierOrders = async () => {
    try {
      const { data, error } = await supabase.rpc(
        "get_supplier_orders"
      );

      if (error) throw error;

      setSupplierOrders(data || []);
      const { data: statuses, error: statusesError } = await supabase
  .from("supplier_order_status")
  .select("order_id, status");

if (statusesError) throw statusesError;

const statusesMap = {};
(statuses || []).forEach((item) => {
  statusesMap[item.order_id] = item.status;
});

setOrderStatuses(statusesMap);
    } catch (error) {
      console.error("Error loading supplier orders:", error);
    } finally {
      setLoadingOrders(false);
    }
  };

  fetchSupplierOrders();
}, []);

useEffect(() => {
  const fetchSupplierReviews = async () => {
    try {
      setLoadingReviews(true);
      setReviewsError("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) {
        setSupplierReviews([]);
        return;
      }

      const { data, error } = await supabase
        .from("supplier_reviews")
        .select("id, order_id, rating, comment, created_at")
        .eq("supplier_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSupplierReviews(data || []);
    } catch (error) {
      console.error("Error loading supplier reviews:", error);
      setReviewsError(
        isAr
          ? "حدث خطأ أثناء تحميل التقييمات"
          : "There was an error loading reviews"
      );
    } finally {
      setLoadingReviews(false);
    }
  };

  fetchSupplierReviews();
}, [isAr]);

  const [formData, setFormData] = useState({
    name: "",
    ar: "",
    category: "Food",
    oldPrice: "",
    price: "",
    quantity: "",
    expiry: "",
  });


const stockAlerts = supplierProducts.flatMap((product) => {
  const alerts = [];
  const quantity = Number(product.quantity);

  if (quantity === 0) {
    alerts.push({
      id: `${product.id}-out`,
      type: "out",
      product,
    });
  } else if (quantity > 0 && quantity <= 5) {
    alerts.push({
      id: `${product.id}-low`,
      type: "low",
      product,
    });
  }

  // قراءة تاريخ الصلاحية بصيغة YYYY-MM-DD فقط
  const expiry = String(product.expiry || "").trim();
  const match = expiry.match(/^(\d{4})-(\d{2})-(\d{2})$/);

  if (match) {
    const [, year, month, day] = match.map(Number);
    const expiryDate = new Date(year, month - 1, day);

    // التأكد من أن التاريخ صحيح
    if (
      expiryDate.getFullYear() === year &&
      expiryDate.getMonth() === month - 1 &&
      expiryDate.getDate() === day
    ) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const daysLeft = Math.round(
        (expiryDate - today) / (1000 * 60 * 60 * 24)
      );

      if (daysLeft < 0) {
        alerts.push({
          id: `${product.id}-expired`,
          type: "expired",
          product,
          daysLeft,
        });
      } else if (daysLeft <= 7) {
        alerts.push({
          id: `${product.id}-expiry`,
          type: "expiry",
          product,
          daysLeft,
        });
      }
    }
  }

  return alerts;
});

const handleDelete = async (productId) => {
  const confirmed = window.confirm(
    isAr
      ? "هل أنتِ متأكدة من حذف المنتج؟"
      : "Are you sure you want to delete this product?"

  );

  if (!confirmed) return;

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("يجب تسجيل الدخول أولاً");

    const { data, error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId)
      .eq("supplier_id", user.id)
      .select()
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      alert(isAr ? "لم يتم حذف المنتج" : "Product was not deleted");
      return;
    }

    setSupplierProducts((prev) =>
      prev.filter((product) => product.id !== productId)
    );

    alert(isAr ? "تم حذف المنتج بنجاح" : "Product deleted successfully");
  } catch (error) {
    console.error("Delete error:", error);
    alert(isAr ? "حدث خطأ أثناء حذف المنتج" : "Error deleting product");
  }
};


const handleLogout = async () => {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    localStorage.removeItem("sarfhaCurrentUser");
    onLogout?.();

 navigate("/login", { replace: true });    
  } catch (error) {
    console.error("Logout error:", error);
    alert(isAr ? "حدث خطأ أثناء تسجيل الخروج" : "Logout failed");
  }
};



const handleUpdateOrderStatus = async (orderId, newStatus) => {
  setUpdatingOrder(orderId);

  try {
    const { error } = await supabase.rpc(
      "update_supplier_order_status",
      {
        p_order_id: orderId,
        p_status: newStatus,
      }
    );

    if (error) throw error;

    setOrderStatuses((prev) => ({
      ...prev,
      [orderId]: newStatus,
    }));
  } catch (error) {
    console.error("Error updating order status:", error);
    alert(isAr ? "حدث خطأ أثناء تحديث الحالة" : "Error updating order status");
  } finally {
    setUpdatingOrder(null);
  }
};


const today = new Date();
today.setHours(0, 0, 0, 0);

const periodStart = new Date(today);

if (salesPeriod === "today") {
  // بداية اليوم
} else if (salesPeriod === "7days") {
  periodStart.setDate(today.getDate() - 6);
} else if (salesPeriod === "30days") {
  periodStart.setDate(today.getDate() - 29);
}

const filteredDeliveredItems = supplierOrders.filter((item) => {
  if (orderStatuses[item.order_id] !== "Delivered") {
    return false;
  }

  if (salesPeriod === "all") {
    return true;
  }

  const orderDate = new Date(item.created_at);
  return orderDate >= periodStart && orderDate <= new Date();
});

const totalSales = filteredDeliveredItems.reduce(
  (total, item) => total + Number(item.item_subtotal || 0),
  0
);

const completedOrders = new Set(
  filteredDeliveredItems.map((item) => item.order_id)
).size;

const soldQuantity = filteredDeliveredItems.reduce(
  (total, item) => total + Number(item.item_quantity || 0),
  0
);

const averageOrderValue =
  completedOrders > 0 ? totalSales / completedOrders : 0;

  const previousPeriodItems = (() => {
  if (salesPeriod === "all") return [];

  const periodDuration =
    salesPeriod === "today"
      ? 1
      : salesPeriod === "7days"
      ? 7
      : 30;

  const previousStart = new Date(periodStart);
  previousStart.setDate(
    previousStart.getDate() - periodDuration
  );

  const previousEnd = new Date(periodStart);
  previousEnd.setMilliseconds(-1);

  return supplierOrders.filter((item) => {
    if (orderStatuses[item.order_id] !== "Delivered") {
      return false;
    }

    const orderDate = new Date(item.created_at);

    return orderDate >= previousStart && orderDate <= previousEnd;
  });
})();

const previousSales = previousPeriodItems.reduce(
  (total, item) => total + Number(item.item_subtotal || 0),
  0
);

const salesChange =
  previousSales > 0
    ? ((totalSales - previousSales) / previousSales) * 100
    : null;

const topProducts = Object.values(
  filteredDeliveredItems.reduce((groups, item) => {
    const id = item.item_id;

    if (!groups[id]) {
      groups[id] = {
        id,
        name: isAr ? item.item_name_ar : item.item_name,
        quantity: 0,
        sales: 0,
      };
    }

    groups[id].quantity += Number(item.item_quantity || 0);
    groups[id].sales += Number(item.item_subtotal || 0);

    return groups;
  }, {})
).sort((a, b) => b.quantity - a.quantity);


const chartData = (() => {
  const now = new Date();
  const buckets = [];

  const getDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const salesByBucket = {};

  filteredDeliveredItems.forEach((item) => {
    const date = new Date(item.created_at);
    let key;

    if (salesPeriod === "today") {
      key = `${getDateKey(date)}-${date.getHours()}`;
    } else if (salesPeriod === "all") {
      key = `${date.getFullYear()}-${date.getMonth()}`;
    } else {
      key = getDateKey(date);
    }

    salesByBucket[key] =
      (salesByBucket[key] || 0) +
      Number(item.item_subtotal || 0);
  });

  if (salesPeriod === "today") {
    for (let hour = 0; hour <= now.getHours(); hour++) {
      const key = `${getDateKey(now)}-${hour}`;

      buckets.push({
        key,
        label: `${String(hour).padStart(2, "0")}:00`,
        sales: salesByBucket[key] || 0,
      });
    }
  } else if (salesPeriod === "all") {
    if (filteredDeliveredItems.length > 0) {
      const dates = filteredDeliveredItems.map(
        (item) => new Date(item.created_at)
      );

      const firstDate = new Date(
        Math.min(...dates.map((date) => date.getTime()))
      );

      const currentDate = new Date(
        firstDate.getFullYear(),
        firstDate.getMonth(),
        1
      );

      while (currentDate <= now) {
        const key = `${currentDate.getFullYear()}-${currentDate.getMonth()}`;

        buckets.push({
          key,
          label: currentDate.toLocaleDateString(
            isAr ? "ar-EG" : "en-US",
            { month: "short", year: "numeric" }
          ),
          sales: salesByBucket[key] || 0,
        });

        currentDate.setMonth(currentDate.getMonth() + 1);
      }
    }
  } else if (salesPeriod === "30days") {
    for (let week = 0; week < 5; week++) {
      const start = new Date(periodStart);
      start.setDate(periodStart.getDate() + week * 7);

      const end = new Date(start);
      end.setDate(start.getDate() + 6);

      if (end > now) {
        end.setTime(now.getTime());
      }

      let sales = 0;
      const current = new Date(start);

      while (current <= end) {
        sales += salesByBucket[getDateKey(current)] || 0;
        current.setDate(current.getDate() + 1);
      }

      const startLabel = start.toLocaleDateString(
        isAr ? "ar-EG" : "en-US",
        { day: "numeric", month: "short" }
      );

      const endLabel = end.toLocaleDateString(
        isAr ? "ar-EG" : "en-US",
        { day: "numeric", month: "short" }
      );

      buckets.push({
        key: `week-${week}`,
        label: `${startLabel} - ${endLabel}`,
        sales,
      });
    }
  } else {
    for (let i = 0; i < 7; i++) {
      const date = new Date(periodStart);
      date.setDate(periodStart.getDate() + i);

      const key = getDateKey(date);

      buckets.push({
        key,
        label: date.toLocaleDateString(
          isAr ? "ar-EG" : "en-US",
          { day: "numeric", month: "short" }
        ),
        sales: salesByBucket[key] || 0,
      });
    }
  }

  return buckets;
})();

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setImage(reader.result);
    };

    reader.readAsDataURL(file);
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  if (
    !formData.name.trim() ||
    !formData.ar.trim() ||
    !formData.oldPrice ||
    !formData.price ||
    !formData.quantity
  ) {
    alert(isAr ? "من فضلك اكملي البيانات المطلوبة" : "Please complete the required fields");
    return;
  }

  const oldPrice = Number(formData.oldPrice);
  const price = Number(formData.price);
  const quantity = Number(formData.quantity);

  if (oldPrice <= 0 || price <= 0 || quantity <= 0 || price >= oldPrice) {
    alert(
      isAr
        ? "تأكدي من الأسعار والكمية. السعر بعد الخصم لازم يكون أقل من السعر القديم"
        : "Check the prices and quantity. Discounted price must be lower than old price"
    );
    return;
  }

  try {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("User not logged in");

    const discount = Math.round(
      ((oldPrice - price) / oldPrice) * 100
    );

    // الاحتفاظ بصورة المنتج القديمة عند التعديل
    const existingProduct = supplierProducts.find(
      (product) => String(product.id) === String(editingProductId)
    );

    let imageUrl = image || existingProduct?.image || "";

    // رفع الصورة إلى Supabase Storage لو كانت صورة جديدة
    if (image && image.startsWith("data:")) {
      const imageBlob = await (await fetch(image)).blob();
      const extension = imageBlob.type.split("/")[1] || "jpg";
      const imagePath = `${user.id}/${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(imagePath, imageBlob, {
          contentType: imageBlob.type,
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(imagePath);

      imageUrl = publicUrlData.publicUrl;
    }

    const productData = {
      name: formData.name.trim(),
      name_ar: formData.ar.trim(),
      category: formData.category,
      old_price: oldPrice,
      price: price,
      discount: `${discount}%`,
      quantity: quantity,
      expiry: formData.expiry,
      image: imageUrl,
      supplier_id: user.id,
    };

    let savedProduct;
    
    if (editingProductId) {
      const { data, error } = await supabase
        .from("products")
        .update(productData)
        .eq("id", editingProductId)
        .eq("supplier_id", user.id)
        .select()
        .single();

      if (error) throw error;
      savedProduct = data;
    } else {
      const { data, error } = await supabase
        .from("products")
        .insert(productData)
        .select()
        .single();

      if (error) throw error;
      savedProduct = data;
    }

    const formattedProduct = {
      ...savedProduct,
      ar: savedProduct.name_ar,
      oldPrice: savedProduct.old_price,
    };

    setSupplierProducts((prev) => {
      if (editingProductId) {
        return prev.map((product) =>
          String(product.id) === String(editingProductId)
            ? formattedProduct
            : product
        );
      }

      return [formattedProduct, ...prev];
    });

    alert(
      isAr
        ? editingProductId
          ? "تم تعديل المنتج بنجاح"
          : "تمت إضافة المنتج بنجاح"
        : editingProductId
          ? "Product updated successfully"
          : "Product added successfully"
    );

    setEditingProductId(null);

    setFormData({
      name: "",
      ar: "",
      category: "Food",
      oldPrice: "",
      price: "",
      quantity: "",
      expiry: "",
    });

    setImage("");
    setShowForm(false);

  } catch (error) {
    console.error("Product save error:", error);
    alert(
      isAr
        ? "حدث خطأ أثناء حفظ المنتج: " + error.message
        : "Error saving product: " + error.message
    );
  }
};

  
return (
  <>
 
<main className="supplier-content">

  {activeSection === "dashboard" && (
    <>
      <h1>
        {isAr

          ? `أهلاً ${currentUser.name}`
          : `Welcome ${currentUser.name}`}
      </h1>

    
      <div className="supplier-stats">
        <div className="stat-card">
          <h3>{isAr ? "إجمالي المنتجات" : "Total Products"}</h3>
          <p>{supplierProducts.length}</p>
        </div>

        <div className="stat-card">
          <h3>{isAr ? "المنتجات الغذائية" : "Food Products"}</h3>
          <p>
            {supplierProducts.filter(
              (product) => product.category === "Food"
            ).length}
          </p>
        </div>

        <div className="stat-card">
          <h3>{isAr ? "قيمة المنتجات" : "Products Value"}</h3>
          <p>
            {supplierProducts.reduce(
              (total, product) =>
                total + product.price * product.quantity,
              0
            ).toLocaleString()} EGP
          </p>
        </div>
      </div>

      <section className="supplier-card">
        <h2>{isAr ? "إدارة منتجاتك" : "Manage Your Products"}</h2>

        <p>
          {isAr
            ? "من هنا ستتمكن من إضافة منتجاتك وإدارة العروض."
            : "Add your products and manage your offers here."}
        </p>

        <button onClick={() => navigate("/add-product")}>
          {isAr ? "إضافة منتج جديد" : "Add New Product"}
        </button>
      </section>
    </>
  )}

  {activeSection === "products" && (
    <section className="supplier-card">
      <h2>{isAr ? "منتجاتي" : "My Products"}</h2>

      {loadingProducts ? (
        <p>{isAr ? "جاري تحميل المنتجات..." : "Loading products..."}</p>
      ) : supplierProducts.length === 0 ? (
        <p>{isAr ? "لم تضف أي منتجات حتى الآن" : "No products added yet"}</p>
      ) : (
        <div className="my-products-list">
          {supplierProducts.map((product) => (
            <div key={product.id} className="my-product-item">
              <img
                src={product.image}
                alt={product.name}
                width="80"
              />

              <div>
                <h3>{isAr ? product.ar : product.name}</h3>
                <p>{product.price} EGP</p>

                <p>
                  {isAr ? "الكمية:" : "Quantity:"} {product.quantity}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/add-product", { state: { product } })
                  }
                >
                  {isAr ? "تعديل المنتج" : "Edit Product"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(product.id)}
                >
                  {isAr ? "حذف المنتج" : "Delete Product"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )}

{activeSection === "stock-alerts" && (
  <section className="supplier-card">
    <h2>{isAr ? "تنبيهات المخزون" : "Stock Alerts"}</h2>

    {loadingProducts ? (
      <p>{isAr ? "جاري تحميل المنتجات..." : "Loading products..."}</p>
    ) : stockAlerts.length === 0 ? (
      <p>
        {isAr
          ? "ممتاز! لا توجد تنبيهات حالياً"
          : "Great! No alerts at the moment."}
      </p>
    ) : (
      <>
        <div className="supplier-stats">
          <div className="stat-card">
            <h3>{isAr ? "إجمالي التنبيهات" : "Total Alerts"}</h3>
            <p>{stockAlerts.length}</p>
          </div>

          <div className="stat-card">
            <h3>{isAr ? "نفد المخزون" : "Out of Stock"}</h3>
            <p>{stockAlerts.filter(a => a.type === "out").length}</p>
          </div>

          <div className="stat-card">
            <h3>{isAr ? "مخزون منخفض" : "Low Stock"}</h3>
            <p>{stockAlerts.filter(a => a.type === "low").length}</p>
          </div>

          <div className="stat-card">
            <h3>{isAr ? "تنبيهات الصلاحية" : "Expiry Alerts"}</h3>
            <p>
              {stockAlerts.filter(
                a => ["expiry", "expired"].includes(a.type)
              ).length}
            </p>
          </div>
        </div>

        <div className="my-products-list">
          {stockAlerts.map((alert) => (
            <div
            
  className={`my-product-item stock-alert-item stock-alert-${alert.type}`}
  key={alert.id}
>
              <h3>
                {isAr ? alert.product.ar : alert.product.name}
              </h3>

              <p>
                {isAr ? "الكمية المتاحة: " : "Available quantity: "}
                {alert.product.quantity}
              </p>

              <p>
                {alert.type === "out"
                  ? (isAr ? "نفد المخزون" : "Out of Stock")
                  : alert.type === "low"
                  ? (isAr ? "المخزون منخفض" : "Low Stock")
                  : alert.type === "expired"
                  ? (isAr ? "المنتج منتهي الصلاحية" : "Expired Product")
                  : isAr
                  ? `متبقي ${alert.daysLeft} يوم على انتهاء الصلاحية`
                  : `${alert.daysLeft} days until expiry`}
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/add-product", {
                    state: { product: alert.product }
                  })
                }
              >
                {isAr ? "تعديل المنتج" : "Edit Product"}
              </button>
            </div>
          ))}
        </div>
      </>
    )}
  </section>
)}


{activeSection === "sales-analytics" && (
  <section className="supplier-card">
    <h2>{isAr ? "تحليل المبيعات" : "Sales Analytics"}</h2>
    <div className="sales-period-filter">
  {[
    { value: "all", ar: "كل الوقت", en: "All Time" },
    { value: "30days", ar: "آخر 30 يوم", en: "Last 30 Days" },
    { value: "7days", ar: "آخر 7 أيام", en: "Last 7 Days" },
    { value: "today", ar: "اليوم", en: "Today" },
  ].map((period) => (
    <button
      key={period.value}
      type="button"
      className={salesPeriod === period.value ? "active" : ""}
      onClick={() => setSalesPeriod(period.value)}
    >
      {isAr ? period.ar : period.en}
    </button>
  ))}
</div>


<div className="sales-chart-card">
  <h3>
    {isAr ? "حركة المبيعات" : "Sales Overview"}
  </h3>

  {totalSales === 0 ? (
    <p>
      {isAr
        ? "لا توجد مبيعات لعرضها في هذه الفترة"
        : "No sales to display for this period"}
    </p>
  ) : (

    <div
  className="sales-chart"
  style={{
    gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))`,
  }}
>
      {chartData.map((point, index) => {
        const maxSales = Math.max(
          ...chartData.map((item) => item.sales),
          1
        );

        const height = (point.sales / maxSales) * 100;

        return (
          <div className="sales-chart-column" key={point.key}>
            <span className="sales-chart-value">
              {point.sales > 0 ? point.sales.toFixed(0) : ""}
            </span>

            <div className="sales-chart-bar-wrapper">
              <div
                className="sales-chart-bar"
                style={{ height: `${height}%` }}
              />
            </div>
           <span className="sales-chart-label">
  {point.label}
</span>

          </div>
        );
      })}
    </div>
  )}
</div>

<div className="supplier-stats">
  <div className="stat-card">
    <h3>{isAr ? "إجمالي المبيعات" : "Total Sales"}</h3>
    <p>{totalSales.toFixed(2)} EGP</p>

    {salesPeriod !== "all" && (
      <div className="sales-comparison">
        <span>
          {isAr ? "الفترة السابقة: " : "Previous period: "}
          {previousSales.toFixed(2)} EGP
        </span>

        {salesChange !== null ? (
          <span
            className={
              salesChange > 0
                ? "sales-change positive"
                : salesChange < 0
                ? "sales-change negative"
                : "sales-change neutral"
            }
          >
            {salesChange > 0 ? "↑ " : salesChange < 0 ? "↓ " : ""}
            {Math.abs(salesChange).toFixed(1)}%
          </span>
        ) : (
          <span className="sales-change neutral">
            {isAr
              ? "لا توجد مبيعات سابقة للمقارنة"
              : "No previous sales to compare"}
          </span>
        )}
      </div>
    )}
  </div>

  <div className="stat-card">
    <h3>{isAr ? "الطلبات المكتملة" : "Completed Orders"}</h3>
    <p>{completedOrders}</p>
  </div>

  <div className="stat-card">
    <h3>{isAr ? "متوسط قيمة الطلب" : "Average Order Value"}</h3>
    <p>{averageOrderValue.toFixed(2)} EGP</p>
  </div>

  <div className="stat-card">
    <h3>{isAr ? "المنتجات المباعة" : "Products Sold"}</h3>
    <p>{soldQuantity}</p>
  </div>
</div>


  </section>
)}
  {activeSection === "reviews" && (
    <section className="supplier-card supplier-reviews-dashboard">
      <h2>{isAr ? "تقييمات العملاء" : "Customer Reviews"}</h2>

      {loadingReviews ? (
        <p>{isAr ? "جاري تحميل التقييمات..." : "Loading reviews..."}</p>
      ) : reviewsError ? (
        <p className="supplier-reviews-error">{reviewsError}</p>
      ) : supplierReviews.length === 0 ? (
        <div className="supplier-reviews-empty">
          <p>{isAr ? "لسه مفيش تقييمات لمنتجاتك." : "You don't have any reviews yet."}</p>
        </div>
      ) : (
        <>
          <div className="supplier-review-summary">
            <strong>
              {(
                supplierReviews.reduce(
                  (total, review) => total + Number(review.rating || 0),
                  0
                ) / supplierReviews.length
              ).toFixed(1)}
              <span>/ 5</span>
            </strong>
            <div className="supplier-review-summary-stars" aria-label="Average rating">
              {"★".repeat(Math.round(
                supplierReviews.reduce(
                  (total, review) => total + Number(review.rating || 0),
                  0
                ) / supplierReviews.length
              ))}
              {"☆".repeat(5 - Math.round(
                supplierReviews.reduce(
                  (total, review) => total + Number(review.rating || 0),
                  0
                ) / supplierReviews.length
              ))}
            </div>
            <small>
              {supplierReviews.length}{" "}
              {isAr
                ? supplierReviews.length === 1 ? "تقييم" : "تقييمات"
                : supplierReviews.length === 1 ? "review" : "reviews"}
            </small>
          </div>

          <div className="supplier-reviews-list">
            {supplierReviews.map((review) => (
              <article className="supplier-dashboard-review" key={review.id}>
                <div className="supplier-dashboard-review-top">
                  <strong>
                    {isAr ? "طلب رقم: " : "Order #"}
                    {review.order_id}
                  </strong>
                  <span className="supplier-dashboard-review-date">
                    {review.created_at
                      ? new Date(review.created_at).toLocaleDateString(
                          isAr ? "ar-EG" : "en-US",
                          { year: "numeric", month: "short", day: "numeric" }
                        )
                      : ""}
                  </span>
                </div>

                <div className="supplier-dashboard-review-stars" aria-label={`${review.rating} out of 5 stars`}>
                  {"★".repeat(Number(review.rating || 0))}
                  {"☆".repeat(5 - Number(review.rating || 0))}
                </div>

                <p className="supplier-dashboard-review-comment">
                  {review.comment || (isAr ? "لم يكتب العميل تعليقًا." : "The customer did not leave a comment.")}
                </p>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  )}

  {activeSection === "orders" && (
    <section className="supplier-card">
      <h2>{isAr ? "طلبات العملاء" : "Customer Orders"}</h2>

      {loadingOrders ? (
        <p>{isAr ? "جاري تحميل الطلبات..." : "Loading orders..."}</p>
      ) : supplierOrders.length === 0 ? (
        <p>
          {isAr
            ? "لا توجد طلبات لمنتجاتك حتى الآن"
            : "No orders for your products yet"}
        </p>
      ) : (
        Object.values(
          supplierOrders.reduce((groups, item) => {
            if (!groups[item.order_id]) {
              groups[item.order_id] = {
                ...item,
                items: [],
              };
            }

            groups[item.order_id].items.push(item);
            return groups;
          }, {})
        ).map((order) => {
          const currentStatus =
            orderStatuses[order.order_id] || "Pending";

          return (
            <div key={order.order_id} className="my-product-item">
              <div>
                <h3>
                  {isAr ? "طلب رقم: " : "Order #"}
                  {order.order_id}
                </h3>

                <p>
                  {isAr ? "العميل: " : "Customer: "}
                  {order.customer_name}
                </p>

                <p>
                  {isAr ? "رقم الهاتف: " : "Phone: "}
                  {order.phone}
                </p>

                <p>
                  {isAr ? "العنوان: " : "Address: "}
                  {order.address}
                </p>

<div className="order-status-row">
  <strong>
    {isAr ? "حالة الطلب:" : "Order Status:"}
  </strong>

  <span
    className={`order-status-badge ${
      currentStatus === "Pending"
        ? "status-pending"
        : currentStatus === "Processing"
        ? "status-processing"
        : "status-delivered"
    }`}
  >
    {currentStatus === "Pending"
      ? isAr ? "قيد الانتظار" : "Pending"
      : currentStatus === "Processing"
      ? isAr ? "جاري التجهيز" : "Processing"
      : isAr ? "تم التسليم" : "Delivered"}
  </span>
</div>
                <h4>{isAr ? "المنتجات:" : "Products:"}</h4>

                {order.items.map((item, index) => (
                  <div key={`${item.item_id}-${index}`}>
                    <p>
                      {isAr ? item.item_name_ar : item.item_name}
                    </p>

                    <p>
                      {isAr ? "الكمية: " : "Quantity: "}
                      {item.item_quantity}
                    </p>

                    <p>
                      {isAr ? "الإجمالي: " : "Subtotal: "}
                      {Number(item.item_subtotal).toFixed(2)} EGP
                    </p>
                  </div>
                ))}

                <strong>
                  {isAr
                    ? "إجمالي منتجاتك في الطلب: "
                    : "Your order subtotal: "}
                  {order.items
                    .reduce(
                      (total, item) =>
                        total + Number(item.item_subtotal),
                      0
                    )
                    .toFixed(2)} EGP
                </strong>

                <div style={{ marginTop: "15px" }}>
                  <label>
                    {isAr ? "تغيير حالة الطلب: " : "Update Order Status: "}
                  </label>
              <div className="custom-status-dropdown">
  <button
    type="button"
    className={`custom-status-trigger ${
      currentStatus.toLowerCase()
    }`}
    disabled={updatingOrder === order.order_id}
    onClick={() =>
      setOpenStatusOrder(
        openStatusOrder === order.order_id
          ? null
          : order.order_id
      )
    }
  >
    <span>
      {currentStatus === "Pending"
        ? isAr ? "قيد الانتظار" : "Pending"
        : currentStatus === "Processing"
        ? isAr ? "جاري التجهيز" : "Processing"
        : isAr ? "تم التسليم" : "Delivered"}
    </span>

    <span className="dropdown-arrow">⌄</span>
  </button>

  {openStatusOrder === order.order_id && (
    <div className="custom-status-options">
      {[
        { value: "Pending", ar: "قيد الانتظار", en: "Pending" },
        { value: "Processing", ar: "جاري التجهيز", en: "Processing" },
        { value: "Delivered", ar: "تم التسليم", en: "Delivered" },
      ].map((status) => (
        <button
          type="button"
          key={status.value}
          className={`custom-status-option ${
            currentStatus === status.value ? "selected" : ""
          }`}
          disabled={updatingOrder === order.order_id}
          onClick={() => {
            setOpenStatusOrder(null);
            handleUpdateOrderStatus(
              order.order_id,
              status.value
            );
          }}
        >
          <span>{isAr ? status.ar : status.en}</span>

          {currentStatus === status.value && (
            <span>✓</span>
          )}
        </button>
      ))}
    </div>
  )}
</div>

                  {updatingOrder === order.order_id && (
                    <p>
                      {isAr ? "جاري التحديث..." : "Updating..."}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
    </section>
  )}

</main>
  </>
  );
}

export default SupplierDashboard;