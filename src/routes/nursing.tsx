/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import {
  Syringe,
  Activity,
  Hospital,
  Users,
  HeartPulse,
  Baby,
  Home,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  User,
  Calendar,
  FileText,
  AlertCircle,
  MessageSquare,
  Navigation,
  Star,
  MapPin,
  Clock,
} from "lucide-react";
import { useState, useEffect, useRef, memo, useCallback } from "react";
import { getLoggedInBeneficiaryName } from "@/lib/user-session";

export const Route = createFileRoute("/nursing")({
  head: () => ({ meta: [{ title: "خدمات التمريض والمرافقة — تكفل" }] }),
  component: NursingPage,
});

const homeNursingServices = [
  {
    id: "injection",
    name: "حقن وإبر 💉",
    icon: Syringe,
    desc: "يقدمها ممرض معتمد.",
    price: "يحدد مقدم الخدمة",
    duration: "حسب الاتفاق",
  },
  {
    id: "wound_dressing",
    name: "غيار على الجروح 🩹",
    icon: Activity,
    desc: "يشمل التنظيف والتطهير.",
    price: "يحدد مقدم الخدمة",
    duration: "حسب الاتفاق",
  },
];

const accompanimentServices = [
  {
    id: "hospital_escort",
    name: "مرافقة للمستشفى 🏥",
    icon: Hospital,
    desc: "لحضور المواعيد أو الفحوصات.",
    price: "يحدد مقدم الخدمة",
    duration: "حسب الاتفاق",
  },
  {
    id: "elderly_sitting",
    name: "جليس مسن 👵",
    icon: Users,
    desc: "رعاية يومية لكبار السن.",
    price: "يحدد مقدم الخدمة",
    duration: "حسب الاتفاق",
  },
  {
    id: "patient_sitting",
    name: "جليس مريض 🧑🦽",
    icon: HeartPulse,
    desc: "مرافقة للمرضى.",
    price: "يحدد مقدم الخدمة",
    duration: "حسب الاتفاق",
  },
  {
    id: "child_escort",
    name: "مرافقة طفل 👧",
    icon: Baby,
    desc: "لمرافقة الطفل وتنقلاته.",
    price: "يحدد مقدم الخدمة",
    duration: "حسب الاتفاق",
  },
];

interface Caregiver {
  id: string;
  name: string;
  title: string;
  rating: number;
  completed: string;
  distance: number;
  available: boolean;
  price: string;
  time: string;
  avatarBg: string;
}

interface PatientFormDraft {
  patientName: string;
  patientAge: string;
  requestReason: string;
  allergies: string;
  notes: string;
}

const PatientNursingDetailsForm = memo(function PatientNursingDetailsForm({
  initialDraft,
  autoBeneficiaryName,
  onSyncDraft,
  onContinue,
  onBack,
}: {
  initialDraft: PatientFormDraft;
  autoBeneficiaryName: string;
  onSyncDraft: (draft: PatientFormDraft) => void;
  onContinue: (draft: PatientFormDraft) => void;
  onBack: (draft: PatientFormDraft) => void;
}) {
  const [patientName, setPatientName] = useState(initialDraft.patientName);
  const [patientAge, setPatientAge] = useState(initialDraft.patientAge);
  const [requestReason, setRequestReason] = useState(initialDraft.requestReason);
  const [allergies, setAllergies] = useState(initialDraft.allergies);
  const [notes, setNotes] = useState(initialDraft.notes);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isAutoFetched = Boolean(autoBeneficiaryName);

  useEffect(() => {
    if (autoBeneficiaryName) {
      setPatientName(autoBeneficiaryName);
    }
  }, [autoBeneficiaryName]);

  const latestDraftRef = useRef<PatientFormDraft>({
    patientName,
    patientAge,
    requestReason,
    allergies,
    notes,
  });
  latestDraftRef.current = { patientName, patientAge, requestReason, allergies, notes };

  // Debounced sync to parent/localStorage so typing never blocks the main thread
  useEffect(() => {
    const timer = setTimeout(() => {
      onSyncDraft({ patientName, patientAge, requestReason, allergies, notes });
    }, 350);
    return () => clearTimeout(timer);
  }, [patientName, patientAge, requestReason, allergies, notes, onSyncDraft]);

  return (
    <div className="text-right py-4 animate-in fade-in duration-300" id="patient-data-section">
      <div className="mb-6 pb-4">
        <h3 className="text-xl md:text-2xl font-bold text-gray-950 mb-1">معلومات المريض</h3>
        <p className="text-sm text-gray-500 font-medium">
          هذه البيانات تساعد مقدم الخدمة على فهم حالتك
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 space-y-6 text-right">
        {validationError && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-semibold text-right border border-red-100 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* اسم المريض */}
        <div className="space-y-1.5 text-right">
          <div className="flex items-center justify-between">
            <label className="block text-sm font-bold text-gray-800">
              اسم المريض <span className="text-red-500">*</span>
            </label>
            {isAutoFetched && (
              <span className="text-[10px] bg-sky-50 text-[#0284C7] font-black px-2 py-0.5 rounded-md">
                ✓ تم جلب الاسم تلقائياً من حسابك
              </span>
            )}
          </div>
          <div className="relative">
            <input
              type="text"
              required
              readOnly={isAutoFetched}
              value={patientName}
              onChange={isAutoFetched ? undefined : (e) => setPatientName(e.target.value)}
              placeholder="الاسم الكامل للمريض"
              className={
                isAutoFetched
                  ? "w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 bg-slate-100/80 text-right font-extrabold text-gray-500 transition-colors cursor-not-allowed select-none"
                  : "w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] text-right font-medium text-gray-900 transition-colors bg-slate-50/50"
              }
            />
            <User className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* العمر */}
        <div className="space-y-1.5 text-right">
          <label className="block text-sm font-bold text-gray-800">
            العمر <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              required
              value={patientAge}
              onChange={(e) => setPatientAge(e.target.value)}
              placeholder="عمر المريض"
              className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] text-right font-medium text-gray-900 transition-colors bg-slate-50/50"
            />
            <Calendar className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* سبب الطلب */}
        <div className="space-y-1.5 text-right">
          <label className="block text-sm font-bold text-gray-800">
            سبب الطلب <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <textarea
              required
              rows={3}
              value={requestReason}
              onChange={(e) => setRequestReason(e.target.value)}
              placeholder="مثلاً: حقن أنسولين، مرافقة لمستشفى..."
              className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] text-right font-medium text-gray-900 transition-colors bg-slate-50/50 resize-y"
            />
            <FileText className="absolute right-3.5 top-3.5 text-gray-400 w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* هل توجد حساسية */}
        <div className="space-y-1.5 text-right">
          <label className="block text-sm font-bold text-gray-800">
            هل توجد حساسية؟ <span className="text-gray-400 font-normal">(اختياري)</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              placeholder="مثلاً: حساسية بنسلين، لا يوجد..."
              className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] text-right font-medium text-gray-900 transition-colors bg-slate-50/50"
            />
            <AlertCircle className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* ملاحظات مهمة */}
        <div className="space-y-1.5 text-right">
          <label className="block text-sm font-bold text-gray-800">
            ملاحظات مهمة <span className="text-gray-400 font-normal">(اختياري)</span>
          </label>
          <div className="relative">
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أي ملاحظات تريد إخبار مقدم الخدمة بها..."
              className="w-full pl-4 pr-10 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] text-right font-medium text-gray-900 transition-colors bg-slate-50/50 resize-y"
            />
            <MessageSquare className="absolute right-3.5 top-3.5 text-gray-400 w-5 h-5 pointer-events-none" />
          </div>
        </div>

        {/* أزرار الانتقال والعودة */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button
            type="button"
            onClick={() => {
              if (!patientName.trim() || !patientAge.trim() || !requestReason.trim()) {
                setValidationError("يرجى ملء جميع الحقول المطلوبة (*)");
                return;
              }
              setValidationError(null);
              onContinue(latestDraftRef.current);
            }}
            className="w-full sm:flex-[2] py-4 px-6 font-bold text-white rounded-xl bg-[#0284C7] hover:bg-sky-700 transition duration-200 shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            متابعة إلى اختيار مقدم الخدمة
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setValidationError(null);
              onBack(latestDraftRef.current);
            }}
            className="w-full sm:flex-1 py-4 px-6 font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition duration-200 cursor-pointer text-center"
          >
            رجوع
          </button>
        </div>
      </div>
    </div>
  );
});

export function NursingPage({ isEmbedded = false }: { isEmbedded?: boolean }) {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [locationType, setLocationType] = useState<"home" | "out" | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);

  // Patient and request form states
  const [autoBeneficiaryName, setAutoBeneficiaryName] = useState<string>("");
  const [patientName, setPatientName] = useState<string>("");
  const [patientAge, setPatientAge] = useState<string>("");
  const [requestReason, setRequestReason] = useState<string>("");
  const [allergies, setAllergies] = useState<string>("");
  const [notes, setNotes] = useState<string>("");
  const [formSubmitted, setFormSubmitted] = useState<boolean>(false);

  // Caregiver selection states
  const [sortBy, setSortBy] = useState<"distance" | "rating">("distance");
  const [selectedProvider, setSelectedProvider] = useState<Caregiver | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState<boolean>(false);
  const [showMap, setShowMap] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(1); // 0: sent, 1: pending, 2: accepted, 3: on the way
  const [currentBookingId, setCurrentBookingId] = useState<number | null>(null);
  const [bookingStatus, setBookingStatus] = useState<string>("pending");
  const [specialistName, setSpecialistName] = useState("أحمد جلابي");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored =
        localStorage.getItem("currentSpecialist") ||
        localStorage.getItem("currentSpecialistName") ||
        "أحمد جلابي";
      setSpecialistName(stored);

      const accountName = getLoggedInBeneficiaryName();
      setAutoBeneficiaryName(accountName);

      const reqStored = localStorage.getItem("activeNursingRequest");
      if (reqStored) {
        const parsed = JSON.parse(reqStored);
        if (parsed.selectedService !== undefined) setSelectedService(parsed.selectedService);
        if (parsed.locationType !== undefined) setLocationType(parsed.locationType);
        if (parsed.submitted !== undefined) setSubmitted(parsed.submitted);
        if (accountName) {
          setPatientName(accountName);
        } else if (parsed.patientName && parsed.patientName !== "أحمد علي") {
          setPatientName(parsed.patientName);
        } else {
          setPatientName("");
        }
        if (parsed.patientAge !== undefined) setPatientAge(parsed.patientAge);
        if (parsed.requestReason !== undefined) setRequestReason(parsed.requestReason);
        if (parsed.allergies !== undefined) setAllergies(parsed.allergies);
        if (parsed.notes !== undefined) setNotes(parsed.notes);
        if (parsed.formSubmitted !== undefined) setFormSubmitted(parsed.formSubmitted);
        if (parsed.selectedProvider !== undefined) setSelectedProvider(parsed.selectedProvider);
        if (parsed.orderConfirmed !== undefined) setOrderConfirmed(parsed.orderConfirmed);
        if (parsed.activeStep !== undefined) setActiveStep(parsed.activeStep);
        if (parsed.currentBookingId !== undefined) setCurrentBookingId(parsed.currentBookingId);
        if (parsed.bookingStatus !== undefined) setBookingStatus(parsed.bookingStatus);
      } else {
        setPatientName(accountName);
      }
    } catch (e) {
      console.error(e);
    }
    setIsLoaded(true);
  }, []);

  const allServices = [...homeNursingServices, ...accompanimentServices];
  const activeServiceObj = allServices.find((s) => s.id === selectedService);

  // Sync state to localStorage (debounced so typing never stalls)
  useEffect(() => {
    if (!isLoaded) return;
    if (selectedService !== null || orderConfirmed) {
      const timer = setTimeout(() => {
        const requestData = {
          selectedService,
          locationType,
          submitted,
          patientName,
          patientAge,
          requestReason,
          allergies,
          notes,
          formSubmitted,
          selectedProvider,
          orderConfirmed,
          activeStep,
          currentBookingId,
          bookingStatus,
        };
        localStorage.setItem("activeNursingRequest", JSON.stringify(requestData));
      }, 250);
      return () => clearTimeout(timer);
    } else {
      localStorage.removeItem("activeNursingRequest");
    }
  }, [
    isLoaded,
    selectedService,
    locationType,
    submitted,
    patientName,
    patientAge,
    requestReason,
    allergies,
    notes,
    formSubmitted,
    selectedProvider,
    orderConfirmed,
    activeStep,
    currentBookingId,
    bookingStatus,
  ]);

  const handleSyncDraft = useCallback((draft: PatientFormDraft) => {
    setPatientName(draft.patientName);
    setPatientAge(draft.patientAge);
    setRequestReason(draft.requestReason);
    setAllergies(draft.allergies);
    setNotes(draft.notes);
  }, []);

  const handlePatientFormContinue = useCallback((draft: PatientFormDraft) => {
    setPatientName(draft.patientName);
    setPatientAge(draft.patientAge);
    setRequestReason(draft.requestReason);
    setAllergies(draft.allergies);
    setNotes(draft.notes);
    setFormSubmitted(true);
  }, []);

  const handlePatientFormBack = useCallback((draft: PatientFormDraft) => {
    setPatientName(draft.patientName);
    setPatientAge(draft.patientAge);
    setRequestReason(draft.requestReason);
    setAllergies(draft.allergies);
    setNotes(draft.notes);
    setSubmitted(false);
  }, []);

  // Monitor status of the current nursing request in allBookings
  useEffect(() => {
    if (!currentBookingId) return;

    const checkStatus = () => {
      try {
        const stored = localStorage.getItem("allBookings");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            const match = parsed.find(
              (b: any) => String(b.bookingId || b.id) === String(currentBookingId),
            );
            if (match) {
              setBookingStatus((prev) => (prev === match.status ? prev : match.status));
              // If approved, step becomes accepted
              if (match.status === "accepted") {
                setActiveStep((prev) => (prev < 2 ? 2 : prev));
              }
            }
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 1000);
    return () => clearInterval(interval);
  }, [currentBookingId]);

  const handleServiceSelect = (serviceId: string) => {
    setSelectedService(serviceId);
    setLocationType(null); // Reset choice on new service selection
    setSubmitted(false);
    setFormSubmitted(false);
    setSelectedProvider(null);
    setOrderConfirmed(false);
    setShowMap(false);
    setActiveStep(1);
  };

  const content = (
    <div
      className={
        isEmbedded
          ? "bg-[#F3F4F6] rounded-3xl py-6 px-4 md:px-6 mt-4 border border-gray-200 shadow-inner"
          : "min-h-screen bg-[#F3F4F6] py-12 px-4 md:px-6"
      }
      dir="rtl"
      id="nursing-page-container"
    >
      <div className="mx-auto max-w-5xl">
        {/* Back to Dashboard Button */}
        <div className="mb-6 flex justify-start">
          <Link
            to="/dashboard"
            search={{
              specialist: specialistName,
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-gray-700 bg-white rounded-xl border border-gray-200 hover:bg-gray-50 transition duration-200 shadow-sm cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            العودة إلى لوحة التحكم
          </Link>
        </div>

        {/* Header Section */}
        <div className="text-center mb-12" id="nursing-header">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
            ماذا تحتاج اليوم؟
          </h1>
          <p className="text-lg text-gray-600 font-medium">اختر الخدمة، وسنساعدك في إيجاد الأنسب</p>
        </div>

        {/* Category level: Home Nursing */}
        <div className="mb-10" id="home-nursing-section">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">🏠</span>
            <h2 className="text-xl font-bold text-gray-800">تمريض منزلي</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {homeNursingServices.map((service) => {
              const Icon = service.icon;
              const isSelected = selectedService === service.id;
              return (
                <button
                  key={service.id}
                  id={`service-card-${service.id}`}
                  onClick={() => handleServiceSelect(service.id)}
                  className={`w-full text-right bg-white rounded-2xl shadow-md p-6 border-2 transition-all duration-200 cursor-pointer transform hover:-translate-y-1 hover:shadow-lg ${
                    isSelected
                      ? "border-[#0284C7] ring-1 ring-[#0284C7]"
                      : "border-transparent hover:border-[#0284C7]"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="bg-sky-50 p-3 rounded-xl mb-4 inline-flex">
                      <Icon className="text-[#0284C7] w-8 h-8" />
                    </div>
                    {isSelected && (
                      <div className="bg-[#0284C7] text-white p-1 rounded-full">
                        <CheckCircle className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-gray-950 mb-1">{service.name}</h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-1">{service.desc}</p>
                  <div className="border-t border-gray-100 pt-3 mt-2 space-y-1.5 text-right">
                    <div className="text-sm">
                      <span className="font-semibold text-[#F97316]">السعر: </span>
                      <span className="text-gray-500 italic font-medium">{service.price}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      <span className="font-semibold text-gray-700">الوقت: </span>
                      <span>{service.duration}</span>
                    </div>
                    <div className="text-[10px] text-gray-400">
                      <span className="font-medium">الموعد: </span>
                      <span>يُحدد لاحقًا بعد الاختيار</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Category level: Escort and Companion */}
        <div className="mb-12" id="escort-section">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-2xl">🧑‍⚕️</span>
            <h2 className="text-xl font-bold text-gray-800">مرافقة ورعاية</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {accompanimentServices.map((service) => {
              const Icon = service.icon;
              const isSelected = selectedService === service.id;
              return (
                <button
                  key={service.id}
                  id={`service-card-${service.id}`}
                  onClick={() => handleServiceSelect(service.id)}
                  className={`w-full text-right bg-white rounded-2xl shadow-md p-6 border-2 transition-all duration-200 cursor-pointer transform hover:-translate-y-1 hover:shadow-lg ${
                    isSelected
                      ? "border-[#0284C7] ring-1 ring-[#0284C7]"
                      : "border-transparent hover:border-[#0284C7]"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="bg-sky-50 p-3 rounded-xl mb-4 inline-flex">
                      <Icon className="text-[#0284C7] w-8 h-8" />
                    </div>
                    {isSelected && (
                      <div className="bg-[#0284C7] text-white p-1 rounded-full">
                        <CheckCircle className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-gray-950 mb-1">{service.name}</h3>
                  <p className="text-gray-500 text-sm mb-4 line-clamp-1">{service.desc}</p>
                  <div className="border-t border-gray-100 pt-3 mt-2 space-y-1.5 text-right">
                    <div className="text-sm">
                      <span className="font-semibold text-[#F97316]">السعر: </span>
                      <span className="text-gray-500 italic font-medium">{service.price}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      <span className="font-semibold text-gray-700">الوقت: </span>
                      <span>{service.duration}</span>
                    </div>
                    <div className="text-[10px] text-gray-400">
                      <span className="font-medium">الموعد: </span>
                      <span>يُحدد لاحقًا بعد الاختيار</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Flow Section (Shows only when any service is chosen) */}
        {selectedService && (
          <div
            id="sorting-question-container"
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center mt-12 transition-all duration-300 animate-in fade-in slide-in-from-bottom-5"
          >
            <div className="mb-4 inline-flex bg-sky-50 text-[#0284C7] px-4 py-1.5 rounded-full text-xs font-bold">
              لقد اخترت: {activeServiceObj?.name}
            </div>

            {!submitted ? (
              <>
                <h3 className="text-xl md:text-2xl font-bold text-gray-950 mb-8 mt-2">
                  هل الخدمة منزلية 🏠 أم خارج المنزل 🏥؟
                </h3>

                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center max-w-md mx-auto mb-8">
                  {/* Home Option */}
                  {(locationType === null || locationType === "home") && (
                    <button
                      id="option-home-btn"
                      onClick={() => setLocationType("home")}
                      className={`w-full py-4 px-6 rounded-2xl border-2 font-bold text-base transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 ${
                        locationType === "home"
                          ? "bg-[#0284C7] text-white border-[#0284C7] shadow-md shadow-sky-100 scale-105"
                          : "bg-white text-gray-700 border-gray-200 hover:border-[#0284C7] hover:text-[#0284C7]"
                      }`}
                    >
                      <span className="text-xl">🏠</span>
                      منزلية
                    </button>
                  )}

                  {/* Out of home Option */}
                  {(locationType === null || locationType === "out") && (
                    <button
                      id="option-out-btn"
                      onClick={() => setLocationType("out")}
                      className={`w-full py-4 px-6 rounded-2xl border-2 font-bold text-base transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 ${
                        locationType === "out"
                          ? "bg-[#0284C7] text-white border-[#0284C7] shadow-md shadow-sky-100 scale-105"
                          : "bg-white text-gray-700 border-gray-200 hover:border-[#0284C7] hover:text-[#0284C7]"
                      }`}
                    >
                      <span className="text-xl">🏥</span>
                      خارج المنزل
                    </button>
                  )}
                </div>

                {/* Reset selection option when one is selected */}
                {locationType && (
                  <button
                    onClick={() => setLocationType(null)}
                    className="text-sm font-medium text-gray-400 hover:text-gray-600 transition mb-6 block mx-auto underline underline-offset-4"
                  >
                    تغيير الاختيار
                  </button>
                )}

                {/* Continue Button */}
                {locationType && (
                  <button
                    id="continue-flow-btn"
                    onClick={() => setSubmitted(true)}
                    className="w-full sm:w-auto min-w-[200px] py-3.5 px-8 font-bold text-white rounded-xl bg-[#0284C7] hover:bg-sky-700 transition-all duration-200 shadow-md flex items-center justify-center gap-2 mx-auto animate-in fade-in zoom-in-95 cursor-pointer"
                  >
                    متابعة
                    <ArrowLeft className="w-5 h-5 mr-1" />
                  </button>
                )}
              </>
            ) : !formSubmitted ? (
              /* قسم بيانات الحالة والطلب */
              <PatientNursingDetailsForm
                initialDraft={{
                  patientName,
                  patientAge,
                  requestReason,
                  allergies,
                  notes,
                }}
                autoBeneficiaryName={autoBeneficiaryName}
                onSyncDraft={handleSyncDraft}
                onContinue={handlePatientFormContinue}
                onBack={handlePatientFormBack}
              />
            ) : (
              (() => {
                const caregivers = [
                  {
                    id: "ahmed",
                    name: "أحمد جلابي",
                    title: "ممرض معتمد",
                    rating: 4.9,
                    completed: "120 خدمة منجزة",
                    distance: 1.5,
                    available: true,
                    price: "يحدد مقدم الخدمة",
                    time: "حسب الاتفاق",
                    avatarBg: "bg-[#0284C7] text-white",
                  },
                  {
                    id: "souad",
                    name: "سعاد بلقاسم",
                    title: "ممرضة ومرافقة",
                    rating: 4.7,
                    completed: "95 خدمة منجزة",
                    distance: 3.2,
                    available: true,
                    price: "يحدد مقدم الخدمة",
                    time: "حسب الاتفاق",
                    avatarBg: "bg-green-600 text-white",
                  },
                  {
                    id: "layla",
                    name: "ليلى معمري",
                    title: "مرافقة صحية",
                    rating: 4.6,
                    completed: "78 خدمة منجزة",
                    distance: 6.0,
                    available: false,
                    price: "يحدد مقدم الخدمة",
                    time: "حسب الاتفاق",
                    avatarBg: "bg-purple-600 text-white",
                  },
                ];

                const sortedCaregivers = [...caregivers].sort((a, b) => {
                  if (sortBy === "distance") {
                    return a.distance - b.distance;
                  } else {
                    return b.rating - a.rating;
                  }
                });

                return !orderConfirmed ? (
                  /* اسم القسم: "اختر مقدم الرعاية المناسب" */
                  <div
                    className="text-right py-4 animate-in fade-in duration-300"
                    id="caregivers-step-section"
                  >
                    <div className="mb-6 pb-2">
                      <h3 className="text-xl md:text-2xl font-bold text-gray-950 mb-1">
                        مقدمو الرعاية المتاحون
                      </h3>
                      <p className="text-sm text-gray-500 font-medium">
                        اختر الأنسب لك بناءً على التقييم والموقع
                      </p>
                    </div>

                    {/* خيارات الترتيب */}
                    <div className="flex items-center gap-3 justify-start mb-6" dir="rtl">
                      <button
                        type="button"
                        onClick={() => setSortBy("distance")}
                        className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer transition-all duration-200 ${
                          sortBy === "distance"
                            ? "bg-[#0284C7] text-white shadow-md"
                            : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <Navigation className="w-4 h-4 text-xs font-semibold" />
                        الأقرب إليّ
                      </button>
                      <button
                        type="button"
                        onClick={() => setSortBy("rating")}
                        className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 cursor-pointer transition-all duration-200 ${
                          sortBy === "rating"
                            ? "bg-[#0284C7] text-white shadow-md"
                            : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-50"
                        }`}
                      >
                        <Star className={`w-4 h-4 ${sortBy === "rating" ? "fill-white" : ""}`} />
                        الأعلى تقييماً
                      </button>
                    </div>

                    {/* قائمة المرافقين */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 text-right">
                      {sortedCaregivers.map((provider) => (
                        <div
                          key={provider.id}
                          className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 flex flex-col justify-between"
                        >
                          <div>
                            {/* الأيقونة المستديرة في الأعلى */}
                            <div className="flex items-center justify-between mb-4">
                              <div
                                className={`w-12 h-12 rounded-full flex items-center justify-center ${provider.avatarBg}`}
                              >
                                <User className="w-6 h-6" />
                              </div>
                              <div className="flex items-center gap-1.5 text-xs font-semibold">
                                <span
                                  className={`w-2.5 h-2.5 rounded-full ${
                                    provider.available
                                      ? "bg-green-500 animate-pulse"
                                      : "bg-yellow-500"
                                  }`}
                                ></span>
                                <span
                                  className={
                                    provider.available ? "text-green-600" : "text-yellow-600"
                                  }
                                >
                                  {provider.available ? "متاح الآن" : "مشغولة حالياً (موعد لاحق)"}
                                </span>
                              </div>
                            </div>

                            {/* الاسم والتخصص */}
                            <h4 className="font-bold text-lg text-gray-950 mb-1">
                              {provider.name}
                            </h4>
                            <p className="text-gray-500 text-sm mb-3 font-medium">
                              {provider.title}
                            </p>

                            {/* التقييم والمسافة */}
                            <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                              <span className="flex items-center gap-1">
                                <span className="text-yellow-400 font-bold">⭐</span>
                                <span className="font-bold text-gray-900">{provider.rating}</span>
                              </span>
                              <span className="flex items-center gap-1 text-gray-400">
                                <span>📍</span>
                                <span className="font-semibold text-gray-700">
                                  {provider.distance} كم
                                </span>
                              </span>
                            </div>

                            {/* عدد الخدمات المكتملة */}
                            <p className="text-xs font-semibold text-green-600 mb-4">
                              {provider.completed}
                            </p>

                            {/* السعر والوقت */}
                            <div className="border-t border-gray-100 pt-3 mt-3 space-y-1.5 text-xs">
                              <div>
                                <span className="font-semibold text-[#F97316]">السعر:</span>{" "}
                                <span className="text-gray-500 font-medium italic">
                                  {provider.price}
                                </span>
                              </div>
                              <div>
                                <span className="font-semibold text-gray-500">الوقت:</span>{" "}
                                <span className="text-gray-500 font-medium">{provider.time}</span>
                              </div>
                            </div>
                          </div>

                          {/* زر طلب الخدمة في الأسفل */}
                          <button
                            type="button"
                            disabled={!provider.available}
                            onClick={() => {
                              setSelectedProvider(provider);
                              setOrderConfirmed(true);

                              const bookingId = Date.now();
                              const dateStr = new Date().toLocaleDateString("ar-EG");
                              const timeStr = new Date().toLocaleTimeString("ar-EG", {
                                hour: "2-digit",
                                minute: "2-digit",
                              });

                              const specialistId =
                                provider.id === "ahmed"
                                  ? 103
                                  : provider.id === "souad"
                                    ? 22
                                    : provider.id === "layla"
                                      ? 23
                                      : 103;

                              const newBooking = {
                                bookingId: bookingId,
                                specialistId: specialistId,
                                specialistName: provider.name,
                                patientName: patientName.trim(),
                                patientId: "patient-101",
                                status: "pending",
                                date: dateStr,
                                time: timeStr,
                                selectedDate: dateStr,
                                selectedTime: timeStr,
                                serviceType: activeServiceObj?.name || "تمريض ومرافقة",
                                requestedService: activeServiceObj?.name || "تمريض ومرافقة",
                                specialty: "تمريض ومرافقة",
                                service: "care",
                                isHomeVisit: locationType === "home",
                                visitType:
                                  locationType === "home"
                                    ? "زيارة منزلية 🏠"
                                    : "زيارة خارج المنزل 🏥",
                                serviceCategory: "nursing",
                              };

                              // Write to allBookings
                              try {
                                const stored = localStorage.getItem("allBookings");
                                const currentList = stored ? JSON.parse(stored) : [];
                                currentList.unshift(newBooking);
                                localStorage.setItem("allBookings", JSON.stringify(currentList));
                              } catch (e) {
                                console.error("Error saving allBookings:", e);
                              }

                              // Write to takafol_requests
                              const newRequest = {
                                id: bookingId,
                                bookingId: bookingId,
                                patientName: patientName.trim(),
                                patientId: "patient-101",
                                specialistId: specialistId,
                                specialistName: provider.name,
                                serviceType: activeServiceObj?.name || "تمريض ومرافقة",
                                requestedService: activeServiceObj?.name || "تمريض ومرافقة",
                                specialty: "تمريض ومرافقة",
                                status: "pending",
                                date: dateStr,
                                time: timeStr,
                                selectedDate: dateStr,
                                selectedTime: timeStr,
                                timestamp: bookingId,
                                isHomeVisit: locationType === "home",
                                visitType:
                                  locationType === "home"
                                    ? "زيارة منزلية 🏠"
                                    : "زيارة خارج المنزل 🏥",
                                serviceCategory: "nursing",
                              };

                              try {
                                const storedReqs = localStorage.getItem("takafol_requests");
                                const currentReqs = storedReqs ? JSON.parse(storedReqs) : [];
                                currentReqs.unshift(newRequest);
                                localStorage.setItem(
                                  "takafol_requests",
                                  JSON.stringify(currentReqs),
                                );
                              } catch (e) {
                                console.error("Error saving takafol_requests:", e);
                              }

                              setCurrentBookingId(bookingId);
                              setBookingStatus("pending");
                              setActiveStep(1);
                            }}
                            className={`w-full mt-6 py-3 px-4 font-bold rounded-xl transition duration-200 text-sm ${
                              provider.available
                                ? "bg-[#0284C7] hover:bg-sky-700 text-white cursor-pointer shadow-sm shadow-sky-50"
                                : "bg-gray-100 text-gray-400 cursor-not-allowed"
                            }`}
                          >
                            طلب الخدمة
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* زرا التنقل */}
                    <div className="flex justify-start pt-4 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => setFormSubmitted(false)}
                        className="py-3 px-8 font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition duration-200 cursor-pointer text-center flex items-center justify-center gap-2"
                      >
                        <ArrowLeft className="w-4 h-4 rotate-180" />
                        رجوع
                      </button>
                    </div>
                  </div>
                ) : (
                  /* شريط حالة الطلب المباشر والمتابعة */
                  <div
                    className="py-8 animate-in zoom-in-95 animate-out fade-out"
                    id="order-status-step-section"
                  >
                    <div className="text-center max-w-xl mx-auto mb-8">
                      <div
                        className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border ${
                          bookingStatus === "rejected"
                            ? "bg-rose-50 text-rose-500 border-rose-100"
                            : bookingStatus === "accepted"
                              ? "bg-emerald-50 text-emerald-500 border-emerald-100"
                              : "bg-sky-50 text-[#0284C7] border-sky-100"
                        }`}
                      >
                        {bookingStatus === "rejected" ? (
                          <span className="text-2xl">❌</span>
                        ) : (
                          <CheckCircle
                            className={`w-8 h-8 ${bookingStatus === "accepted" ? "text-emerald-500" : "text-sky-500 animate-bounce"}`}
                          />
                        )}
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {bookingStatus === "rejected"
                          ? "تم رفض الطلب"
                          : bookingStatus === "accepted"
                            ? "تم قبول طلبك بنجاح!"
                            : "تم إرسال طلبك بنجاح!"}
                      </h3>
                      <p className="text-gray-500 text-sm">
                        {bookingStatus === "rejected"
                          ? "نعتذر منك، يمكنك تقديم طلب جديد واختيار مقدم رعاية آخر."
                          : "تم تعيين الطلب لمقدم الرعاية المختار بنجاح. تتبع حالة طلبك المباشر أدناه."}
                      </p>
                    </div>

                    {/* أزرار اختيار الخطوة لتجربة تفاعلية مذهلة */}
                    <div className="flex flex-wrap items-center justify-center gap-2 mb-6 bg-sky-50 border border-sky-100 p-3 rounded-2xl max-w-2xl mx-auto text-xs font-semibold">
                      <span className="text-sky-800">
                        تحديث حالة الطلب يدويًا (للمحاكاة السريعة):
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStep(0);
                          setShowMap(false);
                        }}
                        className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                          activeStep === 0
                            ? "bg-[#0284C7] text-white shadow"
                            : "bg-white text-gray-700 border hover:bg-gray-50"
                        }`}
                      >
                        ✅ تم إرسال الطلب
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStep(1);
                          setShowMap(false);
                        }}
                        className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                          activeStep === 1
                            ? "bg-[#0284C7] text-white shadow"
                            : "bg-white text-gray-700 border hover:bg-gray-50"
                        }`}
                      >
                        ⏳ بانتظار قبول مقدم الرعاية
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStep(2);
                          setShowMap(false);
                        }}
                        className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                          activeStep === 2
                            ? "bg-[#0284C7] text-white shadow"
                            : "bg-white text-gray-700 border hover:bg-gray-50"
                        }`}
                      >
                        🟢 تم القبول
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStep(3);
                          setShowMap(true);
                        }}
                        className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
                          activeStep === 3
                            ? "bg-[#0284C7] text-white shadow"
                            : "bg-white text-gray-700 border hover:bg-gray-50"
                        }`}
                      >
                        📍 في الطريق
                      </button>
                    </div>

                    {/* شريط حالة الطلب المرئي */}
                    <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100 text-right max-w-2xl mx-auto mb-8 space-y-6">
                      <h4 className="font-bold text-gray-900 text-lg border-b border-gray-100 pb-3 mb-4">
                        شريط حالة الطلب المباشر
                      </h4>

                      {bookingStatus === "pending" ? (
                        <div className="text-center py-10 flex flex-col items-center justify-center space-y-4">
                          <div className="w-16 h-16 bg-amber-50 text-amber-500 border border-amber-100 rounded-full flex items-center justify-center animate-pulse">
                            <Clock className="w-8 h-8 text-amber-500" />
                          </div>
                          <div className="space-y-2">
                            <h5 className="font-extrabold text-xl text-amber-700">
                              ⏳ قيد الانتظار
                            </h5>
                            <p className="text-sm text-gray-500 font-bold max-w-md mx-auto leading-relaxed">
                              بانتظار قبول طلبك من قبل المختص {selectedProvider?.name}. يمكنك متابعة
                              التحديثات هنا بمجرد قبول الطلب.
                            </p>
                          </div>
                        </div>
                      ) : bookingStatus === "rejected" ? (
                        <div className="text-center py-10 flex flex-col items-center justify-center space-y-4">
                          <div className="w-16 h-16 bg-rose-50 text-rose-500 border border-rose-100 rounded-full flex items-center justify-center">
                            <span className="text-3xl">❌</span>
                          </div>
                          <div className="space-y-2">
                            <h5 className="font-extrabold text-xl text-rose-700">تم رفض الطلب</h5>
                            <p className="text-sm text-gray-500 font-bold max-w-md mx-auto leading-relaxed">
                              نعتذر، لقد تم رفض طلبك من قبل المختص. يمكنك المحاولة مع مقدم رعاية
                              آخر.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <>
                          {/* الخطوات الأربعة المتتالية المطلوبة بدقة */}
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pb-4 border-b border-gray-100">
                            {/* الخطوة 1 */}
                            <div
                              onClick={() => setActiveStep(0)}
                              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                                activeStep >= 0
                                  ? "bg-green-50 border-green-200 text-green-800"
                                  : "bg-gray-50 border-gray-100 text-gray-400"
                              }`}
                            >
                              <div className="font-bold text-sm block mb-1">✅ تم إرسال الطلب</div>
                              <span className="text-[11px] text-gray-500 font-medium">
                                تم إرسال تفاصيل الحالة
                              </span>
                            </div>

                            {/* الخطوة 2 */}
                            <div
                              onClick={() => setActiveStep(1)}
                              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                                activeStep >= 1
                                  ? "bg-sky-50 border-sky-200 text-sky-800"
                                  : "bg-gray-50 border-gray-100 text-gray-400"
                              }`}
                            >
                              <div className="font-bold text-sm block mb-1">
                                ⏳ بانتظار قبول مقدم الرعاية
                              </div>
                              <span className="text-[11px] text-gray-500 font-medium">
                                جاري المراجعة مع {selectedProvider?.name}
                              </span>
                            </div>

                            {/* الخطوة 3 */}
                            <div
                              onClick={() => setActiveStep(2)}
                              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                                activeStep >= 2
                                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                                  : "bg-gray-50 border-gray-100 text-gray-400"
                              }`}
                            >
                              <div className="font-bold text-sm block mb-1">🟢 تم القبول</div>
                              <span className="text-[11px] text-gray-500 font-medium">
                                تم قبول الموعد وتأكيد التفاصيل
                              </span>
                            </div>

                            {/* الخطوة 4 */}
                            <div
                              onClick={() => setActiveStep(3)}
                              className={`p-3 rounded-xl border transition-all cursor-pointer ${
                                activeStep >= 3
                                  ? "bg-indigo-50 border-indigo-200 text-indigo-800"
                                  : "bg-gray-50 border-gray-100 text-gray-400"
                              }`}
                            >
                              <div className="font-bold text-sm block mb-1">📍 في الطريق</div>
                              <span className="text-[11px] text-gray-500 font-medium">
                                مقدم الخدمة متوجه إليك الآن
                              </span>
                            </div>
                          </div>

                          {/* الخطوات المتتالية مرئية بشكل تفصيلي */}
                          <div className="relative border-r-2 border-slate-100 mr-4 pr-6 space-y-8 pt-2">
                            {/* خطوة 1 */}
                            <div className="relative">
                              <span
                                className={`absolute -right-[31px] top-0.5 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold ${
                                  activeStep >= 0
                                    ? "bg-green-500 text-white"
                                    : "bg-gray-200 text-gray-400"
                                }`}
                              >
                                ✓
                              </span>
                              <div className="text-right">
                                <h5
                                  className={`font-bold text-sm ${activeStep >= 0 ? "text-green-600" : "text-gray-400"}`}
                                >
                                  تم إرسال الطلب بنجاح
                                </h5>
                                <p className="text-xs text-gray-400 mt-1">
                                  لقد قمنا بحفظ تفاصيل المرضى وبيانات الحالة بنجاح وإيصالها للنظام.
                                </p>
                              </div>
                            </div>

                            {/* خطوة 2 */}
                            <div className="relative">
                              <span
                                className={`absolute -right-[31px] top-0.5 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold ${
                                  activeStep === 1
                                    ? "bg-sky-500 text-white animate-pulse"
                                    : activeStep > 1
                                      ? "bg-green-500 text-white"
                                      : "bg-gray-200 text-gray-400"
                                }`}
                              >
                                {activeStep > 1 ? "✓" : "•"}
                              </span>
                              <div className="text-right">
                                <h5
                                  className={`font-bold text-sm ${activeStep >= 1 ? "text-sky-600" : "text-gray-400"}`}
                                >
                                  بانتظار قبول مقدم الرعاية
                                </h5>
                                <p className="text-xs text-gray-400 mt-1">
                                  يقوم حاليًا{" "}
                                  <span className="font-semibold text-gray-700">
                                    {selectedProvider?.name}
                                  </span>{" "}
                                  بمراجعة ملف الحالة والاهتمامات المطلوبة للبدء.
                                </p>
                              </div>
                            </div>

                            {/* خطوة 3 */}
                            <div className="relative">
                              <span
                                className={`absolute -right-[31px] top-0.5 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold ${
                                  activeStep === 2
                                    ? "bg-emerald-500 text-white animate-pulse"
                                    : activeStep > 2
                                      ? "bg-green-500 text-white"
                                      : "bg-gray-200 text-gray-400"
                                }`}
                              >
                                {activeStep > 2 ? "✓" : "•"}
                              </span>
                              <div className="text-right">
                                <h5
                                  className={`font-bold text-sm ${activeStep >= 2 ? "text-emerald-600" : "text-gray-400"}`}
                                >
                                  تم تمكين القبول بنجاح
                                </h5>
                                <p className="text-xs text-gray-400 mt-1">
                                  وافق مقدم الرعاية على الزيارة وتلبية الاحتياجات الطبية المطلوبة
                                  بالكامل.
                                </p>
                              </div>
                            </div>

                            {/* خطوة 4 */}
                            <div className="relative">
                              <span
                                className={`absolute -right-[31px] top-0.5 rounded-full w-5 h-5 flex items-center justify-center text-[10px] font-bold ${
                                  activeStep === 3
                                    ? "bg-indigo-500 text-white animate-bounce"
                                    : "bg-gray-200 text-gray-400"
                                }`}
                              >
                                •
                              </span>
                              <div className="text-right">
                                <h5
                                  className={`font-bold text-sm ${activeStep >= 3 ? "text-indigo-600 font-bold" : "text-gray-400"}`}
                                >
                                  في الطريق إليك الآن
                                </h5>
                                <p className="text-xs text-gray-400 mt-1">
                                  مقدم الرعاية في طريقه لتغطية الحالة الصحية بمسافة لا تزيد عن{" "}
                                  {selectedProvider?.distance} كم لتنفيذ المهام المطلوبة.
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* زر تتبع الرحلة */}
                          <div className="pt-4 border-t border-gray-100 flex justify-center">
                            <button
                              type="button"
                              onClick={() => setShowMap(!showMap)}
                              className={`px-6 py-3 font-bold rounded-xl text-sm transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                                showMap
                                  ? "bg-rose-100 text-rose-600 border border-rose-200"
                                  : "bg-[#0284C7] hover:bg-sky-700 text-white shadow-md shadow-sky-100"
                              }`}
                            >
                              <Navigation className={`w-4 h-4 ${showMap ? "rotate-95" : ""}`} />
                              {showMap
                                ? "إغلاق نافذة الخريطة"
                                : "تتبع الرحلة وعرض مكان مقدم الخدمة"}
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {/* الخريطة التفاعلية الفائقة الجمال عند الضغط على تتبع الرحلة */}
                    {showMap && (
                      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 max-w-2xl mx-auto mb-8 animate-in slide-in-from-top-4 duration-300">
                        <div className="flex items-center justify-between mb-4 border-b border-gray-50 pb-3 text-right">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            <h4 className="font-bold text-gray-900 text-base">
                              خريطة التتبع المباشرة للمزود
                            </h4>
                          </div>
                          <span className="text-xs font-semibold text-gray-500">
                            موقع المريض الحقيقي:{" "}
                            {locationType === "home" ? "المنزل" : "خارج المنزل"}
                          </span>
                        </div>

                        {/* تصميم الخريطة الرقمي المذهل باستخدام CSS */}
                        <div className="relative w-full h-64 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 flex items-center justify-center">
                          {/* خلفية الخريطة المزعومة (شوارع وشبكات) */}
                          <div className="absolute inset-0 opacity-15">
                            <div className="w-full h-full bg-[radial-gradient(#0025aa_1px,transparent_1px)] [background-size:24px_24px]"></div>
                            <div className="absolute top-1/2 left-0 w-full h-[3px] bg-slate-900"></div>
                            <div className="absolute top-0 left-1/3 w-[3px] h-full bg-slate-900"></div>
                            <div className="absolute top-4 left-1/4 w-[1px] h-full bg-slate-900 rotate-12"></div>
                            <div className="absolute bottom-12 right-1/4 w-full h-[1px] bg-slate-900 -rotate-45"></div>
                          </div>

                          {/* شبكة الطرق الوهمية */}
                          <svg
                            className="absolute inset-0 w-full h-full text-[#38bdf8] opacity-20 pointer-events-none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M 0,100 L 600,100 M 150,0 L 150,300 M 50,0 Q 200,120 400,280 M 0,220 C 200,220 300,150 600,250"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="5"
                              strokeDasharray="3,3"
                            />
                          </svg>

                          {/* مسار تتبع مخصص كخط مائي متألق */}
                          <svg
                            className="absolute inset-0 w-full h-full text-sky-500 opacity-60"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M 150,100 Q 260,130 380,200 L 450,180"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="4"
                              strokeDasharray="6,4"
                              className="animate-pulse"
                            />
                          </svg>

                          {/* نقطة المريض (المنزل) */}
                          <div className="absolute top-[180px] left-[450px] transform -translate-x-1/2 -translate-y-1/2 z-10 text-center">
                            <div className="relative">
                              <span className="absolute -top-1 -right-1 bg-blue-500 text-white rounded-full w-4 h-4 text-[9px] flex items-center justify-center font-bold">
                                أنتم
                              </span>
                              <div className="w-10 h-10 bg-blue-50 border-2 border-blue-500 rounded-full flex items-center justify-center shadow-lg">
                                <Home className="w-5 h-5 text-blue-600" />
                              </div>
                            </div>
                            <span className="text-[10px] bg-blue-600 text-white font-bold px-1.5 py-0.5 rounded shadow mt-1 inline-block">
                              موقع الإمداد
                            </span>
                          </div>

                          {/* نقطة مقدم الرعاية وهو متاح أو متحرك */}
                          <div className="absolute top-[100px] left-[150px] transform -translate-x-1/2 -translate-y-1/2 z-20 text-center">
                            <div className="relative">
                              <span className="absolute inset-0 rounded-full bg-emerald-400 pl-4 pr-4 py-4 animate-ping opacity-75"></span>
                              <div
                                className={`w-12 h-12 rounded-full border-2 border-[#0284C7] flex items-center justify-center shadow-2xl relative bg-white ${selectedProvider?.avatarBg}`}
                              >
                                <User className="w-6 h-6 text-white" />
                              </div>
                            </div>
                            <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded shadow mt-1.5 inline-block whitespace-nowrap animate-pulse">
                              {selectedProvider?.name} (📍)
                            </span>
                          </div>

                          {/* معلومات مباشرة إضافية على الخريطة */}
                          <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur shadow-md border border-gray-100 rounded-xl p-3 text-right text-xs space-y-1 z-30 max-w-sm">
                            <div className="font-bold text-gray-900">حالة رحلة مقدم الخدمة:</div>
                            <div className="text-gray-500 leading-normal font-medium">
                              • يبعد عنك حوالي{" "}
                              <span className="text-emerald-600 font-bold">
                                {(selectedProvider?.distance || 1.5) / 2} كم
                              </span>
                              <br />• وقت الوصول المتوقع:{" "}
                              <span className="text-[#0284C7] font-bold">6 دقائق</span>
                              <br />• وسيلة التنقل: مرافقة مباشرة بواسطة سيارة مخصصة لطلب "تكفل"
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* تفاصيل الخدمة الملخصة */}
                    <div className="bg-sky-50 border border-sky-100 rounded-2xl p-6 text-right max-w-2xl mx-auto mb-8 space-y-3">
                      <h4 className="font-bold text-[#0284C7] text-base mb-2 border-b border-sky-100 pb-2 flex items-center justify-between">
                        <span>ملخص الطلب والحالة:</span>
                        <span className="text-xs bg-sky-100 px-2.5 py-1 rounded-lg font-bold text-[#0284C7]">
                          {activeServiceObj?.name}
                        </span>
                      </h4>
                      <p className="text-sm text-gray-700">
                        <strong>مقدم الرعاية المختار:</strong> {selectedProvider?.name} (
                        {selectedProvider?.title})
                      </p>
                      <p className="text-sm text-gray-700">
                        <strong>اسم المريض:</strong> {patientName}
                      </p>
                      <p className="text-sm text-gray-700">
                        <strong>العمر:</strong> {patientAge}
                      </p>
                      <p className="text-sm text-gray-700">
                        <strong>سبب الطلب الأساسي:</strong> {requestReason}
                      </p>
                      {allergies && (
                        <p className="text-sm text-gray-700">
                          <strong>الحساسية:</strong> {allergies}
                        </p>
                      )}
                      {notes && (
                        <p className="text-sm text-gray-700">
                          <strong>ملاحظات المريض:</strong> {notes}
                        </p>
                      )}
                    </div>

                    {(!bookingStatus || bookingStatus === "pending") && (
                      <div className="flex flex-wrap justify-center gap-4">
                        <button
                          type="button"
                          onClick={() => {
                            setOrderConfirmed(false);
                          }}
                          className="py-2.5 px-6 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition text-sm font-bold cursor-pointer"
                        >
                          تعديل مقدم الرعاية
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedService(null);
                            setLocationType(null);
                            setSubmitted(false);
                            setFormSubmitted(false);
                            setSelectedProvider(null);
                            setOrderConfirmed(false);
                            const nextAccountName = getLoggedInBeneficiaryName();
                            setAutoBeneficiaryName(nextAccountName);
                            setPatientName(nextAccountName);
                            setPatientAge("");
                            setRequestReason("");
                            setAllergies("");
                            setNotes("");
                            setCurrentBookingId(null);
                            setBookingStatus("pending");
                            setActiveStep(1);
                          }}
                          className="py-2.5 px-6 rounded-xl bg-[#0284C7] text-white hover:bg-sky-700 transition text-sm font-bold cursor-pointer"
                        >
                          بدء طلب خدمة جديدة 🏠
                        </button>
                      </div>
                    )}

                    {bookingStatus === "accepted" && (
                      <div className="flex flex-col items-center gap-3 w-full">
                        <button
                          type="button"
                          onClick={() => {
                            setShowMap((prev) => !prev);
                            if (!showMap) {
                              setTimeout(() => {
                                const mapEl = document.getElementById("nursing-live-map");
                                if (mapEl) {
                                  mapEl.scrollIntoView({ behavior: "smooth" });
                                }
                              }, 100);
                            }
                          }}
                          className="w-full sm:w-auto py-2.5 px-8 rounded-xl bg-[#0284C7] text-white hover:bg-sky-700 transition text-sm font-bold cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-sky-100 animate-pulse"
                        >
                          <Navigation className={`w-4 h-4 ${showMap ? "rotate-95" : ""}`} />
                          {showMap ? "إغلاق الخريطة 🗺️" : "تتبع الرحلة 📍"}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (currentBookingId) {
                              const cancelBooking = (key: string) => {
                                const stored = localStorage.getItem(key);
                                if (stored) {
                                  try {
                                    const parsed = JSON.parse(stored);
                                    if (Array.isArray(parsed)) {
                                      const updated = parsed.map((b: any) => {
                                        const id = b.bookingId || b.id;
                                        if (String(id) === String(currentBookingId)) {
                                          return { ...b, status: "cancelled" };
                                        }
                                        return b;
                                      });
                                      localStorage.setItem(key, JSON.stringify(updated));
                                    }
                                  } catch (e) {
                                    console.error(e);
                                  }
                                }
                              };
                              cancelBooking("allBookings");
                              cancelBooking("takafol_requests");
                              cancelBooking("pendingBookings");
                            }
                            setSelectedService(null);
                            setLocationType(null);
                            setSubmitted(false);
                            setFormSubmitted(false);
                            setSelectedProvider(null);
                            setOrderConfirmed(false);
                            const nextAccountName = getLoggedInBeneficiaryName();
                            setAutoBeneficiaryName(nextAccountName);
                            setPatientName(nextAccountName);
                            setPatientAge("");
                            setRequestReason("");
                            setAllergies("");
                            setNotes("");
                            setCurrentBookingId(null);
                            setBookingStatus("pending");
                            setActiveStep(1);
                          }}
                          className="py-1.5 px-4 text-xs font-bold text-rose-600 hover:text-rose-800 hover:bg-rose-50 transition rounded-lg cursor-pointer border border-rose-100"
                        >
                          ❌ إلغاء الطلب
                        </button>
                      </div>
                    )}

                    {bookingStatus === "rejected" && (
                      <div className="flex flex-col items-center gap-4 w-full">
                        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-center text-sm font-semibold max-w-md">
                          ⚠️ تم رفض الطلب. يمكنك المحاولة مع مقدم رعاية آخر.
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedService(null);
                            setLocationType(null);
                            setSubmitted(false);
                            setFormSubmitted(false);
                            setSelectedProvider(null);
                            setOrderConfirmed(false);
                            const nextAccountName = getLoggedInBeneficiaryName();
                            setAutoBeneficiaryName(nextAccountName);
                            setPatientName(nextAccountName);
                            setPatientAge("");
                            setRequestReason("");
                            setAllergies("");
                            setNotes("");
                            setCurrentBookingId(null);
                            setBookingStatus("pending");
                            setActiveStep(1);
                          }}
                          className="py-2.5 px-6 rounded-xl bg-[#0284C7] text-white hover:bg-sky-700 transition text-sm font-bold cursor-pointer"
                        >
                          طلب خدمة جديدة 🏠
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (isEmbedded) {
    return content;
  }

  return <PageShell>{content}</PageShell>;
}
