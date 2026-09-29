import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { Scale, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/terms")({
  head: () => ({ meta: [{ title: "الشروط والأحكام — تكفل" }] }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <PageShell>
      <div className="min-h-[85vh] bg-slate-50/50 py-16 px-4 sm:px-6 lg:px-8" dir="rtl">
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/40 p-8 md:p-12 space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Scale className="h-9 w-9" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
              الشروط والأحكام
            </h1>
          </div>

          <hr className="border-slate-100" />

          {/* Content */}
          <div className="space-y-8 text-right">
            {/* Section 1 */}
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>📋</span> استخدام المنصة:
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm font-medium">
                "باستخدامك لمنصة تكفل، فإنك توافق على الالتزام بهذه الشروط. المنصة وسيط يربط بين
                طالبي الخدمة ومقدميها، ونسعى لضمان تجربة آمنة وموثوقة للجميع."
              </p>
            </div>

            {/* Section 2 */}
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>⚠️</span> معايير الجودة:
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm font-medium">
                "يحق لإدارة المنصة إنهاء خدمة أي مقدم رعاية يثبت إخلاله بمعايير الجودة والأمانة
                المهنية. نحن نعتمد على نظام التقييم والشكاوى لضمان أعلى مستويات الخدمة."
              </p>
            </div>

            {/* Section 3 */}
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>💰</span> الدفع والإلغاء:
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm font-medium">
                "سياسة الدفع والإلغاء موضحة عند كل حجز. يحق للمستخدم استرداد المبلغ وفقاً لسياسة
                الإلغاء المعلنة."
              </p>
            </div>

            {/* Section 4 */}
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>⚖️</span> المسؤولية:
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm font-medium">
                "المنصة غير مسؤولة عن أي نزاع بين المستخدمين، ولكنها تلتزم بالوساطة وحل المشكلات بما
                يضمن حقوق الطرفين."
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
