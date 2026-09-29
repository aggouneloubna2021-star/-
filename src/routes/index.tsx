import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { HeartPulse, ShieldCheck, Zap, Globe } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "تكفل — مرحباً بك" },
      {
        name: "description",
        content:
          "نحو رعاية أسهل وأقرب — منصة تكفل تجمع الأرطوفونيا، الدعم النفسي والتمريض المنزلي.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <PageShell>
      <section className="bg-white relative overflow-hidden">
        {/* Subtle top background blue decoration */}
        <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-[#E0F2FE]/50 via-[#F0F9FF]/20 to-transparent pointer-events-none" />

        <div
          className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28 relative z-10"
          dir="rtl"
        >
          <div className="text-center lg:text-right space-y-6">
            <h1 className="text-4xl font-black leading-tight text-slate-800 md:text-5xl lg:text-6xl leading-[1.15]">
              منصة <span className="text-[#0284C7]">تكفل</span> للرعاية المتكاملة
            </h1>
            <p className="text-xl font-black text-slate-600 md:text-2xl">نحو رعاية أسهل وأقرب</p>
            <p className="mx-auto lg:mx-0 max-w-xl text-sm md:text-base text-slate-500 font-medium leading-relaxed">
              نصل بين المختصين المؤهلين وبين من يحتاج الرعاية، أينما كانوا. اختر من خدماتنا:
              الأرطوفونيا، الدعم النفسي، أو التمريض والمرافقة.
            </p>
            <div className="pt-2 flex flex-wrap gap-4 justify-center lg:justify-start">
              <Link
                to="/register"
                id="hero-register-btn"
                className="inline-flex items-center justify-center rounded-2xl px-8 py-4 text-base font-black text-white shadow-lg shadow-[#0284C7]/15 transition-all duration-300 hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                style={{ backgroundColor: "#0284C7" }}
              >
                إنشاء حساب
              </Link>
              <Link
                to="/login"
                id="hero-login-btn"
                className="inline-flex items-center justify-center rounded-2xl border-2 border-[#0284C7] bg-white px-8 py-4 text-base font-black text-[#0284C7] transition-all duration-300 hover:bg-[#0284C7]/5 hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
              >
                تسجيل الدخول
              </Link>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end order-first lg:order-last">
            <div className="flex h-64 md:h-80 lg:h-96 w-full max-w-xs md:max-w-sm lg:max-w-md items-center justify-center rounded-3xl bg-white shadow-xl border border-slate-100 p-6 animate-in fade-in duration-700 zoom-in-95">
              <img
                src="/logo.png"
                alt="شعار تكفل"
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-10 text-center text-3xl font-black text-foreground">لماذا تكفل؟</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex flex-col items-center rounded-xl bg-white p-6 shadow-md">
              <ShieldCheck className="h-10 w-10" style={{ color: "#0284C7" }} />
              <span className="mt-4 text-lg font-bold text-foreground">مختصون موثوقون</span>
              <p className="mt-2 text-center flex flex-col items-center">
                <span className="text-[#0284C7] font-bold text-2xl">+30 مختص</span>
                <span className="text-xs text-muted-foreground mt-1">في ولاية سطيف</span>
              </p>
            </div>
            <div className="flex flex-col items-center rounded-xl bg-white p-6 shadow-md">
              <Zap className="h-10 w-10" style={{ color: "#0284C7" }} />
              <span className="mt-4 text-lg font-bold text-foreground">حجز فوري</span>
              <p className="mt-2 text-center flex flex-col items-center">
                <span className="text-[#0284C7] font-bold text-2xl">+250 حجز</span>
                <span className="text-xs text-muted-foreground mt-1">منذ انطلاقتنا</span>
              </p>
            </div>
            <div className="flex flex-col items-center rounded-xl bg-white p-6 shadow-md">
              <HeartPulse className="h-10 w-10" style={{ color: "#0284C7" }} />
              <span className="mt-4 text-lg font-bold text-foreground">متابعة مستمرة</span>
              <p className="mt-2 text-center flex flex-col items-center">
                <span className="text-[#0284C7] font-bold text-2xl">+80 حالة</span>
                <span className="text-xs text-muted-foreground mt-1">تحت المتابعة حالياً</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1E3A5F] text-white py-12 border-t border-slate-800" dir="rtl">
        <div className="mx-auto max-w-7xl px-4 flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="text-center sm:text-right flex items-center gap-3">
            <img src="/logo.png" alt="شعار تكفل" className="h-10 w-auto bg-white rounded-lg p-1" />
            <div>
              <span className="text-lg font-black tracking-tight text-white">
                منصة <span className="text-sky-400">تكفل</span>
              </span>
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-2 mb-1.5 text-xs">
                <Globe className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <div className="flex items-center gap-1.5 text-slate-400">
                  <span className="font-bold text-[#0284C7]">العربية</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-slate-400">Français</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-slate-400">English</span>
                </div>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                جميع الحقوق محفوظة © {new Date().getFullYear()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-6 md:gap-8 text-sm font-bold text-slate-200">
            <Link
              to="/payment"
              className="hover:text-white hover:underline transition-all duration-200"
            >
              طرق الدفع
            </Link>
            <Link
              to="/privacy"
              className="hover:text-white hover:underline transition-all duration-200"
            >
              سياسة الخصوصية
            </Link>
            <Link
              to="/terms"
              className="hover:text-white hover:underline transition-all duration-200"
            >
              الشروط والأحكام
            </Link>
            <Link
              to="/contact"
              className="hover:text-white hover:underline transition-all duration-200"
            >
              اتصل بنا
            </Link>
          </div>
        </div>
      </footer>
    </PageShell>
  );
}
