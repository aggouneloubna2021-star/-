import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import {
  ArrowRight,
  User,
  Star,
  MapPin,
  ShieldCheck,
  ClipboardCheck,
  Video,
  Activity,
  X,
  Calendar,
  Clock,
  MessageCircle,
  Stethoscope,
  Brain,
} from "lucide-react";
import { LOCAL_SPECIALISTS, getSpecialistServices, getSpecialistGender } from "./search";
import { useState, useEffect, useMemo, useCallback, useRef, memo } from "react";
import {
  BeneficiaryType,
  ChildProfile,
  getChildProfilesForGuardian,
  getLoggedInBeneficiaryAccount,
  upsertChildProfile,
  validateMinorChildAge,
} from "@/lib/user-session";

export const Route = createFileRoute("/specialist-profile")({
  validateSearch: (search: Record<string, unknown>) => {
    const specId = Number(search.id) || Number(search.specialistId) || undefined;
    return {
      id: specId,
      specialistId: Number(search.specialistId) || undefined,
      service: (search.service as string) || undefined,
      selectedService: (search.selectedService as string) || undefined,
    };
  },
  head: () => ({ meta: [{ title: "ملف المختص — تكفل" }] }),
  component: SpecialistProfilePage,
});

const REVIEWS_BY_SERVICE = {
  speech: [
    {
      author: "ولية تلميذ",
      rating: 5,
      text: "أخصائية رائعة وصبورة جداً مع ابني. تحسن ملحوظ في النطق خلال شهرين.",
    },
    {
      author: "أم لطفلين",
      rating: 4,
      text: "جلسات منظمة ونتائج ممتازة. أنصح بها.",
    },
  ],
  psych: [
    {
      author: "مستخدم",
      rating: 5,
      text: "جلسات مريحة وسرية تامة. ساعدني في تجاوز القلق.",
    },
    {
      author: "موظف",
      rating: 4,
      text: "أسلوب مهني ومنصت جيد. أشعر بتحسن كبير.",
    },
  ],
  care: [
    {
      author: "ابن مريض",
      rating: 5,
      text: "ممرض محترم وملتزم بالمواعيد. جزاه الله خيراً.",
    },
    {
      author: "ابنة مسن",
      rating: 4,
      text: "مرافقة طيبة وأمي ارتاحت معها كثيراً.",
    },
  ],
} as const;

const WEEKDAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const MONTHS_AR = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
];

export interface DynamicDayItem {
  value: string;
  label: string;
  sub: string;
  dayName: string;
  dateFormatted: string;
}

export function generateNext7Days(): DynamicDayItem[] {
  const days: DynamicDayItem[] = [];
  const today = new Date();

  for (let i = 0; i < 7; i++) {
    const targetDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const dayName = WEEKDAYS[targetDate.getDay()];
    const dayNum = targetDate.getDate();
    const monthName = MONTHS_AR[targetDate.getMonth()];
    const dateFormatted = `${dayNum} ${monthName}`;

    if (i === 0) {
      days.push({
        value: `اليوم - ${dateFormatted}`,
        label: "اليوم",
        sub: dateFormatted,
        dayName,
        dateFormatted,
      });
    } else if (i === 1) {
      days.push({
        value: `غداً - ${dateFormatted}`,
        label: "غداً",
        sub: dateFormatted,
        dayName,
        dateFormatted,
      });
    } else {
      days.push({
        value: `${dayName} ${dateFormatted}`,
        label: dayName,
        sub: dateFormatted,
        dayName,
        dateFormatted,
      });
    }
  }
  return days;
}

interface BookingItem {
  specialistId?: number | string;
  specialistName?: string;
  status?: string;
  selectedDate?: string;
  date?: string;
  selectedTime?: string;
  time?: string;
}

function getBookedSlotsSet(specialistId: number, specialistName: string): Set<string> {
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
      // ignore malformed storage
    }
  };

  collect(localStorage.getItem("allBookings"));
  collect(localStorage.getItem("takafol_requests"));
  return booked;
}

const IsolatedModalInput = memo(function IsolatedModalInput({
  valueRef,
  placeholder,
  autoFocus,
  onPresenceChange,
  initialValue = "",
}: {
  valueRef: React.MutableRefObject<string>;
  placeholder: string;
  autoFocus?: boolean;
  onPresenceChange?: (hasText: boolean) => void;
  initialValue?: string;
}) {
  const [val, setVal] = useState(initialValue);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    const hadText = valueRef.current.trim().length > 0;
    const hasText = next.trim().length > 0;
    valueRef.current = next;
    setVal(next);
    if (onPresenceChange && hadText !== hasText) {
      onPresenceChange(hasText);
    }
  };

  return (
    <input
      type="text"
      value={val}
      onChange={handleChange}
      placeholder={placeholder}
      autoFocus={autoFocus}
      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#0284C7] focus:border-transparent transition-colors"
    />
  );
});

const IsolatedModalTextarea = memo(function IsolatedModalTextarea({
  valueRef,
  placeholder,
  rows,
}: {
  valueRef: React.MutableRefObject<string>;
  placeholder: string;
  rows: number;
}) {
  const [val, setVal] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const next = e.target.value;
    valueRef.current = next;
    setVal(next);
  };

  return (
    <textarea
      rows={rows}
      value={val}
      onChange={handleChange}
      placeholder={placeholder}
      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#0284C7] focus:border-transparent transition-colors"
    />
  );
});

interface SpecialistBookingModalProps {
  sp: (typeof LOCAL_SPECIALISTS)[number];
  dynamicDaysList: DynamicDayItem[];
  dynamicHoursList: string[];
  selectedServiceDisplay: string;
  selectedServiceFallback: string;
  onClose: () => void;
  onSuccessNavigate: () => void;
}

const SpecialistBookingModal = memo(function SpecialistBookingModal({
  sp,
  dynamicDaysList,
  dynamicHoursList,
  selectedServiceDisplay,
  selectedServiceFallback,
  onClose,
  onSuccessNavigate,
}: SpecialistBookingModalProps) {
  const [selectedDate, setSelectedDate] = useState(() => dynamicDaysList[0]?.value || "");
  const [selectedTime, setSelectedTime] = useState("");
  const [isCustomTimeSelected, setIsCustomTimeSelected] = useState(false);
  const [hasCustomTimeText, setHasCustomTimeText] = useState(false);
  const [isHomeVisit, setIsHomeVisit] = useState(() => sp.service === "care");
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

  const customTimeRef = useRef("");
  const adultNameRef = useRef("");
  const childNameRef = useRef("");
  const childAgeRef = useRef("");
  const notesRef = useRef("");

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

  const bookedSlotsSet = useMemo(() => getBookedSlotsSet(sp.id, sp.name), [sp.id, sp.name]);

  const availableSlotsToShow = useMemo(() => {
    return dynamicHoursList.filter((timeStr) => !bookedSlotsSet.has(`${selectedDate}__${timeStr}`));
  }, [dynamicHoursList, bookedSlotsSet, selectedDate]);

  useEffect(() => {
    if (isCustomTimeSelected) return;
    if (availableSlotsToShow.length > 0) {
      if (selectedTime && !availableSlotsToShow.includes(selectedTime)) {
        setSelectedTime("");
      }
    } else if (selectedTime !== "") {
      setSelectedTime("");
    }
  }, [availableSlotsToShow, selectedTime, isCustomTimeSelected]);

  const isCare =
    sp.service === "care" || sp.specialty?.includes("تمريض") || sp.specialty?.includes("مرافقة");

  const isSubmitDisabled =
    !selectedDate || !(isCustomTimeSelected ? hasCustomTimeText : Boolean(selectedTime));

  const handleConfirmBooking = () => {
    const finalTime = isCustomTimeSelected ? customTimeRef.current.trim() : selectedTime;
    if (!selectedDate || !finalTime) return;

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

    localStorage.setItem("currentSpecialistName", sp.name);
    const bookingId = Date.now();
    const finalService = selectedServiceDisplay || selectedServiceFallback || "جلسة علاج نطق";

    const serviceCategoryMap: Record<string, string> = {
      speech: "speech",
      psych: "psychology",
      care: "nursing",
    };
    const serviceCategory = serviceCategoryMap[sp.service] || "speech";

    const visitTypeStr = isHomeVisit
      ? "زيارة منزلية 🏠"
      : isCare
        ? "زيارة خارج المنزل 🏥"
        : "حضور بالعيادة 🏥";

    const trimmedNotes = notesRef.current.trim() || undefined;
    const accountEmail = beneficiaryAccount?.email || undefined;
    const guardianName =
      beneficiaryType === "child" ? beneficiaryAccount?.fullName || undefined : undefined;
    const guardianEmail =
      beneficiaryType === "child" ? beneficiaryAccount?.email || undefined : undefined;

    const newBooking = {
      bookingId: bookingId,
      specialistId: sp.id,
      specialistName: sp.name,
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
      date: selectedDate,
      time: finalTime,
      selectedDate: selectedDate,
      selectedTime: finalTime,
      serviceType: finalService,
      requestedService: finalService,
      specialty: sp.specialty || "تمريض ومرافقة",
      isHomeVisit: isHomeVisit,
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
      console.error("Failed to save booking to allBookings", e);
    }

    const newRequest = {
      id: bookingId,
      bookingId: bookingId,
      patientId: "patient-101",
      specialistId: sp.id,
      patientName: finalPatientName,
      beneficiaryType: beneficiaryType,
      patientAge: childAge,
      childName: childName,
      childAge: childAge,
      childProfileId: childProfileId,
      accountEmail: accountEmail,
      guardianEmail: guardianEmail,
      guardianName: guardianName,
      specialistName: sp.name,
      serviceType: finalService,
      requestedService: finalService,
      specialty: sp.specialty || "تمريض ومرافقة",
      status: "pending",
      date: selectedDate,
      time: finalTime,
      selectedDate: selectedDate,
      selectedTime: finalTime,
      isHomeVisit: isHomeVisit,
      visitType: visitTypeStr,
      notes: trimmedNotes,
      serviceCategory: serviceCategory,
    };

    try {
      const stored = localStorage.getItem("takafol_requests");
      const currentList = stored ? JSON.parse(stored) : [];
      currentList.unshift(newRequest);
      localStorage.setItem("takafol_requests", JSON.stringify(currentList));
      localStorage.setItem("last_booking_service", sp.service);
    } catch (e) {
      console.error("Failed to save request to localStorage", e);
    }

    // Add pending notification to patientNotifications
    try {
      const storedNotifs = localStorage.getItem("patientNotifications");
      const currentNotifs = storedNotifs ? JSON.parse(storedNotifs) : [];
      currentNotifs.unshift({
        id: bookingId,
        bookingId: bookingId,
        type: "pending",
        specialistName: sp.name,
        serviceType: finalService,
        date: selectedDate,
        time: finalTime,
        message:
          sp.service === "care"
            ? `طلب الخدمة بانتظار قبول مقدم الرعاية: ${sp.name}`
            : `طلب الخدمة قيد الانتظار لموافقة المختص: ${sp.name}`,
        isRead: false,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem("patientNotifications", JSON.stringify(currentNotifs));
    } catch (e) {
      console.error("Failed to save patientNotifications", e);
    }

    onSuccessNavigate();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Isolated Backdrop Layer with blur so input typing never invalidates backdrop blur */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm cursor-default transform-gpu"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-right relative z-10 border border-slate-100 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
        <>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-black text-slate-900">اختر الموعد المناسب</h3>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 transition p-1 rounded-lg hover:bg-slate-50 border-0 bg-transparent cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Fields */}
          <div
            className="space-y-5 overflow-y-auto flex-1 my-4 pr-1 text-right scrollbar-thin"
            dir="rtl"
          >
            {/* Service Selection (Locked) */}
            <div className="space-y-2 text-right" dir="rtl">
              <label className="block text-xs font-bold text-slate-500">
                الخدمة المطلوبة (تم اختيارها من الملف الشخصي)
              </label>
              <div className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 text-slate-800 text-xs font-black flex items-center justify-between">
                <span>{selectedServiceDisplay || "تمريض ومرافقة"}</span>
                <span className="text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-xl text-[10px] font-bold">
                  مؤكدة
                </span>
              </div>
            </div>

            {/* نوع الزيارة المطلوبة */}
            <div className="space-y-2 text-right" dir="rtl">
              <label className="block text-xs font-bold text-slate-500">نوع الزيارة المطلوبة</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsHomeVisit(true)}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all text-xs font-bold cursor-pointer ${
                    isHomeVisit
                      ? "bg-[#F0F9FF] border-[#0284C7] text-[#0284C7] font-black"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span>🏠</span>
                  <span>زيارة منزلية</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsHomeVisit(false)}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all text-xs font-bold cursor-pointer ${
                    !isHomeVisit
                      ? "bg-[#F0F9FF] border-[#0284C7] text-[#0284C7] font-black"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <span>🏥</span>
                  <span>{isCare ? "زيارة خارج المنزل" : "حضور في العيادة"}</span>
                </button>
              </div>
            </div>

            {/* Days Horizontal Scrollbar */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">اختر اليوم المناسب</label>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none" dir="rtl">
                {dynamicDaysList.map((day) => {
                  const isSelected = selectedDate === day.value;
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => {
                        setSelectedDate(day.value);
                        setSelectedTime("");
                        setIsCustomTimeSelected(false);
                        setHasCustomTimeText(false);
                        customTimeRef.current = "";
                      }}
                      className={`flex flex-col items-center justify-center min-w-[76px] py-2.5 px-2 rounded-xl transition-all cursor-pointer border-0 ${
                        isSelected
                          ? "bg-[#0284C7] text-white shadow-md shadow-[#0284C7]/20 font-black"
                          : "bg-[#F3F4F6] text-slate-800 hover:bg-slate-200"
                      }`}
                    >
                      <span className="text-xs font-bold">{day.label}</span>
                      <span
                        className={`text-[10px] mt-0.5 font-semibold ${isSelected ? "text-blue-100" : "text-slate-500"}`}
                      >
                        {day.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slots Grid */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-slate-700">اختر الساعة المتاحة</label>
              <div className="grid grid-cols-4 gap-1.5" dir="rtl">
                {availableSlotsToShow.length === 0 ? (
                  <div className="col-span-4 text-center py-4 bg-amber-50 text-amber-850 rounded-2xl text-xs font-bold border border-amber-200 p-3">
                    ⚠️ لا توجد ساعات متاحة للحجز في هذا اليوم. الرجاء اختيار يوم آخر.
                  </div>
                ) : (
                  availableSlotsToShow.map((timeStr) => {
                    const isSelected = !isCustomTimeSelected && selectedTime === timeStr;
                    return (
                      <button
                        key={timeStr}
                        type="button"
                        onClick={() => {
                          setSelectedTime(timeStr);
                          setIsCustomTimeSelected(false);
                          setHasCustomTimeText(false);
                          customTimeRef.current = "";
                        }}
                        className={`py-2 px-1 rounded-xl text-xs font-bold transition-all text-center border cursor-pointer ${
                          isSelected
                            ? "bg-[#0284C7] text-white border-transparent shadow-sm font-black"
                            : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {timeStr}
                      </button>
                    );
                  })
                )}
              </div>

              {/* 3. خيار "وقت آخر" */}
              <div className="pt-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsCustomTimeSelected(true);
                    setSelectedTime("");
                  }}
                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition-all text-center border cursor-pointer flex items-center justify-center gap-1.5 ${
                    isCustomTimeSelected
                      ? "bg-[#0284C7] text-white border-transparent shadow-sm font-black"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <span>⏰</span>
                  <span>وقت آخر</span>
                </button>

                {isCustomTimeSelected && (
                  <div className="mt-2 text-right animate-in fade-in slide-in-from-top-1 duration-150">
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">
                      حدد الوقت المفضل لديك:
                    </label>
                    <IsolatedModalInput
                      valueRef={customTimeRef}
                      placeholder="مثلاً: 22:00 أو بعد منتصف الليل..."
                      autoFocus
                      onPresenceChange={setHasCustomTimeText}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Beneficiary selection ("لمن تُطلب الخدمة؟") & Conditional Fields */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="space-y-2 text-right" dir="rtl">
                <label className="block text-xs font-bold text-slate-700">لمن تُطلب الخدمة؟</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setBeneficiaryType("adult");
                      setFormError("");
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border transition-all text-xs font-bold cursor-pointer ${
                      beneficiaryType === "adult"
                        ? "bg-[#F0F9FF] border-[#0284C7] text-[#0284C7] font-black"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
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
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border transition-all text-xs font-bold cursor-pointer ${
                      beneficiaryType === "child"
                        ? "bg-[#F0F9FF] border-[#0284C7] text-[#0284C7] font-black"
                        : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <span>🧒</span>
                    <span>طفلي (قاصر)</span>
                  </button>
                </div>
              </div>

              {beneficiaryType === "adult" ? (
                <div className="space-y-1.5 text-right">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-slate-700">
                      اسم المستفيد البالغ:
                    </label>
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
                    <IsolatedModalInput
                      valueRef={adultNameRef}
                      placeholder="أدخل اسم المريض بالكامل"
                      onPresenceChange={(hasText) => {
                        if (hasText && formError) setFormError("");
                      }}
                    />
                  )}
                </div>
              ) : (
                <div className="space-y-3 rounded-xl bg-slate-50/80 border border-slate-200/80 p-3.5 text-right">
                  {savedChildProfiles.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="block text-[11px] font-bold text-slate-500">
                        أو اختر من ملفات الأطفال المسجلة تحت حسابك:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {savedChildProfiles.map((child) => (
                          <button
                            key={child.id}
                            type="button"
                            onClick={() => handleSelectSavedChild(child)}
                            className="px-2.5 py-1 rounded-lg border border-sky-200 bg-white hover:bg-sky-50 text-[11px] font-bold text-[#0284C7] cursor-pointer transition-colors"
                          >
                            {child.name} ({child.age})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">اسم الطفل:</label>
                    <IsolatedModalInput
                      key={`child-name-${selectedChildSeed.key}`}
                      initialValue={selectedChildSeed.name}
                      valueRef={childNameRef}
                      placeholder="أدخل اسم الطفل بالكامل"
                      onPresenceChange={(hasText) => {
                        if (hasText && formError) setFormError("");
                      }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">عمر الطفل:</label>
                    <IsolatedModalInput
                      key={`child-age-${selectedChildSeed.key}`}
                      initialValue={selectedChildSeed.age}
                      valueRef={childAgeRef}
                      placeholder="مثال: 7 سنوات"
                      onPresenceChange={(hasText) => {
                        if (hasText && formError) setFormError("");
                      }}
                    />
                  </div>

                  <p className="text-[11px] text-slate-500 font-semibold">
                    {beneficiaryAccount?.fullName
                      ? `سيُربط الحجز بملف الطفل تحت حساب الولي (${beneficiaryAccount.fullName}).`
                      : "سيُربط الحجز بملف الطفل تحت حساب الولي."}
                  </p>
                </div>
              )}

              <div className="space-y-1.5 text-right">
                <label className="block text-xs font-bold text-slate-700">
                  الملاحظات (إن وجدت):
                </label>
                <IsolatedModalTextarea
                  valueRef={notesRef}
                  rows={2}
                  placeholder="اكتب أي ملاحظات أو تعليمات إضافية هنا..."
                />
              </div>
            </div>
          </div>

          {formError && (
            <div className="mb-2 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold text-center">
              {formError}
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col gap-3 pt-3 border-t border-slate-100">
            <button
              onClick={handleConfirmBooking}
              disabled={isSubmitDisabled}
              className={`w-full py-3 rounded-xl font-bold text-sm transition-all text-center border-none flex items-center justify-center gap-2 ${
                isSubmitDisabled
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-[#0284C7] hover:bg-[#0274b0] text-white shadow-md cursor-pointer"
              }`}
            >
              تأكيد الحجز
            </button>
            <button
              onClick={onClose}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-600 py-3 rounded-xl font-bold text-sm transition-all cursor-pointer border-none text-center"
            >
              إلغاء
            </button>
          </div>
        </>
      </div>
    </div>
  );
});

const SpecialistReviewsSection = memo(function SpecialistReviewsSection({
  reviews,
}: {
  reviews: ReadonlyArray<{ author: string; rating: number; text: string }>;
}) {
  return (
    <div className="space-y-4 pb-4">
      <h2 className="text-lg font-bold text-slate-900">آراء المستفيدين</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {reviews.map((rev, index) => (
          <div
            key={index}
            className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-2"
          >
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-sm text-slate-800">{rev.author}</h4>
              <div className="flex items-center text-amber-500 font-bold text-xs gap-0.5">
                <Star className="h-3.5 w-3.5 fill-current text-amber-400" />
                <span>{rev.rating}</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-semibold">"{rev.text}"</p>
          </div>
        ))}
      </div>
    </div>
  );
});

function SpecialistProfilePage() {
  const { id, service, selectedService: querySelectedService } = Route.useSearch();
  const sp = useMemo(
    () => LOCAL_SPECIALISTS.find((s) => s.id === id) || LOCAL_SPECIALISTS[0],
    [id],
  );
  const isFemale = getSpecialistGender(sp.name) === "female";

  const reviews = useMemo(
    () =>
      REVIEWS_BY_SERVICE[sp.service].map((rev) => {
        let text: string = rev.text;
        if (isFemale) {
          text = text
            .replace("أخصائي رائع وصبور", "أخصائية رائعة وصبورة")
            .replace("أنصح به.", "أنصح بها.")
            .replace("ممرض محترم وملتزم", "ممرضة محترمة وملتزمة")
            .replace("جزاه الله", "جزاها الله")
            .replace("مرافق طيب", "مرافقة طيبة")
            .replace("معه", "معها");
        } else {
          text = text
            .replace("أخصائية رائعة وصبورة", "أخصائي رائع وصبور")
            .replace("أنصح بها.", "أنصح به.")
            .replace("ممرضة محترمة وملتزمة", "ممرض محترم وملتزم")
            .replace("جزاها الله", "جزاه الله")
            .replace("مرافقة طيبة", "مرافق طيب")
            .replace("معها", "معه");
        }
        return { author: rev.author, rating: rev.rating, text };
      }),
    [sp.service, isFemale],
  );

  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [dynamicDaysList, setDynamicDaysList] = useState<DynamicDayItem[]>(() =>
    generateNext7Days(),
  );

  const refreshDynamicDays = useCallback(() => {
    const nextDays = generateNext7Days();
    setDynamicDaysList((prev) => {
      if (prev.length === nextDays.length && prev[0]?.value === nextDays[0]?.value) {
        return prev;
      }
      return nextDays;
    });
    return nextDays;
  }, []);

  // Automatically refresh days when device date changes, on window focus, or visibility change
  useEffect(() => {
    const onDateCheck = () => {
      refreshDynamicDays();
    };

    window.addEventListener("focus", onDateCheck);
    document.addEventListener("visibilitychange", onDateCheck);
    const interval = setInterval(onDateCheck, 3000);

    return () => {
      window.removeEventListener("focus", onDateCheck);
      document.removeEventListener("visibilitychange", onDateCheck);
      clearInterval(interval);
    };
  }, [refreshDynamicDays]);

  const dynamicHoursList = useMemo(() => {
    const slots: string[] = [];
    for (let hour = 8; hour <= 20; hour++) {
      slots.push(`${hour}:00`);
      if (hour < 20) {
        slots.push(`${hour}:30`);
      }
    }
    return slots;
  }, []);

  const specialistServices = useMemo(
    () => getSpecialistServices(sp.id, sp.service),
    [sp.id, sp.service],
  );

  const [selectedService, setSelectedService] = useState("");
  const [customServiceText, setCustomServiceText] = useState("");

  useEffect(() => {
    if (querySelectedService) {
      setSelectedService(querySelectedService);
    } else if (specialistServices.length > 0) {
      setSelectedService(specialistServices[0].name);
    } else {
      setSelectedService(sp.specialty || "تمريض ومرافقة");
    }
  }, [specialistServices, sp.specialty, querySelectedService]);

  const handleBookAppointment = useCallback(() => {
    localStorage.setItem("currentSpecialistName", sp.name);
    refreshDynamicDays();

    // Initialize selected service if empty
    if (!selectedService) {
      setSelectedService(specialistServices[0]?.name || sp.specialty || "تمريض ومرافقة");
    }

    setIsModalOpen(true);
  }, [sp.name, sp.specialty, refreshDynamicDays, selectedService, specialistServices]);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const handleSuccessNavigate = useCallback(() => {
    setIsModalOpen(false);
    navigate({ to: "/booking-confirmation" });
  }, [navigate]);

  const serviceOptions = useMemo(
    () => [...specialistServices, { name: "خدمة أخرى", duration: "⏱️ حسب الطلب" }],
    [specialistServices],
  );

  const selectedServiceDisplay =
    selectedService === "خدمة أخرى"
      ? customServiceText.trim() || "خدمة أخرى"
      : selectedService || "تمريض ومرافقة";

  const selectedServiceFallback = specialistServices[0]?.name || "جلسة علاج نطق";

  return (
    <PageShell>
      <div className="mx-auto max-w-3xl px-4 py-12 animate-fade-in text-[#0f172a]" dir="rtl">
        {/* شريط علوي (Header) */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
          <Link
            to="/search"
            search={{ service: sp.service }}
            className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-[#0284C7] transition cursor-pointer"
          >
            <ArrowRight className="h-5 w-5 text-slate-400" />
            <span>رجوع إلى المختصين</span>
          </Link>
          <span className="text-base font-bold text-slate-800">{sp.name}</span>
          <div className="w-12"></div> {/* موازن للمحاذاة */}
        </div>

        {/* الحاوية الرئيسية للملف */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-lg p-6 space-y-8">
          {/* 1. القسم العلوي (بطاقة تعريف المختص) */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100">
            {/* صورة المختص */}
            <div className="h-24 w-24 shrink-0 rounded-full bg-[#E0F2FE] flex items-center justify-center text-[#0284C7]">
              {sp.service === "care" ? (
                <Stethoscope className="h-12 w-12" />
              ) : sp.service === "speech" ? (
                <MessageCircle className="h-12 w-12" />
              ) : (
                <Brain className="h-12 w-12" />
              )}
            </div>

            {/* تفاصيل المختص */}
            <div className="space-y-2 text-center sm:text-right w-full">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-center sm:justify-start">
                <h1 className="text-2xl font-extrabold text-slate-900">{sp.name}</h1>
                <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full text-xs font-bold border border-emerald-100 self-center">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>موثق</span>
                </span>
              </div>

              {service &&
                sp.service !== "care" &&
                service !== "care" &&
                service !== "تمريض ومرافقة" && (
                  <div className="flex justify-center sm:justify-start">
                    <span className="inline-flex items-center gap-1.5 bg-[#f0f9ff] text-[#0284C7] px-3 py-1.5 rounded-xl text-xs font-bold border border-blue-50 shadow-sm mt-1">
                      📋 الخدمة المطلوبة: {service}
                    </span>
                  </div>
                )}

              {sp.specialty !== "تمريض ومرافقة" && (
                <p className="text-slate-500 text-sm font-medium">{sp.specialty}</p>
              )}

              {/* نوع الخدمة / نوع الجلسة */}
              {sp.specialty !== "تمريض ومرافقة" && (
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-1.5">
                  {sp.service === "care" ? (
                    <span className="inline-flex items-center gap-1 bg-[#F0F9FF] text-[#0284C7] px-3 py-1 rounded-full text-xs font-bold border border-[#E0F2FE] select-none pointer-events-none">
                      نوع الخدمة: منزلية 🏠 / خارج المنزل 🏥
                    </span>
                  ) : (
                    <>
                      <span className="inline-flex items-center gap-1 bg-[#F0F9FF] text-[#0284C7] px-3 py-1 rounded-full text-xs font-bold border border-[#E0F2FE] select-none pointer-events-none">
                        حضوري 📍
                      </span>
                      <span className="inline-flex items-center gap-1 bg-[#F0F9FF] text-[#0284C7] px-3 py-1 rounded-full text-xs font-bold border border-[#E0F2FE] select-none pointer-events-none">
                        عن بعد 💻
                      </span>
                    </>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-sm pt-2">
                {/* التقييم */}
                <div className="flex items-center gap-1 font-bold text-amber-500">
                  <Star className="h-4.5 w-4.5 fill-current text-amber-400" />
                  <span>{sp.rating}</span>
                </div>

                <span className="text-slate-300 hidden sm:inline">•</span>

                {/* الموقع والمسافة */}
                <div className="flex items-center gap-1 text-slate-500 font-medium">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>
                    📍 {sp.city} — {sp.distanceText} عنك
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. قسم "عن المختص" */}
          <div className="space-y-3 pb-6 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">
              {sp.service === "care"
                ? isFemale
                  ? "عن مقدمة الرعاية"
                  : "عن مقدم الرعاية"
                : isFemale
                  ? "عن المختصة"
                  : "عن المختص"}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              {sp.service === "care"
                ? isFemale
                  ? "مقدمة رعاية صحية مؤهلة. أقدم خدمات التمريض المنزلي والمرافقة للمستشفيات والمنازل."
                  : "مقدم رعاية صحية مؤهل. أقدم خدمات التمريض المنزلي والمرافقة للمستشفيات والمنازل."
                : isFemale
                  ? "مختصة ذات خبرة تمتد لأكثر من 7 سنوات. حاصلة على شهادة الماجستير. أتعامل مع الأطفال والبالغين الذين يعانون من صعوبات النطق والتواصل، وأوفر جلسات علاجية فردية وجماعية."
                  : "مختص ذو خبرة تمتد لأكثر من 7 سنوات. حاصل على شهادة الماجستير. أتعامل مع الأطفال والبالغين الذين يعانون من صعوبات النطق والتواصل، وأوفر جلسات علاجية فردية وجماعية."}
            </p>
          </div>

          {/* 3. قسم "الخدمات المقدمة" */}
          <div className="space-y-4 pb-6 border-b border-slate-100 text-right" dir="rtl">
            <h2 className="text-lg font-bold text-slate-900">الخدمات المقدمة</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {serviceOptions.map((srv: { name: string; duration: string }, idx: number) => {
                const Icon =
                  [ClipboardCheck, Activity, Video, Stethoscope, Brain][idx % 5] || Activity;
                const isSrvSelected = selectedService === srv.name;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedService(srv.name);
                    }}
                    className={`flex items-center justify-between gap-3 p-4 rounded-3xl border-2 transition-all text-right w-full cursor-pointer ${
                      isSrvSelected
                        ? "bg-[#0284C7] text-white border-[#0284C7] shadow-md scale-[1.01]"
                        : "bg-slate-50 text-slate-700 border-slate-100 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={`h-5 w-5 shrink-0 ${isSrvSelected ? "text-white" : "text-[#0284C7]"}`}
                      />
                      <div>
                        <h3
                          className={`font-bold text-sm ${isSrvSelected ? "text-white" : "text-slate-800"}`}
                        >
                          {srv.name}
                        </h3>
                        <p
                          className={`text-xs ${isSrvSelected ? "text-sky-100" : "text-slate-500"} mt-0.5`}
                        >
                          {srv.duration}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold py-1 px-2.5 rounded-full ${isSrvSelected ? "bg-white/20 text-white" : "bg-sky-50 text-[#0284C7]"}`}
                    >
                      {isSrvSelected ? "محددة" : "اختيار"}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedService === "خدمة أخرى" && (
              <div className="mt-4 p-4 bg-sky-50/50 border border-[#0284C7]/20 rounded-2xl space-y-2 animate-in fade-in slide-in-from-top-2 duration-150 text-right">
                <label className="block text-xs font-bold text-slate-700">
                  يرجى كتابة الخدمة المطلوبة بالتفصيل:
                </label>
                <input
                  type="text"
                  value={customServiceText}
                  onChange={(e) => setCustomServiceText(e.target.value)}
                  placeholder="مثال: غيار خاص على الحروق، تركيب قسطرة منزلية..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-[#0284C7] focus:border-transparent transition-colors text-right"
                  dir="rtl"
                />
                <p className="text-[10px] text-slate-500 font-semibold">
                  * سيتم مراجعة الطلب مع المختص لضمان القدرة على تقديم الخدمة بدقة.
                </p>
              </div>
            )}
          </div>

          {/* 5. قسم "التقييمات" */}
          <SpecialistReviewsSection reviews={reviews} />

          {/* 6. الزر السفلي حجز موعد */}
          <div className="pt-2">
            <button
              onClick={handleBookAppointment}
              className="block w-full text-center bg-[#0284C7] hover:bg-[#0274b0] text-white py-4 px-6 rounded-2xl font-bold text-base transition-all shadow-md hover:shadow-lg cursor-pointer border-0"
            >
              حجز موعد
            </button>
          </div>
        </div>
      </div>

      {/* Modal المنبثق */}
      {isModalOpen && (
        <SpecialistBookingModal
          sp={sp}
          dynamicDaysList={dynamicDaysList}
          dynamicHoursList={dynamicHoursList}
          selectedServiceDisplay={selectedServiceDisplay}
          selectedServiceFallback={selectedServiceFallback}
          onClose={handleCloseModal}
          onSuccessNavigate={handleSuccessNavigate}
        />
      )}
    </PageShell>
  );
}
