

import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { supabase } from "../supabase";
import "./CustomerDashboard.css";

function CustomerDashboard({ currentUser }) {
  const { isAr } = useOutletContext();

  const [ordersCount, setOrdersCount] = useState(0);
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    const fetchDashboardOrders = async () => {
      try {
        if (!currentUser || currentUser.role !== "customer") return;

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;

        if (!user || user.id !== currentUser.id) {
          throw new Error("جلسة تسجيل الدخول غير متطابقة");
        }

        const [countResult, latestResult] = await Promise.all([
          supabase
            .from("orders")
            .select("id", { count: "exact", head: true })
            .eq("customer_id", user.id),

          supabase
            .from("orders")
            .select("id, created_at, status, total")
            .eq("customer_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
        ]);

        if (countResult.error) throw countResult.error;
        if (latestResult.error) throw latestResult.error;

        setOrdersCount(countResult.count || 0);
        setLastOrder(latestResult.data);
      } catch (err) {
        console.error("Dashboard orders error:", err);
      }
    };

    fetchDashboardOrders();
  }, [currentUser]);

  return (
    <>
      <h1>
        {isAr
          ? `أهلاً ${currentUser.name}`
          : `Welcome ${currentUser.name}`}
      </h1>

      <p>
        {isAr
          ? "مرحباً بك في حسابك على صرفها"
          : "Welcome to your Sarrafha account"}
      </p>

      <div className="dashboard-cards">

        <div className="customer-card" id="customer-account">
          <h2>{isAr ? "بيانات حسابك" : "Your Account"}</h2>

          <p>
            {isAr ? "الاسم:" : "Name:"} {currentUser.name}
          </p>

          <p>
            {isAr ? "البريد الإلكتروني:" : "Email:"} {currentUser.email}
          </p>
        </div>

        <div className="customer-card">
          <h2>
            {isAr ? "ملخص طلباتك" : "Your Orders Summary"}
          </h2>

          <p>
            {isAr ? "عدد طلباتك:" : "Total Orders:"} {ordersCount}
          </p>
        </div>

        <div className="customer-card">
          <h2>
            {isAr ? "آخر طلب ليك" : "Your Latest Order"}
          </h2>

          {lastOrder ? (
            <>
              <p>
                {isAr ? "رقم الطلب:" : "Order ID:"} {lastOrder.id}
              </p>

              <p>
                {isAr ? "تاريخ الطلب:" : "Order Date:"}{" "}
                {new Date(lastOrder.created_at).toLocaleDateString(
                  isAr ? "ar-EG" : "en-US"
                )}
              </p>

              <p>
                {isAr ? "حالة الطلب:" : "Order Status:"}{" "}
                {lastOrder.status}
              </p>

              <p>
                {isAr ? "الإجمالي:" : "Total:"} {lastOrder.total} EGP
              </p>
            </>
          ) : (
            <p>
              {isAr ? "لا توجد طلبات حتى الآن" : "No orders yet"}
            </p>
          )}
        </div>

      </div>

    </>
  );
}

export default CustomerDashboard;
