import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { ShieldCheck, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [{ title: "سياسة الخصوصية والأمان — تكفل" }] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <PageShell>
      <div className="min-h-[85vh] bg-slate-50/50 py-16 px-4 sm:px-6 lg:px-8" dir="rtl">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/40 p-8 md:p-12 space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0284C7]/10 text-[#0284C7]">
              <ShieldCheck className="h-9 w-9" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
              سياسة الخصوصية والأمان
            </h1>
          </div>

          <hr className="border-slate-100" />

          {/* Core Content */}
          <div className="space-y-8 text-right">
            {/* Section 1 */}
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>🔒</span> حماية الحسابات:
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm font-medium">
                "نظام تكفل مبني على مبدأ الفصل التام بين الصلاحيات. المريض يرى ملفه وخدماته فقط،
                والمختص يرى الحالات المرتبطة به فقط."
              </p>
            </div>

            {/* Section 2 */}
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>🛡️</span> حماية البيانات:
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm font-medium">
                "جميع البيانات الحساسة في منصة تكفل مشفرة بالكامل. نطبق معايير صارمة لحماية معلوماتك
                من الاختراق."
              </p>
            </div>

            {/* Section 3 */}
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>👁️</span> الشفافية:
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm font-medium">
                "لك الحق الكامل في معرفة البيانات التي نخزنها، وطلب تعديلها أو حذفها. لا نشارك
                معلوماتك مع أي جهة خارجية دون إذن منك."
              </p>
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
