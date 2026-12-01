import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { LOCAL_SPECIALISTS, getSpecialistServices } from "./search";
import { Calendar, Clock, Phone, ArrowRight, User } from "lucide-react";
import { useState, useEffect, useMemo, useRef, memo, useCallback } from "react";
import {
  BeneficiaryType,
  ChildProfile,
  getChildProfilesForGuardian,
  getLoggedInBeneficiaryAccount,
  upsertChildProfile,
  validateMinorChildAge,
} from "@/lib/user-session";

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

const DEFAULT_BOOKING_DAYS = [
  "اليوم - 27 جوان",
  "غداً - 28 جوان",
  "الإثنين - 29 جوان",
  "الثلاثاء - 30 جوان",
  "الأربعاء - 01 جويلية",
  "الخميس - 02 جويلية",
  "الجمعة - 03 جويلية",
];

const DEFAULT_BOOKING_TIMES = [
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

function getAppointmentsBookedSet(specialistId: number, specialistName: string): Set<string> {
  const booked = new Set<string>();
  if (typeof window === "undefined") return booked;

  const collect = (raw: string | null) => {
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      for (const b of parsed as BookingItem[]) {
        const matchSpecialist =
          String(b.specialistId) === String(specialistId) || b.specialistName === specialistName;
        if (!matchSpecialist) continue;
        const isActive =
          b.status !== "rejected" &&
          b.status !== "canceled" &&
          b.status !== "إلغاء" &&
          b.status !== "ملغي";
        if (!isActive) continue;
        const bDate = b.selectedDate || b.date;
        const bTime = b.selectedTime || b.time;
        if (bDate && bTime) {
          booked.add(`${bDate}__${bTime}`);
        }
      }
    } catch {
      // ignore malformed JSON
    }
  };

  collect(localStorage.getItem("allBookings"));
  collect(localStorage.getItem("takafol_requests"));
  return booked;
}

const IsolatedBookingTextInput = memo(function IsolatedBookingTextInput({
  valueRef,
  placeholder,
  onClearError,
  initialValue = "",
}: {
  valueRef: React.MutableRefObject<string>;
  placeholder: string;
  onClearError: () => void;
  initialValue?: string;
}) {
  const [val, setVal] = useState(initialValue);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    valueRef.current = next;
    setVal(next);
    if (next.trim()) onClearError();
  };

  return (
    <input
      type="text"
      value={val}
      onChange={handleChange}
      placeholder={placeholder}
      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#0284C7] transition-colors"
    />
  );
});

const IsolatedBookingTextarea = memo(function IsolatedBookingTextarea({
  valueRef,
  placeholder,
}: {
  valueRef: React.MutableRefObject<string>;
  placeholder: string;
}) {
  const [val, setVal] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value;
    valueRef.current = next;
    setVal(next);
  };

  return (
    <textarea
      rows={2}
      value={val}
      onChange={handleChange}
      placeholder={placeholder}
      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#0284C7] transition-colors"
    />
  );
});

interface BookingSummaryAsideProps {
  currentSpecialist: (typeof LOCAL_SPECIALISTS)[number];
  selectedDayStr: string;
  slot: string | null;
  availableSlotsToShow: string[];
  selectedService: string;
  specialistServices: Array<{ name: string; duration: string }>;
  onNavigateConfirmation: () => void;
}

const BookingSummaryAside = memo(function BookingSummaryAside({
  currentSpecialist,
  selectedDayStr,
  slot,
  availableSlotsToShow,
  selectedService,
  specialistServices,
  onNavigateConfirmation,
}: BookingSummaryAsideProps) {
  const [visitTypeInput, setVisitTypeInput] = useState<"home" | "out">("home");
  const [beneficiaryType, setBeneficiaryType] = useState<BeneficiaryType>("adult");
  const [selectedChildSeed, setSelectedChildSeed] = useState<{
    key: number;
    name: string;
    age: string;
  }>({ key: 0, name: "", age: "" });
  const [formError, setFormError] = useState("");

  const beneficiaryAccount = useMemo(() => getLoggedInBeneficiaryAccount(), []);
  const savedChildProfiles = useMemo(
    () => getChildProfilesForGuardian(beneficiaryAccount?.email),
    [beneficiaryAccount?.email],
  );

  const adultNameRef = useRef("");
  const childNameRef = useRef("");
  const childAgeRef = useRef("");
  const notesRef = useRef("");

  const isCare =
    currentSpecialist.service === "care" ||
    currentSpecialist.specialty === "تمريض ومرافقة" ||
    currentSpecialist.specialty?.includes("تمريض") ||
    currentSpecialist.specialty?.includes("مرافقة");

  const clearError = useCallback(() => {
    setFormError((prev) => (prev ? "" : prev));
  }, []);

  const handleSelectSavedChild = (child: ChildProfile) => {
    childNameRef.current = child.name;
    childAgeRef.current = child.age;
    setSelectedChildSeed((prev) => ({
      key: prev.key + 1,
      name: child.name,
      age: child.age,
    }));
    setFormError("");
  };

  const handleBookingConfirm = () => {
    let finalPatientName = "";
    let childName: string | undefined;
    let childAge: string | undefined;
    let childProfileId: string | undefined;

    if (beneficiaryType === "adult") {
      const accountAdultName = beneficiaryAccount?.fullName?.trim() || "";
      finalPatientName = accountAdultName || adultNameRef.current.trim();
      if (!finalPatientName) {
        setFormError("يرجى إدخال اسم المستفيد البالغ بالكامل.");
        return;
      }
    } else {
      const trimmedChildName = childNameRef.current.trim();
      const trimmedChildAge = childAgeRef.current.trim();
      if (!trimmedChildName) {
        setFormError("يرجى إدخال اسم الطفل بالكامل.");
        return;
      }
      const ageError = validateMinorChildAge(trimmedChildAge);
      if (ageError) {
        setFormError(ageError);
        return;
      }
      const savedChild = upsertChildProfile({
        name: trimmedChildName,
        age: trimmedChildAge,
        guardianEmail: beneficiaryAccount?.email,
        guardianName: beneficiaryAccount?.fullName,
      });
      finalPatientName = trimmedChildName;
      childName = trimmedChildName;
      childAge = trimmedChildAge;
      childProfileId = savedChild.id;
    }
    setFormError("");

    localStorage.setItem("currentSpecialistName", currentSpecialist.name);
    const bookingId = Date.now();
    const dateStr = selectedDayStr;
    const timeStr = slot || availableSlotsToShow[0] || "10:00 صباحاً";

    const finalIsHomeVisit = isCare ? visitTypeInput === "home" : false;
    const visitTypeStr = isCare
      ? visitTypeInput === "home"
        ? "زيارة منزلية 🏠"
        : "زيارة خارج المنزل 🏥"
      : "حضور بالعيادة 🏥";

    const finalService = selectedService || specialistServices[0]?.name || "جلسة علاج نطق";

    const serviceCategoryMap: Record<string, string> = {
      speech: "speech",
      psych: "psychology",
      care: "nursing",
    };
    const serviceCategory = serviceCategoryMap[currentSpecialist.service] || "speech";
    const trimmedNotes = notesRef.current.trim() || undefined;
    const accountEmail = beneficiaryAccount?.email || undefined;
    const guardianName =
      beneficiaryType === "child" ? beneficiaryAccount?.fullName || undefined : undefined;
    const guardianEmail =
      beneficiaryType === "child" ? beneficiaryAccount?.email || undefined : undefined;

    const newBooking = {
      bookingId: bookingId,
      specialistId: currentSpecialist.id,
      specialistName: currentSpecialist.name,
      patientName: finalPatientName,
      patientId: "patient-101",
      beneficiaryType: beneficiaryType,
      patientAge: childAge,
      childName: childName,
      childAge: childAge,
      childProfileId: childProfileId,
      accountEmail: accountEmail,
      guardianEmail: guardianEmail,
      guardianName: guardianName,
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
      notes: trimmedNotes,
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
      patientName: finalPatientName,
      patientId: "patient-101",
      beneficiaryType: beneficiaryType,
      patientAge: childAge,
      childName: childName,
      childAge: childAge,
      childProfileId: childProfileId,
      accountEmail: accountEmail,
      guardianEmail: guardianEmail,
      guardianName: guardianName,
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
      notes: trimmedNotes,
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

    onNavigateConfirmation();
  };

  return (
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
            <span className="font-bold text-slate-800">{slot ?? "لم يتم تحديد توقيت بعد"}</span>
          </div>
        </div>

        {/* Visit Type selection for care/nursing */}
        {isCare && (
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

        {/* Beneficiary selection ("لمن تُطلب الخدمة؟") */}
        <div className="mt-4 space-y-2 text-right">
          <label className="block text-xs font-bold text-slate-700">لمن تُطلب الخدمة؟</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setBeneficiaryType("adult");
                setFormError("");
              }}
              className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                beneficiaryType === "adult"
                  ? "bg-[#0284C7] text-white border-[#0284C7]"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>👨</span>
              <span>أنا (بالغ)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBeneficiaryType("child");
                setFormError("");
              }}
              className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                beneficiaryType === "child"
                  ? "bg-[#0284C7] text-white border-[#0284C7]"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <span>🧒</span>
              <span>طفلي (قاصر)</span>
            </button>
          </div>
        </div>

        {/* Conditional Adult or Child fields */}
        {beneficiaryType === "adult" ? (
          <div className="mt-4 space-y-1.5 text-right">
            <div className="flex items-center justify-between gap-2">
              <label className="block text-xs font-bold text-slate-700">اسم المستفيد البالغ:</label>
              {beneficiaryAccount?.fullName && (
                <span className="text-[10px] bg-sky-50 text-[#0284C7] font-black px-2 py-0.5 rounded-md">
                  ✓ مرتبط بحسابك
                </span>
              )}
            </div>
            {beneficiaryAccount?.fullName ? (
              <input
                type="text"
                readOnly
                value={beneficiaryAccount.fullName}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100/80 text-xs font-extrabold text-slate-600 cursor-not-allowed select-none"
              />
            ) : (
              <IsolatedBookingTextInput
                valueRef={adultNameRef}
                placeholder="أدخل اسم المريض بالكامل"
                onClearError={clearError}
              />
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-3 rounded-xl bg-white border border-slate-200 p-3 text-right">
            {savedChildProfiles.length > 0 && (
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-slate-500">
                  ملفات الأطفال المسجلة:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {savedChildProfiles.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => handleSelectSavedChild(child)}
                      className="px-2 py-1 rounded-lg border border-sky-200 bg-sky-50/50 hover:bg-sky-50 text-[11px] font-bold text-[#0284C7] cursor-pointer transition-colors"
                    >
                      {child.name} ({child.age})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">اسم الطفل:</label>
              <IsolatedBookingTextInput
                key={`child-name-${selectedChildSeed.key}`}
                initialValue={selectedChildSeed.name}
                valueRef={childNameRef}
                placeholder="أدخل اسم الطفل بالكامل"
                onClearError={clearError}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">عمر الطفل:</label>
              <IsolatedBookingTextInput
                key={`child-age-${selectedChildSeed.key}`}
                initialValue={selectedChildSeed.age}
                valueRef={childAgeRef}
                placeholder="مثال: 7 سنوات"
                onClearError={clearError}
              />
            </div>

            <p className="text-[11px] text-slate-500 font-semibold">
              {beneficiaryAccount?.fullName
                ? `سيُربط الحجز بملف الطفل تحت حساب الولي (${beneficiaryAccount.fullName}).`
                : "سيُربط الحجز بملف الطفل تحت حساب الولي."}
            </p>
          </div>
        )}

        {/* Notes input field */}
        <div className="mt-4 space-y-1.5 text-right">
          <label className="block text-xs font-bold text-slate-700">الملاحظات (إن وجدت):</label>
          <IsolatedBookingTextarea
            valueRef={notesRef}
            placeholder="اكتب أي ملاحظات أو تعليمات إضافية هنا..."
          />
        </div>

        {formError && (
          <div className="mt-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold text-center">
            {formError}
          </div>
        )}

        <button
          disabled={!slot}
          onClick={handleBookingConfirm}
          className="mt-6 h-12 w-full rounded-2xl bg-[#0284C7] hover:bg-[#0274b0] text-base font-bold text-white transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md cursor-pointer"
        >
          تأكيد الحجز
        </button>
      </div>

      <a
        href="tel:#"
        className="flex items-center justify-center gap-2 rounded-2xl border border-slate-100 bg-white p-4 text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm"
      >
        <Phone className="h-4 w-4 text-[#0284C7]" />
        <span>هل تحتاج مساعدة؟ اتصل بنا</span>
      </a>
    </aside>
  );
});

function AppointmentsPage() {
  const { specialistId, serviceName } = Route.useSearch();
  const navigate = useNavigate();

  // Find selected specialist or default to the first one in the list
  const currentSpecialist = useMemo(
    () => LOCAL_SPECIALISTS.find((s) => s.id === specialistId) || LOCAL_SPECIALISTS[0],
    [specialistId],
  );

  const specialistServices = useMemo(
    () => getSpecialistServices(currentSpecialist.id, currentSpecialist.service),
    [currentSpecialist.id, currentSpecialist.service],
  );

  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState("");

  useEffect(() => {
    if (serviceName) {
      setSelectedService(serviceName);
    } else {
      setSelectedService(
        specialistServices[0]?.name || currentSpecialist.specialty || "تمريض ومرافقة",
      );
    }
  }, [specialistServices, currentSpecialist.specialty, serviceName]);

  // Dynamic schedule loading (memoized so localStorage isn't parsed on every render)
  const specialistSchedule = useMemo(() => {
    if (typeof window === "undefined") return null;
    try {
      const stored = localStorage.getItem(`takafol_specialist_schedule_${currentSpecialist.id}`);
      if (stored) {
        return JSON.parse(stored) as { days?: string[]; times?: string[] };
      }
    } catch (e) {
      console.error(e);
    }
    return null;
  }, [currentSpecialist.id]);

  const bookingDaysList = useMemo(
    () => specialistSchedule?.days || DEFAULT_BOOKING_DAYS,
    [specialistSchedule],
  );

  const bookingTimesList = useMemo(
    () => specialistSchedule?.times || DEFAULT_BOOKING_TIMES,
    [specialistSchedule],
  );

  const bookedSlotsSet = useMemo(
    () => getAppointmentsBookedSet(currentSpecialist.id, currentSpecialist.name),
    [currentSpecialist.id, currentSpecialist.name],
  );

  const selectedDayStr = bookingDaysList[day] || "";

  const availableSlotsToShow = useMemo(() => {
    return bookingTimesList.filter(
      (timeStr) => !bookedSlotsSet.has(`${selectedDayStr}__${timeStr}`),
    );
  }, [bookingTimesList, bookedSlotsSet, selectedDayStr]);

  // Automatically pre-select the first available slot when the day or specialist changes
  useEffect(() => {
    if (availableSlotsToShow.length > 0) {
      if (slot === null || !availableSlotsToShow.includes(slot)) {
        setSlot(availableSlotsToShow[0]);
      }
    } else if (slot !== null) {
      setSlot(null);
    }
  }, [day, currentSpecialist.id, availableSlotsToShow, slot]);

  const handleNavigateConfirmation = useCallback(() => {
    navigate({ to: "/booking-confirmation" });
  }, [navigate]);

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
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white text-sm font-bold focus:outline-none focus:ring-1 focus:ring-[#0284C7] focus:border-transparent transition-colors"
                >
                  {specialistServices.map((srv: { name: string; duration: string }) => (
                    <option key={srv.name} value={srv.name}>
                      {srv.name} ({srv.duration})
                    </option>
                  ))}
                  {/* Fallback option */}
                  {specialistServices.length === 0 && (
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
          <BookingSummaryAside
            currentSpecialist={currentSpecialist}
            selectedDayStr={selectedDayStr}
            slot={slot}
            availableSlotsToShow={availableSlotsToShow}
            selectedService={selectedService}
            specialistServices={specialistServices}
            onNavigateConfirmation={handleNavigateConfirmation}
          />
        </div>
      </div>
    </PageShell>
  );
}
