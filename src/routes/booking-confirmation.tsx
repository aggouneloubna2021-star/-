import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { CheckCircle, Home, Calendar } from "lucide-react";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/booking-confirmation")({
  head: () => ({ meta: [{ title: "تأكيد الحجز — تكفل" }] }),
  component: BookingConfirmationPage,
});

function BookingConfirmationPage() {
  const [isCare, setIsCare] = useState(false);

  useEffect(() => {
    try {
      const lastService = localStorage.getItem("last_booking_service");
      if (lastService === "care") {
        setIsCare(true);
      }
    } catch (e) {
      console.error("Could not read last_booking_service from localStorage", e);
    }
  }, []);

  return (
    <PageShell>
      <div className="mx-auto max-w-xl px-4 py-20 animate-fade-in text-center" dir="rtl">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg p-8 space-y-6 flex flex-col items-center">
          <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500">
            <CheckCircle className="h-12 w-12" />
          </div>

          <h1 className="text-2xl font-extrabold text-slate-900">تم إرسال طلب الحجز بنجاح!</h1>

          <p className="text-slate-600 text-sm leading-relaxed max-w-md">
            لقد تم تسجيل طلب حجز الموعد الخاص بك بنجاح لدى المختص. يمكنك متابعة حالة الطلب من خلال
            لوحة تحكم حسابك لطلب المتابعة.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full pt-4">
            <Link
              to="/patient"
              className={`flex items-center justify-center gap-2 bg-[#0284C7] hover:bg-[#0274b0] text-white py-3 px-4 rounded-xl font-bold text-sm transition-all shadow-sm cursor-pointer ${
                isCare ? "hidden" : ""
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>متابعة الطلبات</span>
            </Link>

            <Link
              to="/patient"
              className={`flex items-center justify-center gap-2 bg-[#0284C7] hover:bg-[#0274b0] text-white py-3 px-4 rounded-xl font-bold text-sm transition-all shadow-sm cursor-pointer ${
                !isCare ? "hidden" : ""
              }`}
            >
              <Calendar className="h-4 w-4" />
              <span>متابعة الطلب</span>
            </Link>

            <Link
              to="/"
              className="flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <span>الرئيسية</span>
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
