import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { LOCAL_SPECIALISTS, getSpecialistServices } from "./search";
import { Calendar, Clock, Phone, Check, ArrowRight, User } from "lucide-react";
import { useState, useEffect, useMemo } from "react";

export const Route = createFileRoute("/appointments")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      specialistId: search.specialistId ? Number(search.specialistId) : undefined,
      serviceName: search.serviceName ? String(search.serviceName) : undefined,
    };
  },
  head: () => ({ meta: [{ title: "حجز موعد — تكفل" }] }),
  component: AppointmentsPage,
});

const slots = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];
const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() + i);
  return d;
});

function AppointmentsPage() {
  const { specialistId, serviceName } = Route.useSearch();
  const navigate = useNavigate();

  // Find selected specialist or default to the first one in the list
  const currentSpecialist =
    LOCAL_SPECIALISTS.find((s) => s.id === specialistId) || LOCAL_SPECIALISTS[0];

  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [patientNameInput, setPatientNameInput] = useState("أحمد علي");
  const [notesInput, setNotesInput] = useState("");
  const [selectedService, setSelectedService] = useState("");
  const [visitTypeInput, setVisitTypeInput] = useState<"home" | "out">("home");

  useEffect(() => {
    if (currentSpecialist) {
      if (serviceName) {
        setSelectedService(serviceName);
      } else {
        const services = getSpecialistServices(currentSpecialist.id, currentSpecialist.service);
        setSelectedService(services[0]?.name || currentSpecialist.specialty || "تمريض ومرافقة");
      }
    }
  }, [currentSpecialist, serviceName]);

  // Dynamic schedule loading
  const specialistSchedule = (() => {
    try {
      const stored = localStorage.getItem(`takafol_specialist_schedule_${currentSpecialist.id}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  })();

  const bookingDaysList = specialistSchedule?.days || [
    "اليوم - 27 جوان",
    "غداً - 28 جوان",
    "الإثنين - 29 جوان",
    "الثلاثاء - 30 جوان",
    "الأربعاء - 01 جويلية",
    "الخميس - 02 جويلية",
    "الجمعة - 03 جويلية",
  ];

  const bookingTimesList = specialistSchedule?.times || [
    "10:00 صباحاً",
    "10:30 صباحاً",
    "11:00 صباحاً",
    "11:30 صباحاً",
    "02:00 بعد الظهر",
    "02:30 بعد الظهر",
    "03:00 بعد الظهر",
    "03:30 بعد الظهر",
    "04:00 بعد الظهر",
  ];

  interface BookingItem {
    specialistId?: number | string;
    specialistName?: string;
    status?: string;
    selectedDate?: string;
    date?: string;
    selectedTime?: string;
    time?: string;
  }

  const isSlotBooked = (dateStr: string, timeStr: string) => {
    try {
      const allB = localStorage.getItem("allBookings");
      const takaB = localStorage.getItem("takafol_requests");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const listToCheck: any[] = [];
      if (allB) {
        try {
          const parsed = JSON.parse(allB);
          if (Array.isArray(parsed)) listToCheck.push(...parsed);
        } catch (e) {
          console.warn(e);
        }
      }
      if (takaB) {
        try {
          const parsed = JSON.parse(takaB);
          if (Array.isArray(parsed)) listToCheck.push(...parsed);
        } catch (e) {
          console.warn(e);
        }
      }

      if (listToCheck.length > 0) {
        return listToCheck.some((b: BookingItem) => {
          const matchSpecialist =
            String(b.specialistId) === String(currentSpecialist.id) ||
            b.specialistName === currentSpecialist.name;
          if (!matchSpecialist) return false;
          const isActive =
            b.status !== "rejected" &&
            b.status !== "canceled" &&
            b.status !== "إلغاء" &&
            b.status !== "ملغي";
          if (!isActive) return false;

          const bDate = b.selectedDate || b.date;
          const bTime = b.selectedTime || b.time;
          return bDate === dateStr && bTime === timeStr;
        });
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  const selectedDayStr = bookingDaysList[day] || "";

  const availableSlotsToShow = useMemo(() => {
    return bookingTimesList.filter((timeStr) => {
      return !isSlotBooked(selectedDayStr, timeStr);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingTimesList, selectedDayStr, currentSpecialist.id]);

  // Automatically pre-select the first available slot when the day or specialist changes
  useEffect(() => {
    if (availableSlotsToShow.length > 0) {
      if (slot === null || !availableSlotsToShow.includes(slot)) {
        setSlot(availableSlotsToShow[0]);
      }
    } else {
      setSlot(null);
    }
  }, [day, currentSpecialist.id, availableSlotsToShow, slot]);

  const handleBookingConfirm = () => {
    localStorage.setItem("currentSpecialistName", currentSpecialist.name);
    const bookingId = Date.now();
    const dateStr = selectedDayStr;
    const timeStr = slot || availableSlotsToShow[0] || "10:00 صباحاً";

    const isCare =
      currentSpecialist.service === "care" ||
      currentSpecialist.specialty === "تمريض ومرافقة" ||
      currentSpecialist.specialty?.includes("تمريض") ||
      currentSpecialist.specialty?.includes("مرافقة");

    const finalIsHomeVisit = isCare ? visitTypeInput === "home" : false;
    const visitTypeStr = isCare
      ? visitTypeInput === "home"
        ? "زيارة منزلية 🏠"
        : "زيارة خارج المنزل 🏥"
      : "حضور بالعيادة 🏥";

    const finalService =
      selectedService ||
      getSpecialistServices(currentSpecialist.id, currentSpecialist.service)[0]?.name ||
      "جلسة علاج نطق";

    const serviceCategoryMap: Record<string, string> = {
      speech: "speech",
      psych: "psychology",
      care: "nursing",
    };
    const serviceCategory = serviceCategoryMap[currentSpecialist.service] || "speech";

    const newBooking = {
      bookingId: bookingId,
      specialistId: currentSpecialist.id,
      specialistName: currentSpecialist.name,
      patientName: patientNameInput.trim() || "أحمد علي",
      patientId: "patient-101",
      status: "pending",
      date: dateStr,
      time: timeStr,
      selectedDate: dateStr,
      selectedTime: timeStr,
      serviceType: finalService,
      requestedService: finalService,
      specialty: currentSpecialist.specialty || "تمريض ومرافقة",
      isHomeVisit: finalIsHomeVisit,
      visitType: visitTypeStr,
      notes: notesInput.trim() || undefined,
      serviceCategory: serviceCategory,
    };

    try {
      const stored = localStorage.getItem("allBookings");
      const currentList = stored ? JSON.parse(stored) : [];
      currentList.unshift(newBooking);
      localStorage.setItem("allBookings", JSON.stringify(currentList));
    } catch (e) {
      console.error("Could not write booking to localStorage", e);
    }

    const newRequest = {
      id: bookingId,
      bookingId: bookingId,
      patientName: patientNameInput.trim() || "أحمد علي",
      patientId: "patient-101",
      specialistId: currentSpecialist.id,
      specialistName: currentSpecialist.name,
      serviceType: finalService,
      requestedService: finalService,
      specialty: currentSpecialist.specialty || "تمريض ومرافقة",
      status: "pending",
      date: dateStr,
      time: timeStr,
      selectedDate: dateStr,
      selectedTime: timeStr,
      timestamp: bookingId,
      isHomeVisit: finalIsHomeVisit,
      visitType: visitTypeStr,
      notes: notesInput.trim() || undefined,
      serviceCategory: serviceCategory,
    };

    try {
      const existing = localStorage.getItem("takafol_requests");
      const list = existing ? JSON.parse(existing) : [];
      list.unshift(newRequest);
      localStorage.setItem("takafol_requests", JSON.stringify(list));
      localStorage.setItem("last_booking_service", currentSpecialist.service);
    } catch (e) {
      console.error("Could not write request to localStorage", e);
    }

    // Add pending notification to patientNotifications
    try {
      const storedNotifs = localStorage.getItem("patientNotifications");
      const currentNotifs = storedNotifs ? JSON.parse(storedNotifs) : [];
      currentNotifs.unshift({
        id: bookingId,
        bookingId: bookingId,
        type: "pending",
        specialistName: currentSpecialist.name,
        serviceType: finalService,
        date: dateStr,
        time: timeStr,
        message:
          currentSpecialist.service === "care"
            ? `طلب الخدمة بانتظار قبول مقدم الرعاية: ${currentSpecialist.name}`
            : `طلب الخدمة قيد الانتظار لموافقة المختص: ${currentSpecialist.name}`,
        isRead: false,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem("patientNotifications", JSON.stringify(currentNotifs));
    } catch (e) {
      console.error("Failed to save patientNotifications", e);
    }

    navigate({ to: "/booking-confirmation" });
  };

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-12" dir="rtl">
        {/* Back Button */}
        <div className="mb-6 flex justify-start w-full">
          <Link
            to="/search"
            className="inline-flex items-center gap-1.5 rounded-xl bg-gray-105 hover:bg-gray-200 text-gray-600 px-3.5 py-2 text-xs font-bold transition-all border border-gray-200/50 cursor-pointer"
          >
            <ArrowRight className="h-4 w-4" />
            <span>الرجوع للبحث</span>
          </Link>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900">حجز موعد جديدة</h1>
        <p className="mt-1 text-slate-500">
          اختر تفاصيل التاريخ والتوقيت المناسبين لك لإكمال عملية الحجز
        </p>

        {/* معلومات المختص المختار (ثابتة وغير قابلة للتغيير) */}
        <div className="mt-8 bg-slate-50 rounded-3xl border border-slate-100 p-6 flex flex-col sm:flex-row items-center sm:items-start gap-4 shadow-sm animate-fade-in">
          <div className="h-16 w-16 rounded-full bg-[#E0F2FE] flex items-center justify-center text-[#0284C7] shrink-0">
            <User className="h-8 w-8" />
          </div>
          <div className="text-center sm:text-right">
            <span className="inline-flex bg-[#F0F9FF] border border-[#E0F2FE] text-[#0284C7] px-2.5 py-0.5 rounded-full text-xs font-bold mb-2">
              المختص الاجتماعي/الصحي المختار
            </span>
            <h2 className="text-xl font-extrabold text-slate-800 leading-tight">
              {currentSpecialist.name}
            </h2>
            <p className="text-sm text-slate-500 mt-1 font-semibold">
              {currentSpecialist.specialty} • {currentSpecialist.city}
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* خيارات اختيار الموعد */}
          <div className="lg:col-span-2 space-y-6">
            {/* اختيار الخدمة */}
            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800">
                <span>📋</span> اختر الخدمة المطلوبة
              </h3>
              <p className="text-xs text-slate-500 mt-1 font-semibold">
                يرجى اختيار الخدمة الدقيقة التي تود حجزها من تخصص هذا المعالج.
              </p>
              <div className="mt-4">
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm font-bold focus:outline-none focus:ring-1 focus:ring-[#0284C7] focus:border-transparent transition"
                >
                  {getSpecialistServices(currentSpecialist.id, currentSpecialist.service).map(
                    (srv: { name: string; duration: string }) => (
                      <option key={srv.name} value={srv.name}>
                        {srv.name} ({srv.duration})
                      </option>
                    ),
                  )}
                  {/* Fallback option */}
                  {getSpecialistServices(currentSpecialist.id, currentSpecialist.service).length ===
                    0 && (
                    <option value={currentSpecialist.specialty}>
                      {currentSpecialist.specialty}
                    </option>
                  )}
                </select>
              </div>
            </div>

            {/* اختيار التاريخ */}
            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800">
                <Calendar className="h-5 w-5 text-[#0284C7]" /> اختر التاريخ
              </h3>
              <div className="mt-4 grid grid-cols-4 sm:grid-cols-7 gap-2">
                {bookingDaysList.map((d, i) => {
                  let label = d;
                  let sub = "";
                  if (typeof d === "string") {
                    const parts = d.split(" - ");
                    label = parts[0] || d;
                    sub = parts[1] || "";
                  }
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        setDay(i);
                        setSlot(null); // Reset slot on day change
                      }}
                      className={`rounded-2xl p-3 text-center transition cursor-pointer select-none border-0 ${
                        day === i
                          ? "bg-[#0284C7] text-white shadow-md transform scale-[1.02]"
                          : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      <div className="text-[10px] font-bold opacity-80">{label}</div>
                      {sub && <div className="mt-1 text-xs font-semibold">{sub}</div>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* اختيار الساعة */}
            <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-2 text-lg font-bold text-slate-800">
                <Clock className="h-5 w-5 text-[#0284C7]" /> اختر الساعة
              </h3>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
                {availableSlotsToShow.length === 0 ? (
                  <div className="col-span-6 text-center py-4 bg-amber-50 text-amber-850 rounded-2xl text-xs font-bold border border-amber-200">
                    ⚠️ لا توجد ساعات متاحة للحجز في هذا اليوم. الرجاء اختيار يوم آخر.
                  </div>
                ) : (
                  availableSlotsToShow.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSlot(s)}
                      className={`rounded-2xl py-3 text-sm font-bold transition cursor-pointer select-none border border-transparent ${
                        slot === s
                          ? "bg-[#0284C7] text-white shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 text-slate-700"
                      }`}
                    >
                      {s}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* ملخص عملية الحجز */}
          <aside className="space-y-4">
            <div className="rounded-3xl bg-slate-50 border border-slate-100 p-6 shadow-sm">
              <h4 className="font-extrabold text-slate-800 text-lg">ملخص حجز الجلسة</h4>
              <div className="mt-4 space-y-3.5 text-sm text-slate-600 border-t border-b border-slate-100 py-4">
                <div className="flex justify-between">
                  <span className="font-medium">المختص:</span>
                  <span className="font-extrabold text-slate-800">{currentSpecialist.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">التاريخ:</span>
                  <span className="font-bold text-slate-800">{selectedDayStr}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">الساعة:</span>
                  <span className="font-bold text-slate-800">
                    {slot ?? "لم يتم تحديد توقيت بعد"}
                  </span>
                </div>
              </div>

              {/* Visit Type selection for care/nursing */}
              {(currentSpecialist.service === "care" ||
                currentSpecialist.specialty === "تمريض ومرافقة" ||
                currentSpecialist.specialty?.includes("تمريض") ||
                currentSpecialist.specialty?.includes("مرافقة")) && (
                <div className="mt-4 space-y-1.5 text-right">
                  <label className="block text-xs font-bold text-slate-700">
                    {"نوع الزيارة المطلوب:"}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setVisitTypeInput("home")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        visitTypeInput === "home"
                          ? "bg-[#0284C7] text-white border-[#0284C7]"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span>🏠</span>
                      <span>زيارة منزلية</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitTypeInput("out")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        visitTypeInput === "out"
                          ? "bg-[#0284C7] text-white border-[#0284C7]"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <span>🏥</span>
                      <span>زيارة خارج المنزل</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Patient Name input field */}
              <div className="mt-4 space-y-1.5 text-right">
                <label className="block text-xs font-bold text-slate-700">اسـم المريـض:</label>
                <input
                  type="text"
                  value={patientNameInput}
                  onChange={(e) => setPatientNameInput(e.target.value)}
                  placeholder="أدخل اسم المريض بالكامل"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#0284C7]"
                />
              </div>

              {/* Notes input field */}
              <div className="mt-4 space-y-1.5 text-right">
                <label className="block text-xs font-bold text-slate-700">
                  الملاحظات (إن وجدت):
                </label>
                <textarea
                  rows={2}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="اكتب أي ملاحظات أو تعليمات إضافية هنا..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#0284C7] transition"
                />
              </div>

              <button
                disabled={!slot}
                onClick={handleBookingConfirm}
                className="mt-6 h-12 w-full rounded-2xl bg-[#0284C7] hover:bg-[#0274b0] text-base font-bold text-white transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md cursor-pointer"
              >
                تأكيد الحجز
              </button>

              {confirmed && (
                <div className="mt-4 flex items-center gap-2 rounded-2xl bg-[#DCFCE7] border border-[#BBF7D0] p-3 text-sm font-bold text-[#166534] animate-fade-in">
                  <Check className="h-4 w-4 text-[#165524] shrink-0" />
                  <span>تم تأكيد موعدك بنجاح!</span>
                </div>
              )}
            </div>

            <a
              href="tel:#"
              className="flex items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white p-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm"
            >
              <Phone className="h-4 w-4 text-[#0284C7]" />
              <span>هل تحتاج مساعدة؟ اتصل بنا</span>
            </a>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
