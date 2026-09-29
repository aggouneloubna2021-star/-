import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { Mail, Phone, MapPin, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "اتصل بنا — تكفل" }] }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <PageShell>
      <div className="min-h-[85vh] bg-slate-50/50 py-16 px-4 sm:px-6 lg:px-8" dir="rtl">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/40 p-8 md:p-12 space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-[#0284C7]">
              <Mail className="h-9 w-9" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
              اتصل بنا
            </h1>
            <p className="text-slate-500 font-medium text-sm">
              نحن هنا لمساعدتكم والإجابة على أي استفسار لديكم.
            </p>
          </div>

          <hr className="border-slate-100" />

          {/* Content */}
          <div className="grid gap-6 sm:grid-cols-2 text-right">
            <div className="flex gap-4 items-start p-4 rounded-2xl bg-slate-50 border border-slate-100/80">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm text-[#0284C7]">
                <Mail className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <span className="block text-xs text-slate-400 font-bold">البريد الإلكتروني</span>
                <a
                  href="mailto:aggouneloubna2021@gmail.com"
                  className="text-sm font-bold text-slate-800 hover:text-[#0284C7] transition-all"
                >
                  aggouneloubna2021@gmail.com
                </a>
              </div>
            </div>

            <div className="flex gap-4 items-start p-4 rounded-2xl bg-slate-50 border border-slate-100/80">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm text-emerald-600">
                <Phone className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <span className="block text-xs text-slate-400 font-bold">الهاتف</span>
                <a
                  href="tel:0675049147"
                  className="text-sm font-bold text-slate-800 hover:text-[#0284C7] transition-all block"
                  dir="ltr"
                >
                  0675049147
                </a>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Action Button */}
          <div className="flex justify-center">
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-all shadow-md shadow-slate-950/10 cursor-pointer border border-transparent"
            >
              العودة للرئيسية
              <ArrowRight className="h-4 w-4 rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
