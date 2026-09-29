import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  User,
  Calendar,
  Clock,
  ClipboardList,
  Video,
  CheckCircle,
  Check,
  X,
  Award,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/patient-profile")({
  head: () => ({ meta: [{ title: "ملف المريض أحمد علي — تكفل" }] }),
  component: PatientProfilePage,
});

const CLINICAL_EXERCISES = [
  {
    id: 1,
    title: "تمرين نطق مخارج الحروف (السين والصاد)",
    desc: "تركيز العلاج على توجيه تيار الهواء وصوت الصفير اللثوي البسيط.",
    duration: "10 دقائق يومياً",
  },
  {
    id: 2,
    title: "تمرين التنفس وتنسيق الشهيق والزفير",
    desc: "تقوية عضلات الحجاب الحاجز والتحكم بالنفس لتفادي انقطاع الصوت.",
    duration: "5 دقائق صباحاً ومساءً",
  },
  {
    id: 3,
    title: "تمرين توسيع الحصيلة اللغوية عبر بطاقات الصور",
    desc: "ربط الصور بالأسماء والصفات اللغوية البسيطة لبناء جمل كاملة.",
    duration: "15 دقيقة يومياً",
  },
  {
    id: 4,
    title: "تمرين تقليل معدل السرعة والتحدث الموزون",
    desc: "إطالة المقاطع الصوتية في بداية الكلمات وإيقاع الكلام المتزن.",
    duration: "10 دقائق يومياً",
  },
];

function PatientProfilePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExercises, setSelectedExercises] = useState<number[]>([]);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Toggle selection
  const handleToggleExercise = (id: number) => {
    if (selectedExercises.includes(id)) {
      setSelectedExercises(selectedExercises.filter((x) => x !== id));
    } else {
      setSelectedExercises([...selectedExercises, id]);
    }
  };

  // Submit exercises assignment
  const handleAssignExercises = () => {
    setIsModalOpen(false);
    setShowSuccessToast(true);
    setTimeout(() => {
      setShowSuccessToast(false);
    }, 4000);
  };

  // Mock sessions chart parameters
  const chartData = [
    { label: "جلسة 1", score: 2, height: "40%" },
    { label: "جلسة 2", score: 2.5, height: "50%" },
    { label: "جلسة 3", score: 3, height: "60%" },
    { label: "جلسة 4", score: 3.5, height: "70%" },
    { label: "جلسة 5", score: 4, height: "80%" },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 md:py-12 px-4 md:px-6" dir="rtl">
      {/* Toast Alert */}
      {showSuccessToast && (
        <div className="fixed top-5 left-5 right-5 sm:left-auto sm:right-5 z-50 flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-4.5 shadow-lg max-w-sm animate-fade-in animate-slide-up">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <Check className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-emerald-950">تم تعيين التمارين!</h4>
            <p className="text-xs text-emerald-800 font-medium mt-0.5">
              تم إرسال {selectedExercises.length} تمرين بنجاح لحساب المريض.
            </p>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-5xl">
        {/* 1. Header with Back button and Patient's Name */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            {/* Soft avatar circle with label */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-[#0284C7] border border-sky-100">
              <User className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-3xl font-black text-slate-900 leading-none">أحمد علي</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-black text-emerald-600 border border-emerald-100 uppercase tracking-widest leading-none">
                  حالة نشطة
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-1.5 font-semibold">
                تاريخ التسجيل: ١٤ مايو ٢٠٢٦
              </p>
            </div>
          </div>

          <div>
            <Link
              to="/dashboard"
              search={{ menu: "patients" }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475569] px-4 py-2.5 text-xs font-bold transition-all border border-slate-200 cursor-pointer shadow-sm"
            >
              <ArrowRight className="h-4 w-4" />
              <span>رجوع إلى المرضى</span>
            </Link>
          </div>
        </div>

        {/* 2. Main Bento Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Right Column: Patient Details Card & Quick Action Buttons */}
          <div className="lg:col-span-1 space-y-6">
            {/* Information Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5">
              <h2 className="text-lg font-black text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-[#0284C7]"></span>
                المعلومات الشخصية
              </h2>

              <div className="grid grid-cols-1 gap-4.5">
                {/* Age */}
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F8FAFC]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#0284C7]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400">العمر الحالي للمريض</p>
                    <p className="text-sm font-black text-slate-800">7 سنوات</p>
                  </div>
                </div>

                {/* Diagnosis */}
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F8FAFC]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#3B82F6]">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400">التشخيص الإكلينيكي</p>
                    <p className="text-sm font-black text-[#0284C7]">تأخر لغوي</p>
                  </div>
                </div>

                {/* Last Session */}
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F8FAFC]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400">تاريخ آخر جلسة</p>
                    <p className="text-sm font-black text-slate-800">اليوم</p>
                  </div>
                </div>

                {/* Completed Sessions */}
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F8FAFC]">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-400">الجلسات المكتملة</p>
                    <p className="text-sm font-black text-slate-800">12 جلسة علاجية</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action Actions */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3.5">
              <h3 className="text-base font-black text-slate-900 mb-2">إجراءات سريعة</h3>

              {/* Assign Exercise Button */}
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-slate-50 hover:bg-[#F1F5F9] text-slate-800 px-4 py-3.5 text-xs font-black transition-all border border-slate-200 cursor-pointer"
              >
                <ClipboardList className="h-4.5 w-4.5 text-[#0284C7]" />
                <span>تعيين تمرين جديد</span>
              </button>

              {/* Start Video Call Button */}
              <Link
                to="/video-call"
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#0284C7] hover:bg-[#0274b0] text-white px-4 py-3.5 text-xs font-black transition-all cursor-pointer shadow-sm hover:shadow"
              >
                <Video className="h-4.5 w-4.5" />
                <span>بدء مكالمة فيديو</span>
              </Link>
            </div>
          </div>

          {/* Left Column: Progress Chart Visualizer */}
          <div className="lg:col-span-2 space-y-6">
            {/* Progress/Development Block */}
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col justify-between h-full min-h-[460px]">
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-[#3B82F6]" />
                    <h2 className="text-xl font-black text-slate-900">تطور المريض</h2>
                  </div>
                  <span className="text-xs bg-sky-50 text-[#0284C7] font-black px-3 py-1.5 rounded-xl border border-sky-100/50">
                    مستوى تقديري تصاعدي
                  </span>
                </div>
                <p className="text-slate-500 text-xs font-semibold leading-relaxed mb-8">
                  يمثل المحور السيني عدد الجلسات المتتالية، والمحور الصادي يوضح تقييم الأداء النطقي
                  والاستيعابي للطفل من درجة ١ إلى ٥ بناءً على مقاييس تشخيص الحالة الإكلينيكية.
                </p>
              </div>

              {/* Simulated Custom Bar Chart using pure tailwind divs for highest responsiveness */}
              <div className="relative flex-1 flex items-end justify-between h-64 border-b border-slate-200 px-6 pb-2 mt-4">
                {/* Horizontal Grid lines inside chart */}
                <div className="absolute inset-x-0 bottom-[20%] border-t border-slate-100 border-dashed pointer-events-none"></div>
                <div className="absolute inset-x-0 bottom-[40%] border-t border-slate-100 border-dashed pointer-events-none"></div>
                <div className="absolute inset-x-0 bottom-[60%] border-t border-slate-100 border-dashed pointer-events-none"></div>
                <div className="absolute inset-x-0 bottom-[80%] border-t border-slate-100 border-dashed pointer-events-none"></div>

                {/* Y-Axis scale label markers */}
                <div className="absolute top-0 right-0 h-full flex flex-col justify-between text-[10px] font-black text-slate-300 pointer-events-none transform translate-y-[-6px] translate-x-[15px] text-right">
                  <span className="flex-1">٥</span>
                  <span className="flex-1">٤</span>
                  <span className="flex-1">٣</span>
                  <span className="flex-1">٢</span>
                  <span className="flex-1">١</span>
                </div>

                {/* Simulated Columns */}
                {chartData.map((data, idx) => (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center group relative z-10"
                    style={{ height: "100%" }}
                  >
                    <div className="flex-1 w-full flex items-end justify-center">
                      <div
                        className="w-10 sm:w-14 rounded-t-xl bg-gradient-to-t from-sky-400 to-[#0284C7] hover:from-sky-500 hover:to-[#0274b0] transition-all duration-300 relative flex flex-col items-center justify-end group shadow-sm"
                        style={{ height: data.height }}
                      >
                        {/* Interactive floating rating score box */}
                        <span className="absolute -top-8 bg-slate-900 text-white text-[10px] font-black px-2 py-1 rounded-lg opacity-90 group-hover:scale-105 transition-all shadow-sm">
                          {data.score}
                        </span>

                        {/* Visual texture on bars */}
                        <div className="absolute inset-x-0 top-0 h-1.5 bg-white/20 rounded-t-xl"></div>
                      </div>
                    </div>
                    {/* X-Axis labels */}
                    <span className="text-xs font-black text-slate-600 mt-3 absolute -bottom-7">
                      {data.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Extra spacing to offset negative margin of X-Axis labels */}
              <div className="h-6"></div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Assign Exercise Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity"
          ></div>

          {/* Modal Container */}
          <div
            className="bg-white rounded-3xl w-full max-w-xl p-6 md:p-8 shadow-xl border border-slate-100 relative z-10 animate-fade-in animate-scale-up"
            dir="rtl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5.5 w-5.5 text-[#0284C7]" />
                <h3 className="text-lg font-black text-slate-900">
                  تعيين تمارين اليوم لحساب أحمد علي
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 px-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 font-bold mb-4.5 leading-relaxed">
              قم باختيار واحد أو أكثر من التمارين اللغوية المحددة إكلينيكياً أدناه وسيتم إرسالها
              فوراً إلى هاتف والدي المريض لممارستها منزلياً:
            </p>

            {/* List of selectables */}
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {CLINICAL_EXERCISES.map((exercise) => {
                const isSelected = selectedExercises.includes(exercise.id);
                return (
                  <div
                    key={exercise.id}
                    onClick={() => handleToggleExercise(exercise.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                      isSelected
                        ? "bg-[#F0F9FF] border-[#3B82F6]/50 shadow-sm"
                        : "bg-white border-slate-150 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="pt-0.5">
                      <div
                        className={`flex h-5.5 w-5.5 rounded-lg border items-center justify-center transition-all ${
                          isSelected
                            ? "bg-[#0284C7] border-[#0284C7] text-white"
                            : "border-slate-300 text-transparent"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5 font-bold" />
                      </div>
                    </div>

                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2.5">
                        <h4 className="font-extrabold text-sm text-slate-900">{exercise.title}</h4>
                        <span className="text-[10px] font-black text-[#0284C7] bg-sky-50 px-2 py-1 rounded-lg">
                          {exercise.duration}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        {exercise.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl px-4 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-150 transition-colors cursor-pointer"
              >
                إلغاء لغوي
              </button>
              <button
                disabled={selectedExercises.length === 0}
                onClick={handleAssignExercises}
                className="rounded-xl bg-[#0284C7] hover:bg-[#0274b0] text-xs font-black text-white px-5 py-2.5 border border-transparent transition-all shadow-sm hover:shadow disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                حفظ وتعيين ({selectedExercises.length}) تمارين
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
