import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { useState } from "react";
import { Stethoscope, ArrowRight, User } from "lucide-react";

export const Route = createFileRoute("/select-service")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      id: Number(search.id) || undefined,
      specialist: (search.specialist as string) || undefined,
      specialistId: Number(search.specialistId) || undefined,
      specialistName: (search.specialistName as string) || undefined,
    };
  },
  head: () => ({ meta: [{ title: "اختيار الخدمة — تكفل" }] }),
  component: SelectServicePage,
});

function SelectServicePage() {
  const { id, specialist, specialistId, specialistName } = Route.useSearch();
  const activeSpecialistName = specialistName || specialist;
  const activeSpecialistId = specialistId || id;
  const navigate = useNavigate();

  const [selectedService, setSelectedService] = useState("");
  const [customService, setCustomService] = useState("");
  const [error, setError] = useState("");

  const handleContinue = () => {
    if (!selectedService) {
      setError("يرجى اختيار الخدمة المطلوبة للمتابعة");
      return;
    }

    const finalService = selectedService === "أخرى" ? customService.trim() : selectedService;

    if (selectedService === "أخرى" && !finalService) {
      setError("يرجى كتابة وصف الخدمة المطلوبة");
      return;
    }

    setError("");
    navigate({
      to: "/specialist-profile",
      search: {
        id: activeSpecialistId,
        specialistId: activeSpecialistId,
        service: finalService,
      },
    });
  };

  return (
    <PageShell>
      <div
        className="min-h-[80vh] flex items-center justify-center bg-slate-50/30 py-12 px-4 sm:px-6 lg:px-8 font-sans"
        dir="rtl"
      >
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/40 p-8 space-y-6 text-center">
          {/* Header Icon */}
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0284C7]/10 text-[#0284C7] mb-2">
            <Stethoscope className="h-7 w-7" />
          </div>

          {/* Titles */}
          <div className="space-y-2">
            <h1 className="text-2xl font-black text-slate-900 leading-tight">
              اختر الخدمة التي تحتاجها
            </h1>
            {activeSpecialistName && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 rounded-full text-xs font-bold text-slate-600">
                <User className="h-3.5 w-3.5" />
                <span>مع المختص: {activeSpecialistName}</span>
              </div>
            )}
          </div>

          {/* Form */}
          <div className="space-y-4 text-right">
            <div>
              <label
                htmlFor="service-select"
                className="block text-xs font-bold text-slate-500 mb-1.5 pr-1"
              >
                الخدمة المطلوبة:
              </label>
              <select
                id="service-select"
                value={selectedService}
                onChange={(e) => {
                  setSelectedService(e.target.value);
                  setError("");
                }}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-bold focus:ring-2 focus:ring-[#0284C7] focus:border-transparent focus:outline-none cursor-pointer text-slate-700"
              >
                <option value="" disabled>
                  اختر الخدمة المطلوبة
                </option>
                <option value="حقن وإبر">حقن وإبر</option>
                <option value="غيار على الجروح">غيار على الجروح</option>
                <option value="مرافقة للمستشفى">مرافقة للمستشفى</option>
                <option value="جليس مسن">جليس مسن</option>
                <option value="جليس مريض">جليس مريض</option>
                <option value="مرافقة طفل">مرافقة طفل</option>
                <option value="أخرى">أخرى (أدخل بنفسك)</option>
              </select>
            </div>

            {selectedService === "أخرى" && (
              <div className="space-y-1.5 animate-fade-in">
                <label
                  htmlFor="custom-service-input"
                  className="block text-xs font-bold text-slate-500 mb-1 pr-1"
                >
                  اكتب وصف الخدمة:
                </label>
                <input
                  id="custom-service-input"
                  type="text"
                  placeholder="مثال: غيار على قرحة فراش، سحب عينة دم..."
                  value={customService}
                  onChange={(e) => {
                    setCustomService(e.target.value);
                    setError("");
                  }}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-[#0284C7] focus:border-transparent focus:outline-none text-slate-700 text-right"
                  dir="rtl"
                />
              </div>
            )}

            {error && (
              <p className="text-xs font-bold text-red-600 pt-1 text-center bg-red-50 py-2 rounded-xl border border-red-100">
                ⚠️ {error}
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-2 space-y-3">
            <button
              onClick={handleContinue}
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] hover:bg-[#0274b0] text-white text-sm font-bold transition-all shadow-md shadow-[#0284C7]/10 cursor-pointer"
            >
              <span>متابعة إلى ملف الممرض</span>
              <ArrowRight className="h-4 w-4 rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
