import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { services } from "@/data/mock";

export const Route = createFileRoute("/services")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      service: (search.service as string) || undefined,
    };
  },
  head: () => ({ meta: [{ title: "الخدمات — تكفل" }] }),
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <PageShell>
      <section className="mx-auto max-w-7xl px-4 py-16 animate-fade-in text-[#0f172a]" dir="rtl">
        {/* العناوين الرئيسية */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h1 className="text-4xl font-extrabold text-[#0f172a] tracking-tight">
            بوابة الخدمات الصحية
          </h1>
          <p className="text-slate-500 font-medium leading-relaxed">
            اختر التخصص المطلوب للانتقال مباشرة لتصفح والبحث عن الأخصائيين والمرافقين المناسبين لك.
          </p>
        </div>

        {/* شبكة التخصصات */}
        <div className="mt-12 grid gap-6 sm:grid-cols-3 max-w-5xl mx-auto">
          {services.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.id}
                to="/search"
                search={{ service: s.id }}
                className="group relative flex flex-col justify-between rounded-3xl border border-slate-100 bg-white p-8 transition-all hover:border-[#0284C7] shadow-sm hover:shadow-lg cursor-pointer transform hover:-translate-y-1 duration-300"
              >
                <div>
                  {/* حاوية الأيقونة بمؤثرات متحركة */}
                  <div
                    className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${s.color} transform transition-transform group-hover:scale-110 shadow-sm`}
                  >
                    <Icon className="h-7 w-7 text-slate-800" />
                  </div>

                  <h3 className="mt-6 text-xl font-extrabold text-slate-900 group-hover:text-[#0284C7] transition-colors font-bold">
                    {s.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#0284C7] font-bold">{s.short}</p>
                  <p className="mt-4 text-xs text-slate-500 leading-relaxed font-semibold">
                    {s.desc}
                  </p>
                </div>

                {/* مؤشر انتقال بصري */}
                <div className="mt-8 flex items-center justify-start text-xs font-bold text-[#0284C7] group-hover:translate-x-[-4px] transition-transform">
                  <span>تصفح المختصين المتاحين</span>
                  <span className="ms-1">←</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </PageShell>
  );
}
