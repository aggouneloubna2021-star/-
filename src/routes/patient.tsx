import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Calendar,
  Camera,
  Play,
  X,
  ArrowRight,
  Video,
  VideoOff,
  Bell,
  Dumbbell,
  Mic,
  MicOff,
  Phone,
  Star,
  Sparkles,
  Home,
  Smile,
  MessageSquare,
  BarChart,
  User,
  Clock,
  ChevronRight,
  Glasses,
  Paperclip,
  Syringe,
  Activity,
  Hospital,
  Users,
  HeartPulse,
  Baby,
  AlertCircle,
  FileText,
  ArrowLeft,
  PlusCircle,
  ChevronDown,
  ChevronUp,
  Inbox,
} from "lucide-react";
import { useState, useEffect, useRef, memo, useCallback, useMemo } from "react";
import { LOCAL_SPECIALISTS } from "./search";
import { ExerciseVideoPlayer } from "../components/ExerciseVideoPlayer";
import {
  BeneficiaryAccountInfo,
  BeneficiaryType,
  ChildProfile,
  filterRequestsForPatientSpace,
  getChildProfilesForGuardian,
  getLoggedInBeneficiaryAccount,
  getLoggedInBeneficiaryName,
} from "@/lib/user-session";

const userRole = "patient";

export const Route = createFileRoute("/patient")({
  head: () => ({ meta: [{ title: "مساحة المريض — تكفل" }] }),
  component: PatientPage,
});

interface SentExercise {
  id: number;
  name: string;
  category: string;
  description: string;
  duration?: string;
  level?: string;
  icon?: string;
  bg?: string;
  serviceCategory?: string;
}

interface RequestItem {
  id: number;
  bookingId?: number;
  patientId: string;
  patientName: string;
  beneficiaryType?: BeneficiaryType;
  patientAge?: string;
  childName?: string;
  childAge?: string;
  childProfileId?: string;
  accountEmail?: string;
  guardianEmail?: string;
  guardianName?: string;
  specialistId: number;
  specialistName: string;
  serviceType: string;
  requestedService?: string;
  specialty?: string;
  service?: string;
  date: string;
  time: string;
  selectedDate?: string;
  selectedTime?: string;
  visitType?: string;
  isHomeVisit?: boolean;
  status: string;
  serviceCategory?: string;
  notes?: string;
  rejectionReason?: string;
  rejectionDate?: string;
  rejectionMessage?: string;
}

interface CareBooking {
  bookingId: number;
  specialistId: number;
  specialistName: string;
  patientName: string;
  patientId: string;
  beneficiaryType?: BeneficiaryType;
  patientAge?: string;
  childName?: string;
  childAge?: string;
  childProfileId?: string;
  accountEmail?: string;
  guardianEmail?: string;
  guardianName?: string;
  status: string;
  date?: string;
  time?: string;
  selectedDate?: string;
  selectedTime?: string;
  serviceType?: string;
  service?: string;
  isHomeVisit?: boolean;
}

const SessionCountdownDisplay = memo(function SessionCountdownDisplay({
  sessionMode,
  className,
}: {
  sessionMode: "future" | "ready" | "none";
  className: string;
}) {
  const [countdownSeconds, setCountdownSeconds] = useState(() =>
    sessionMode === "ready" ? 270 : 8130,
  );

  useEffect(() => {
    if (sessionMode === "future") {
      setCountdownSeconds(8130);
    } else if (sessionMode === "ready") {
      setCountdownSeconds(270);
    }
  }, [sessionMode]);

  useEffect(() => {
    if (sessionMode === "none") return;
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionMode]);

  const hours = Math.floor(countdownSeconds / 3600);
  const minutes = Math.floor((countdownSeconds % 3600) / 60);
  const seconds = countdownSeconds % 60;
  const formatNumber = (num: number) => num.toString().padStart(2, "0");

  return (
    <div className={className}>
      {formatNumber(hours)}:{formatNumber(minutes)}:{formatNumber(seconds)}
    </div>
  );
});

const SessionReadyStatusButton = memo(function SessionReadyStatusButton({
  sessionMode,
  onEnterCall,
  buttonClassName,
}: {
  sessionMode: "future" | "ready" | "none";
  onEnterCall: () => void;
  buttonClassName: string;
}) {
  const [countdownSeconds, setCountdownSeconds] = useState(() =>
    sessionMode === "ready" ? 270 : 8130,
  );

  useEffect(() => {
    if (sessionMode === "future") {
      setCountdownSeconds(8130);
    } else if (sessionMode === "ready") {
      setCountdownSeconds(270);
    }
  }, [sessionMode]);

  useEffect(() => {
    if (sessionMode === "none" || countdownSeconds <= 300) return;
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionMode, countdownSeconds]);

  if (sessionMode !== "none" && countdownSeconds <= 300) {
    return (
      <button onClick={onEnterCall} className={buttonClassName}>
        <Video className="h-4 w-4" />
        <span>دخول الجلسة الآن ⚡</span>
      </button>
    );
  }

  return (
    <div className="text-center p-4 bg-slate-50 rounded-2xl border text-slate-700 text-xs font-black">
      الموعد يقترب... استعد!
    </div>
  );
});

interface PatientNursingFormPayload {
  patientName: string;
  patientAge: string;
  requestReason: string;
  allergies: string;
  notes: string;
}

const PatientNursingBookingForm = memo(function PatientNursingBookingForm({
  serviceName,
  autoBeneficiaryName,
  onCancel,
  onConfirm,
}: {
  serviceName: string;
  autoBeneficiaryName: string;
  onCancel: () => void;
  onConfirm: (payload: PatientNursingFormPayload) => void;
}) {
  const [newPatientName, setNewPatientName] = useState(autoBeneficiaryName);
  const [newPatientAge, setNewPatientAge] = useState("");
  const [newRequestReason, setNewRequestReason] = useState("");
  const [newAllergies, setNewAllergies] = useState("");
  const [newNotes, setNewNotes] = useState("");
  const [nursingFormError, setNursingFormError] = useState<string | null>(null);

  const isAutoFetched = Boolean(autoBeneficiaryName);

  useEffect(() => {
    if (autoBeneficiaryName) {
      setNewPatientName(autoBeneficiaryName);
    }
  }, [autoBeneficiaryName]);

  const handleSubmit = () => {
    if (!newPatientName.trim() || !newPatientAge.trim() || !newRequestReason.trim()) {
      setNursingFormError("يرجى ملء جميع الحقول المطلوبة (*)");
      return;
    }
    setNursingFormError(null);
    onConfirm({
      patientName: newPatientName.trim(),
      patientAge: newPatientAge.trim(),
      requestReason: newRequestReason.trim(),
      allergies: newAllergies.trim(),
      notes: newNotes.trim(),
    });
  };

  return (
    <div className="space-y-4 text-right animate-in fade-in duration-300">
      <div className="flex items-center justify-between border-b pb-3 border-slate-100">
        <div>
          <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-black">
            الخدمة المختارة: {serviceName}
          </span>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
          تغيير الخدمة
        </button>
      </div>

      <div className="space-y-4">
        <h4 className="text-sm font-black text-slate-800">بيانات المريض والطلب:</h4>

        {nursingFormError && (
          <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs font-bold text-right border border-red-100 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{nursingFormError}</span>
          </div>
        )}

        {/* Patient Name */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-slate-700">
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
              value={newPatientName}
              onChange={isAutoFetched ? undefined : (e) => setNewPatientName(e.target.value)}
              placeholder="الاسم الكامل للمريض"
              className={
                isAutoFetched
                  ? "w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 bg-slate-100/80 text-xs font-extrabold text-slate-600 transition-colors cursor-not-allowed select-none"
                  : "w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs font-medium text-slate-900 transition-colors bg-slate-50/50"
              }
            />
            <User className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-405 w-4 h-4 pointer-events-none" />
          </div>
        </div>

        {/* Patient Age */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-slate-700">
            العمر <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="text"
              required
              value={newPatientAge}
              onChange={(e) => setNewPatientAge(e.target.value)}
              placeholder="عمر المريض (مثال: 65 سنة)"
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs font-medium text-slate-900 transition-colors bg-slate-50/50"
            />
            <Calendar className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
          </div>
        </div>

        {/* Reason for Request */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-slate-700">
            سبب الطلب / شكوى المريض المباشرة <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <textarea
              required
              rows={3}
              value={newRequestReason}
              onChange={(e) => setNewRequestReason(e.target.value)}
              placeholder="مثال: بحاجة لغيار جروح يومي بعد عملية جراحية..."
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs font-medium text-slate-900 transition-colors bg-slate-50/50 resize-none"
            />
            <FileText className="absolute right-3.5 top-3 text-slate-400 w-4 h-4 pointer-events-none" />
          </div>
        </div>

        {/* Allergies */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-slate-700">
            هل توجد أي حساسية معروفة لدى المريض؟{" "}
            <span className="text-slate-400 font-normal">(اختياري)</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={newAllergies}
              onChange={(e) => setNewAllergies(e.target.value)}
              placeholder="مثال: حساسية من البنسلين، لا توجد..."
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs font-medium text-slate-900 transition-colors bg-slate-50/50"
            />
            <AlertCircle className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none" />
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-slate-700">
            ملاحظات إضافية لمقدم الخدمة{" "}
            <span className="text-slate-400 font-normal">(اختياري)</span>
          </label>
          <div className="relative">
            <textarea
              rows={2}
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="أي توجيهات أو تفاصيل أخرى تود مشاركتها..."
              className="w-full pl-4 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs font-medium text-slate-900 transition-colors bg-slate-50/50 resize-none"
            />
            <MessageSquare className="absolute right-3.5 top-3 text-slate-400 w-4 h-4 pointer-events-none" />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={handleSubmit}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all shadow-sm cursor-pointer text-center"
          >
            تأكيد وإرسال الطلب
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-xl text-xs transition-all cursor-pointer text-center"
          >
            إلغاء
          </button>
        </div>
      </div>
    </div>
  );
});

const PatientChatModal = memo(function PatientChatModal({ onClose }: { onClose: () => void }) {
  const [chatMessage, setChatMessage] = useState("");
  const [chatList, setChatList] = useState([
    {
      id: 1,
      sender: "doctor",
      text: "أهلاً بك، هل اطلعت على تمرين التكرار الصوتي لهذا الأسبوع؟",
      time: "09:30 ص",
    },
    {
      id: 2,
      sender: "patient",
      text: "نعم يا دكتورة، قمنا بالتمرن مرتين والنتائج ممتازة جداً.",
      time: "10:15 ص",
    },
  ]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    setChatList((prev) => [
      ...prev,
      { id: Date.now(), sender: "patient", text: chatMessage, time: "الآن" },
    ]);
    setChatMessage("");
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden max-h-[500px] border border-slate-200">
        {/* Modal Header */}
        <div className="bg-[#3B82F6] p-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sm">
              👩‍⚕️
            </span>
            <div>
              <h4 className="text-xs font-black">أ. أمينة بوقرة</h4>
              <span className="text-[9px] text-emerald-350 flex items-center gap-1 font-bold">
                ● متصل الآن
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl hover:bg-white/10 text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50 text-xs">
          {chatList.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === "patient" ? "justify-start" : "justify-end"}`}
            >
              <div
                className={`p-3 rounded-2xl max-w-[80%] space-y-1 ${
                  msg.sender === "patient"
                    ? "bg-[#3B82F6] text-white rounded-br-none"
                    : "bg-white text-slate-800 border rounded-bl-none shadow-sm"
                }`}
              >
                <p className="font-semibold leading-relaxed">{msg.text}</p>
                <span className="block text-[8px] text-right opacity-65 font-mono">{msg.time}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input form */}
        <form onSubmit={handleSendMessage} className="p-3 border-t flex gap-2">
          <input
            type="text"
            value={chatMessage}
            onChange={(e) => setChatMessage(e.target.value)}
            placeholder="اكتب رسالتك هنا للمختص..."
            className="flex-1 border rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white px-4 rounded-xl text-xs font-black transition-all cursor-pointer"
          >
            إرسال
          </button>
        </form>
      </div>
    </div>
  );
});

function PatientPage() {
  const navigate = useNavigate();

  // Load and sync requests from localStorage
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const myRequests = requests.filter((r) => r.patientId === "patient-101");
  const [sentExercise, setSentExercise] = useState<SentExercise | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [notifications, setNotifications] = useState<any[]>([]);

  const lastRequestsRawRef = useRef<string | null>(null);
  const lastExerciseRawRef = useRef<string | null>(null);
  const lastNotifsRawRef = useRef<string | null>(null);
  const lastBookingsRawRef = useRef<string | null>(null);
  const lastChildProfilesRawRef = useRef<string | null>(null);

  useEffect(() => {
    const loadRequests = () => {
      const stored = localStorage.getItem("takafol_requests");
      if (stored === lastRequestsRawRef.current) return;
      lastRequestsRawRef.current = stored;
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            const seenIds = new Set<string>();
            const seenContent = new Set<string>();
            const deduped: RequestItem[] = [];
            for (const req of parsed) {
              const bId = req.bookingId ? String(req.bookingId) : "";
              const rId = req.id ? String(req.id) : "";
              if (bId && seenIds.has(`bid:${bId}`)) continue;
              if (rId && seenIds.has(`rid:${rId}`)) continue;

              const spec = (req.specialistName || String(req.specialistId || ""))
                .trim()
                .toLowerCase();
              const service = (req.serviceType || req.requestedService || "").trim().toLowerCase();
              const date = (req.date || req.selectedDate || "").trim();
              const time = (req.time || req.selectedTime || "").trim();
              const patient = (req.patientName || "").trim().toLowerCase();
              const contentKey = `${patient}|${spec}|${service}|${date}|${time}`;
              if (contentKey.length > 5 && seenContent.has(contentKey)) continue;

              if (bId) seenIds.add(`bid:${bId}`);
              if (rId) seenIds.add(`rid:${rId}`);
              if (contentKey.length > 5) seenContent.add(contentKey);
              deduped.push(req);
            }
            if (deduped.length !== parsed.length) {
              const serialized = JSON.stringify(deduped);
              lastRequestsRawRef.current = serialized;
              localStorage.setItem("takafol_requests", serialized);
            }
            setRequests(deduped);
          }
        } catch (e) {
          console.error(e);
        }
      }
    };

    const loadSentExercise = () => {
      const stored = localStorage.getItem("sentExercise");
      if (stored === lastExerciseRawRef.current) return;
      lastExerciseRawRef.current = stored;
      if (stored) {
        try {
          setSentExercise(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      } else {
        setSentExercise(null);
      }
    };

    const loadNotifications = () => {
      const stored = localStorage.getItem("patientNotifications");
      if (stored === lastNotifsRawRef.current) return;
      lastNotifsRawRef.current = stored;
      if (stored) {
        try {
          setNotifications(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      } else {
        setNotifications([]);
      }
    };

    const loadProfile = () => {
      const account = getLoggedInBeneficiaryAccount();
      setBeneficiaryAccount(account);
      setAutoBeneficiaryName(account?.fullName || getLoggedInBeneficiaryName());
      const rawProfiles = localStorage.getItem("takafol_child_profiles");
      const cacheKey = `${account?.email || ""}::${rawProfiles || ""}`;
      if (cacheKey !== lastChildProfilesRawRef.current) {
        lastChildProfilesRawRef.current = cacheKey;
        setChildProfiles(getChildProfilesForGuardian(account?.email));
      }
    };

    loadRequests();
    loadSentExercise();
    loadNotifications();
    loadProfile();
    const interval = setInterval(() => {
      loadRequests();
      loadSentExercise();
      loadNotifications();
      loadProfile();
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const markAllNotificationsAsRead = () => {
    try {
      const stored = localStorage.getItem("patientNotifications");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const updated = parsed.map((n) => ({ ...n, isRead: true }));
          localStorage.setItem("patientNotifications", JSON.stringify(updated));
          setNotifications(updated);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCancelBooking = (bookingId: number) => {
    try {
      const storedReqs = localStorage.getItem("takafol_requests");
      if (storedReqs) {
        const parsed = JSON.parse(storedReqs);
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const updated = parsed.map((r: any) => {
            if (r.id === bookingId || r.bookingId === bookingId) {
              return { ...r, status: "canceled" };
            }
            return r;
          });
          localStorage.setItem("takafol_requests", JSON.stringify(updated));
          setRequests(updated);
        }
      }

      const storedBookings = localStorage.getItem("allBookings");
      if (storedBookings) {
        const parsed = JSON.parse(storedBookings);
        if (Array.isArray(parsed)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const updated = parsed.map((b: any) => {
            if (b.bookingId === bookingId || b.id === bookingId) {
              return { ...b, status: "canceled" };
            }
            return b;
          });
          localStorage.setItem("allBookings", JSON.stringify(updated));
        }
      }

      const storedNotifs = localStorage.getItem("patientNotifications");
      const currentNotifs = storedNotifs ? JSON.parse(storedNotifs) : [];
      currentNotifs.unshift({
        id: Date.now(),
        bookingId: bookingId,
        type: "canceled",
        message: "تم إلغاء الموعد بنجاح وعاد الوقت متاحاً للحجز.",
        isRead: false,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem("patientNotifications", JSON.stringify(currentNotifs));
      setNotifications(currentNotifs);
    } catch (e) {
      console.error(e);
    }
  };

  // Load and sync care bookings
  const [activeCareBooking, setActiveCareBooking] = useState<CareBooking | null>(null);

  useEffect(() => {
    const checkActiveCareBooking = () => {
      try {
        const stored = localStorage.getItem("allBookings");
        if (stored === lastBookingsRawRef.current) return;
        lastBookingsRawRef.current = stored;
        if (stored) {
          const bookings = JSON.parse(stored);
          if (Array.isArray(bookings)) {
            const active = bookings.find((b: CareBooking) => {
              const isActive =
                b.status === "pending" ||
                b.status === "accepted" ||
                b.status === "بانتظار قبول المختص";
              if (!isActive) return false;
              const spec = LOCAL_SPECIALISTS.find((s) => s.id === b.specialistId);
              const isCare =
                spec?.service === "care" ||
                b.serviceType?.includes("تمريض") ||
                b.serviceType?.includes("مرافقة") ||
                b.serviceType?.includes("جليس") ||
                b.service === "care";
              return isCare;
            });
            setActiveCareBooking(active || null);
          } else {
            setActiveCareBooking(null);
          }
        } else {
          setActiveCareBooking(null);
        }
      } catch (e) {
        console.error(e);
      }
    };

    checkActiveCareBooking();
    const interval = setInterval(checkActiveCareBooking, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleRebook = (spId: number) => {
    navigate({ to: "/appointments", search: { specialistId: spId } });
  };

  // States for the new nursing/care booking flow inside "مساحة المريض"
  const [showNursingServices, setShowNursingServices] = useState(false);
  const [selectedNursingService, setSelectedNursingService] = useState<string | null>(null);
  const [beneficiaryAccount, setBeneficiaryAccount] = useState<BeneficiaryAccountInfo | null>(() =>
    getLoggedInBeneficiaryAccount(),
  );
  const [childProfiles, setChildProfiles] = useState<ChildProfile[]>(() =>
    getChildProfilesForGuardian(getLoggedInBeneficiaryAccount()?.email),
  );
  const [selectedChildFilterKey, setSelectedChildFilterKey] = useState<string | null>(null);
  const [autoBeneficiaryName, setAutoBeneficiaryName] = useState<string>(() =>
    getLoggedInBeneficiaryName(),
  );

  // Navigation / Video Call View states
  const [inVideoCall, setInVideoCall] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Active user type selection state: false = Child (أنا طفل), true = Adult (أنا بالغ)
  const [isAdult, setIsAdult] = useState(false);

  // Collapsible Requests section state (hidden by default on initial page open)
  const [isRequestsOpen, setIsRequestsOpen] = useState(false);

  // States for Card 1 Simulation (Session Countdown)
  // 'future' = > 5 minutes, 'ready' = < 5 minutes (shows the Enter button), 'none' = no upcoming session
  const [sessionMode, setSessionMode] = useState<"future" | "ready" | "none">("future");

  // States for Card 2 Simulation (Today's exercise) - Child Mode
  const [isVideoPlayingChild, setIsVideoPlayingChild] = useState(false);
  const [exerciseFinishedChild, setExerciseFinishedChild] = useState(false);
  const [ratingChild, setRatingChild] = useState(0);
  const [hoverRatingChild, setHoverRatingChild] = useState(0);

  // States for Card 2 Simulation (Today's exercise) - Psych Child Mode
  const [isVideoPlayingPsychChild, setIsVideoPlayingPsychChild] = useState(false);
  const [exerciseFinishedPsychChild, setExerciseFinishedPsychChild] = useState(false);
  const [ratingPsychChild, setRatingPsychChild] = useState(0);
  const [hoverRatingPsychChild, setHoverRatingPsychChild] = useState(0);

  // States for Card 2 Simulation (Today's exercise) - Adult Mode
  const [isVideoPlayingAdult, setIsVideoPlayingAdult] = useState(false);
  const [exerciseFinishedAdult, setExerciseFinishedAdult] = useState(false);
  const [ratingAdult, setRatingAdult] = useState(0);
  const [hoverRatingAdult, setHoverRatingAdult] = useState(0);

  // States for Card 2 Simulation (Today's exercise) - Psych Adult Mode
  const [isVideoPlayingPsychAdult, setIsVideoPlayingPsychAdult] = useState(false);
  const [exerciseFinishedPsychAdult, setExerciseFinishedPsychAdult] = useState(false);
  const [ratingPsychAdult, setRatingPsychAdult] = useState(0);
  const [hoverRatingPsychAdult, setHoverRatingPsychAdult] = useState(0);

  // States for Card 2 Simulation (Today's exercise) - Nursing Tab
  const [isVideoPlayingNursing, setIsVideoPlayingNursing] = useState(false);
  const [exerciseFinishedNursing, setExerciseFinishedNursing] = useState(false);
  const [ratingNursing, setRatingNursing] = useState(0);
  const [hoverRatingNursing, setHoverRatingNursing] = useState(0);

  // States for Card 3 (AR Game)
  const [isLensActiveChild, setIsLensActiveChild] = useState(false);
  const [isLensActivePsychChild, setIsLensActivePsychChild] = useState(false);
  const [isLensActiveAdult, setIsLensActiveAdult] = useState(false);
  const [isLensActivePsychAdult, setIsLensActivePsychAdult] = useState(false);

  // Virtual World (VR) state (Child Mode 4th Card)
  const [isVirtualWorldActive, setIsVirtualWorldActive] = useState(false);

  // Video call control states
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  // Adult Mode extra states
  const [showChatModal, setShowChatModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [isCallingVoice, setIsCallingVoice] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  // Active Tab state: 'speech' (الأرطوفونيا), 'psych' (الدعم النفسي), 'nursing' (التمريض والمرافقة)
  const [activeTab, setActiveTab] = useState<"speech" | "psych" | "nursing">("speech");

  const handleTabChange = (tab: "speech" | "psych" | "nursing") => {
    setActiveTab(tab);
    setShowNursingServices(false);
  };

  const handleConfirmBooking = useCallback(
    (payload: PatientNursingFormPayload) => {
      const serviceId = selectedNursingService;
      if (!serviceId) return;

      const serviceName =
        serviceId === "injection"
          ? "حقن وإبر 💉"
          : serviceId === "wound_dressing"
            ? "غيار على الجروح 🩹"
            : serviceId === "hospital_escort"
              ? "مرافقة للمستشفى 🏥"
              : serviceId === "elderly_sitting"
                ? "جليس مسن 👵"
                : serviceId === "patient_sitting"
                  ? "جليس مريض 🧑🦽"
                  : "مرافقة طفل 👧";

      const bookingId = Date.now();
      const currentAccount = getLoggedInBeneficiaryAccount();
      const newBooking: CareBooking = {
        bookingId: bookingId,
        specialistId: 999,
        specialistName: "مقدم الرعاية المناوب (تكفل)",
        patientName: payload.patientName,
        patientId: "patient-101",
        patientAge: payload.patientAge,
        accountEmail: currentAccount?.email || undefined,
        status: "pending",
        date: new Date().toLocaleDateString("ar-EG"),
        time: "في أقرب وقت",
        serviceType: serviceName,
        requestedService: serviceName,
        specialty: "تمريض ومرافقة",
        service: "care",
        isHomeVisit: true,
        visitType: "زيارة منزلية 🏠",
      };

      try {
        const stored = localStorage.getItem("allBookings");
        const currentList = stored ? JSON.parse(stored) : [];
        currentList.unshift(newBooking);
        const bookingsRaw = JSON.stringify(currentList);
        lastBookingsRawRef.current = bookingsRaw;
        localStorage.setItem("allBookings", bookingsRaw);

        // Also save to takafol_requests so it appears in "سجل متابعة الخدمة والطلبات المباشرة"
        const newRequest: RequestItem = {
          id: bookingId,
          bookingId: bookingId,
          patientId: "patient-101",
          patientName: payload.patientName,
          patientAge: payload.patientAge,
          accountEmail: currentAccount?.email || undefined,
          specialistId: 999,
          specialistName: "مقدم الرعاية المناوب (تكفل)",
          serviceType: serviceName,
          requestedService: serviceName,
          specialty: "تمريض ومرافقة",
          date: new Date().toLocaleDateString("ar-EG"),
          time: "في أقرب وقت",
          status: "pending",
          isHomeVisit: true,
          visitType: "زيارة منزلية 🏠",
          serviceCategory: "nursing",
        };

        const storedReqs = localStorage.getItem("takafol_requests");
        const currentReqs = storedReqs ? JSON.parse(storedReqs) : [];
        currentReqs.unshift(newRequest);
        const reqsRaw = JSON.stringify(currentReqs);
        lastRequestsRawRef.current = reqsRaw;
        localStorage.setItem("takafol_requests", reqsRaw);

        // Update state immediately
        setRequests(currentReqs);

        // Update state immediately to show the tracker
        setActiveCareBooking(newBooking);

        // Reset form states
        setShowNursingServices(false);
        setSelectedNursingService(null);
      } catch (e) {
        console.error(e);
      }
    },
    [selectedNursingService],
  );

  const renderNursingBookingFlow = () => {
    if (selectedNursingService === null) {
      const homeServices = [
        { id: "injection", name: "حقن وإبر 💉", icon: Syringe, desc: "يقدمها ممرض معتمد." },
        {
          id: "wound_dressing",
          name: "غيار على الجروح 🩹",
          icon: Activity,
          desc: "يشمل التنظيف والتطهير.",
        },
      ];

      const careServices = [
        {
          id: "hospital_escort",
          name: "مرافقة للمستشفى 🏥",
          icon: Hospital,
          desc: "لحضور المواعيد أو الفحوصات.",
        },
        {
          id: "elderly_sitting",
          name: "جليس مسن 👵",
          icon: Users,
          desc: "رعاية يومية لكبار السن.",
        },
        { id: "patient_sitting", name: "جليس مريض 🧑🦽", icon: HeartPulse, desc: "مرافقة للمرضى." },
        { id: "child_escort", name: "مرافقة طفل 👧", icon: Baby, desc: "لمرافقة الطفل وتنقلاته." },
      ];

      return (
        <div className="space-y-6 text-right animate-in fade-in duration-300">
          <div className="flex items-center justify-between border-b pb-2 mb-4 border-slate-100">
            <h4 className="text-sm font-black text-slate-700">اختر الخدمة المطلوبة:</h4>
            <button
              onClick={() => setShowNursingServices(false)}
              className="text-xs text-red-500 hover:text-red-700 font-bold underline"
            >
              إلغاء
            </button>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-3">
              <span className="text-base">🏠</span>
              <span className="text-sm font-black text-slate-800">فئة: تمريض منزلي 🏠</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {homeServices.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedNursingService(s.id);
                    }}
                    className="w-full text-right bg-white rounded-2xl shadow-md p-6 border border-slate-100 transition-all hover:translate-y-[-2px] hover:shadow-lg cursor-pointer flex flex-col items-start gap-3"
                  >
                    <div className="bg-emerald-50 p-2.5 rounded-xl text-emerald-600">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h5 className="font-extrabold text-sm text-slate-900">{s.name}</h5>
                      <p className="text-xs text-slate-500 mt-1 font-medium">{s.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center gap-1.5 mb-3">
              <span className="text-base">🧑‍⚕️</span>
              <span className="text-sm font-black text-slate-800">فئة: مرافقة ورعاية 🧑‍⚕️</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {careServices.map((s) => {
                const Icon = s.icon;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedNursingService(s.id);
                    }}
                    className="w-full text-right bg-white rounded-2xl shadow-md p-6 border border-slate-100 transition-all hover:translate-y-[-2px] hover:shadow-lg cursor-pointer flex flex-col items-start gap-3"
                  >
                    <div className="bg-emerald-50 p-2.5 rounded-xl text-emerald-600">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h5 className="font-extrabold text-sm text-slate-900">{s.name}</h5>
                      <p className="text-xs text-slate-500 mt-1 font-medium">{s.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    const serviceName =
      selectedNursingService === "injection"
        ? "حقن وإبر 💉"
        : selectedNursingService === "wound_dressing"
          ? "غيار على الجروح 🩹"
          : selectedNursingService === "hospital_escort"
            ? "مرافقة للمستشفى 🏥"
            : selectedNursingService === "elderly_sitting"
              ? "جليس مسن 👵"
              : selectedNursingService === "patient_sitting"
                ? "جليس مريض 🧑🦽"
                : "مرافقة طفل 👧";

    return (
      <PatientNursingBookingForm
        serviceName={serviceName}
        autoBeneficiaryName={autoBeneficiaryName}
        onCancel={() => {
          setSelectedNursingService(null);
        }}
        onConfirm={handleConfirmBooking}
      />
    );
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getInferredCategory = (req: any): string => {
    if (req.serviceCategory) {
      if (req.serviceCategory === "speech") return "speech";
      if (req.serviceCategory === "psych" || req.serviceCategory === "psychology")
        return "psychology";
      if (req.serviceCategory === "care" || req.serviceCategory === "nursing") return "nursing";
    }
    const serviceTypeLower = (
      (req.serviceType || req.requestedService || req.service || "") as string
    ).toLowerCase();
    const specialistName = (req.specialistName || "").toLowerCase();

    if (
      serviceTypeLower.includes("نفس") ||
      serviceTypeLower.includes("سلوك") ||
      serviceTypeLower.includes("إرشاد") ||
      serviceTypeLower.includes("psych") ||
      specialistName.includes("نفسي")
    ) {
      return "psychology";
    }

    if (
      serviceTypeLower.includes("نطق") ||
      serviceTypeLower.includes("أرطوفونيا") ||
      serviceTypeLower.includes("تخاطب") ||
      serviceTypeLower.includes("كلام") ||
      serviceTypeLower.includes("speech") ||
      specialistName.includes("أرطوفونيا") ||
      specialistName.includes("أمينة")
    ) {
      return "speech";
    }

    if (
      serviceTypeLower.includes("تمريض") ||
      serviceTypeLower.includes("مرافقة") ||
      serviceTypeLower.includes("رعاية") ||
      serviceTypeLower.includes("جليس") ||
      serviceTypeLower.includes("مسن") ||
      serviceTypeLower.includes("care") ||
      serviceTypeLower.includes("nursing") ||
      specialistName.includes("مرافق") ||
      specialistName.includes("ممرض") ||
      specialistName.includes("مقدم الرعاية")
    ) {
      return "nursing";
    }

    return "speech";
  };

  const getSentExerciseCategory = (
    exercise: SentExercise | null,
  ): "speech" | "psychology" | "nursing" | null => {
    if (!exercise) return null;
    if (exercise.serviceCategory) {
      if (exercise.serviceCategory === "speech") return "speech";
      if (exercise.serviceCategory === "psych") return "psychology";
      if (exercise.serviceCategory === "care" || exercise.serviceCategory === "nursing")
        return "nursing";
    }

    const catLower = (exercise.category || "").toLowerCase();
    const nameLower = (exercise.name || "").toLowerCase();
    const descLower = (exercise.description || "").toLowerCase();

    if (
      catLower.includes("تمريض") ||
      catLower.includes("رعاية") ||
      catLower.includes("مؤشرات") ||
      catLower.includes("طبي") ||
      nameLower.includes("ضغط") ||
      nameLower.includes("سكر") ||
      nameLower.includes("مؤشرات") ||
      nameLower.includes("نبض") ||
      nameLower.includes("حرارة") ||
      nameLower.includes("جروح") ||
      nameLower.includes("ضماد") ||
      descLower.includes("تمريض") ||
      descLower.includes("رعاية حركية") ||
      descLower.includes("مداخلة طبية") ||
      descLower.includes("مؤشرات")
    ) {
      return "nursing";
    }

    if (
      catLower.includes("نفس") ||
      catLower.includes("سلوك") ||
      catLower.includes("إرشاد") ||
      nameLower.includes("نفسي") ||
      nameLower.includes("سلوكي") ||
      nameLower.includes("استرخاء") ||
      nameLower.includes("تأمل") ||
      nameLower.includes("هدوء") ||
      nameLower.includes("مشاعر") ||
      descLower.includes("نفسي") ||
      descLower.includes("سلوكي") ||
      descLower.includes("استرخاء") ||
      descLower.includes("تأمل")
    ) {
      return "psychology";
    }

    return "speech";
  };

  const linkedChildProfiles = useMemo(() => {
    const currentEmail = (beneficiaryAccount?.email || "").trim().toLowerCase();
    const map = new Map<string, { key: string; name: string; age: string }>();

    for (const profile of childProfiles) {
      const key = profile.id || `${profile.name.trim().toLowerCase()}__${profile.age.trim()}`;
      if (!map.has(key)) {
        map.set(key, { key, name: profile.name, age: profile.age });
      }
    }

    for (const req of myRequests) {
      if (req.beneficiaryType !== "child") continue;
      if (currentEmail) {
        const reqGuardian = (req.guardianEmail || req.accountEmail || "").trim().toLowerCase();
        if (reqGuardian && reqGuardian !== currentEmail) continue;
      }
      const cName = (req.childName || req.patientName || "").trim();
      const cAge = (req.childAge || req.patientAge || "").trim();
      if (!cName) continue;
      const key = req.childProfileId || `${cName.toLowerCase()}__${cAge}`;
      if (!map.has(key)) {
        map.set(key, { key, name: cName, age: cAge });
      }
    }

    return Array.from(map.values());
  }, [childProfiles, myRequests, beneficiaryAccount?.email]);

  const renderRequestsLogSection = () => {
    const activeTabCategory =
      activeTab === "speech" ? "speech" : activeTab === "psych" ? "psychology" : "nursing";

    const categoryRequests = myRequests.filter(
      (req) => getInferredCategory(req) === activeTabCategory,
    );

    const isSplitByAgeMode = activeTab !== "nursing";

    const { filtered: filteredRequests, legacyUncategorizedCount } = filterRequestsForPatientSpace({
      requests: categoryRequests,
      isSplitByAgeMode,
      isAdult,
      accountEmail: beneficiaryAccount?.email,
      selectedChildFilterKey,
    });

    // Deduplicate requests so each unique request appears only once with accurate info and one status
    const seenRequestKeys = new Set<string>();
    const uniqueRequests = filteredRequests.filter((req) => {
      const bId = req.bookingId ? String(req.bookingId) : "";
      const rId = req.id ? String(req.id) : "";
      if (bId && seenRequestKeys.has(`bid:${bId}`)) return false;
      if (rId && seenRequestKeys.has(`rid:${rId}`)) return false;

      const spec = (req.specialistName || String(req.specialistId || "")).trim().toLowerCase();
      const service = (req.serviceType || req.requestedService || "").trim().toLowerCase();
      const date = (req.date || req.selectedDate || "").trim();
      const time = (req.time || req.selectedTime || "").trim();
      const patient = (req.patientName || "").trim().toLowerCase();
      const bType = req.beneficiaryType || "";
      const contentKey = `${bType}|${patient}|${spec}|${service}|${date}|${time}`;
      if (contentKey.length > 6 && seenRequestKeys.has(`content:${contentKey}`)) return false;

      if (bId) seenRequestKeys.add(`bid:${bId}`);
      if (rId) seenRequestKeys.add(`rid:${rId}`);
      if (contentKey.length > 6) seenRequestKeys.add(`content:${contentKey}`);
      return true;
    });

    return (
      <div
        id="requests-log-section"
        className="bg-white border-2 border-green-150 rounded-3xl p-6 shadow-md transition-all duration-300 text-right"
      >
        <div
          onClick={() => {
            setIsRequestsOpen(!isRequestsOpen);
            if (!isRequestsOpen) {
              markAllNotificationsAsRead();
            }
          }}
          className={`flex items-center justify-between cursor-pointer select-none transition-all duration-200 ${
            isRequestsOpen ? "border-b pb-4 border-slate-100" : ""
          }`}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setIsRequestsOpen(!isRequestsOpen);
              if (!isRequestsOpen) {
                markAllNotificationsAsRead();
              }
            }
          }}
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">📋</span>
            <h3 className="text-base font-extrabold text-slate-900">
              سجل متابعة الخدمة والطلبات المباشرة
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all border border-slate-200 flex items-center justify-center shadow-sm">
              <Bell className="h-5 w-5 text-slate-700" />
              {(!notifications ||
                notifications.length === 0 ||
                notifications.some((n) => !n.isRead)) && (
                <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full animate-pulse border-2 border-white" />
              )}
            </div>
            <div className="p-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all border border-slate-200 flex items-center justify-center shadow-sm">
              {isRequestsOpen ? (
                <ChevronUp className="h-5 w-5 text-slate-700 transition-transform duration-300" />
              ) : (
                <ChevronDown className="h-5 w-5 text-slate-700 transition-transform duration-300" />
              )}
            </div>
          </div>
        </div>

        <div
          className={`grid transition-all duration-300 ease-in-out ${
            isRequestsOpen
              ? "grid-rows-[1fr] opacity-100 mt-4"
              : "grid-rows-[0fr] opacity-0 pointer-events-none mt-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="space-y-4 pt-1">
              {/* Beneficiary Profile Strip strictly scoped to current mode ("أنا بالغ" vs "أنا طفل") */}
              {isSplitByAgeMode && isAdult && (
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 font-extrabold text-slate-800">
                    <span>👨</span>
                    <span>ملف المستفيد البالغ:</span>
                    <span className="text-[#0284C7]">
                      {beneficiaryAccount?.fullName || "حساب المستفيد البالغ"}
                    </span>
                  </div>
                  <span className="text-[10px] bg-sky-50 text-[#0284C7] font-black px-2.5 py-1 rounded-lg border border-sky-100">
                    حجوزات البالغين فقط
                  </span>
                </div>
              )}

              {isSplitByAgeMode && !isAdult && (
                <div className="bg-sky-50/60 border border-sky-100 rounded-2xl p-3.5 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-extrabold text-slate-800">
                      <span>🧒</span>
                      <span>ملفات الأطفال المرتبطة بحساب الولي:</span>
                      {beneficiaryAccount?.fullName && (
                        <span className="text-[#0284C7]">({beneficiaryAccount.fullName})</span>
                      )}
                    </div>
                    <span className="text-[10px] bg-white text-[#0284C7] font-black px-2.5 py-1 rounded-lg border border-sky-100">
                      حجوزات الأطفال فقط
                    </span>
                  </div>
                  {linkedChildProfiles.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedChildFilterKey(null)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                          selectedChildFilterKey === null
                            ? "bg-[#0284C7] text-white border-[#0284C7]"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        جميع الأطفال ({linkedChildProfiles.length})
                      </button>
                      {linkedChildProfiles.map((child) => (
                        <button
                          key={child.key}
                          type="button"
                          onClick={() =>
                            setSelectedChildFilterKey((prev) =>
                              prev === child.key ? null : child.key,
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                            selectedChildFilterKey === child.key
                              ? "bg-[#0284C7] text-white border-[#0284C7]"
                              : "bg-white text-slate-700 border-sky-200 hover:bg-sky-50"
                          }`}
                        >
                          👶 {child.name}
                          {child.age ? ` — ${child.age}` : ""}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 font-semibold">
                      لا توجد ملفات أطفال مسجلة بعد. اختر «طفلي (قاصر)» عند حجز الموعد لإضافة ملف
                      الطفل وربطه بحسابك.
                    </p>
                  )}
                </div>
              )}

              {/* If we are showing the nursing request creation form */}
              {showNursingServices && (
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150 text-right mb-4">
                  {renderNursingBookingFlow()}
                </div>
              )}

              {uniqueRequests.length > 0 ? (
                <div className="space-y-4 animate-fade-in">
                  {uniqueRequests.map((req) => {
                    const isPending =
                      req.status === "pending" ||
                      req.status === "معلق" ||
                      req.status === "بانتظار القبول" ||
                      req.status === "بانتظار قبول المختص" ||
                      req.status === "بانتظار قبول مقدم الرعاية" ||
                      req.status === "قيد الانتظار لموافقة المختص" ||
                      req.status === "قيد الانتظار";
                    const isAccepted = req.status === "accepted";
                    const isExecuting = req.status === "executing";
                    const isCompleted = req.status === "completed";
                    const isRejected = req.status === "rejected";
                    const isCanceled =
                      req.status === "canceled" || req.status === "ملغي" || req.status === "إلغاء";

                    const isNursingTrack =
                      activeTabCategory === "nursing" ||
                      getInferredCategory(req) === "nursing" ||
                      req.serviceCategory === "nursing" ||
                      req.specialty === "تمريض ومرافقة" ||
                      req.service === "care";

                    return (
                      <div
                        key={req.id}
                        className="p-4.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 relative text-right shadow-sm"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-right">
                          <div className="space-y-2 text-right flex-1">
                            <h4 className="text-sm font-black text-slate-800 flex items-center gap-2 justify-start">
                              <span>🩺</span>
                              <span>طلب الخدمة مع المختص:</span>
                              <span className="text-[#0284C7]">{req.specialistName}</span>
                            </h4>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 pt-1 text-xs text-slate-600 font-bold">
                              <div className="flex items-center gap-1.5 justify-start">
                                <span>📋</span>
                                <span className="text-slate-500">الخدمة المطلوبة:</span>
                                <span className="text-slate-900 font-extrabold">
                                  {req.serviceType}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 justify-start">
                                <span>📍</span>
                                <span className="text-slate-500">نوع الزيارة:</span>
                                <span className="text-slate-900 font-extrabold">
                                  {req.visitType ||
                                    (req.isHomeVisit ? "زيارة منزلية 🏠" : "حضور بالعيادة 🏥")}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 justify-start">
                                <span>📅</span>
                                <span className="text-slate-500">التاريخ:</span>
                                <span className="text-slate-900 font-extrabold">
                                  {req.date || req.selectedDate}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 justify-start">
                                <span>⏰</span>
                                <span className="text-slate-500">الساعة:</span>
                                <span className="text-slate-900 font-extrabold">
                                  {req.time || req.selectedTime}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 col-span-1 sm:col-span-2 justify-start">
                                <div className="flex items-center gap-1.5">
                                  <span>👤</span>
                                  <span className="text-slate-500">اسم المريض:</span>
                                  <span className="text-slate-900 font-extrabold">
                                    {req.patientName}
                                  </span>
                                </div>
                                {req.beneficiaryType === "adult" && (
                                  <span className="px-2 py-0.5 rounded-md bg-sky-50 text-[#0284C7] border border-sky-100 text-[10px] font-black">
                                    👨 بالغ
                                  </span>
                                )}
                                {req.beneficiaryType === "child" && (
                                  <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black">
                                    🧒 طفل (قاصر)
                                  </span>
                                )}
                                {(req.childAge || req.patientAge) && (
                                  <span className="px-2 py-0.5 rounded-md bg-white text-slate-700 border border-slate-200 text-[10px] font-bold">
                                    🎂 العمر: {req.childAge || req.patientAge}
                                  </span>
                                )}
                                {req.beneficiaryType === "child" && req.guardianName && (
                                  <span className="px-2 py-0.5 rounded-md bg-white text-slate-600 border border-slate-200 text-[10px] font-bold">
                                    👨‍👧 حساب الولي: {req.guardianName}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="self-start sm:self-center pt-2 sm:pt-0 shrink-0">
                            {isPending && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-[11px] font-black border border-amber-200 shadow-sm">
                                {isNursingTrack
                                  ? "⏳ بانتظار قبول مقدم الرعاية"
                                  : "⏳ قيد الانتظار لموافقة المختص"}
                              </span>
                            )}
                            {isAccepted && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-[11px] font-black border border-emerald-200 shadow-sm animate-pulse">
                                🟢 تم قبول وحجز الموعد
                              </span>
                            )}
                            {isExecuting && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-800 text-[11px] font-black border border-blue-200 shadow-sm animate-pulse">
                                🩺 جاري تنفيذ الخدمة حالياً
                              </span>
                            )}
                            {isCompleted && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-800 text-[11px] font-black border border-indigo-200 shadow-sm">
                                ✨ تم اكتمال الطلب بنجاح
                              </span>
                            )}
                            {isRejected && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 text-red-800 text-[11px] font-black border border-red-200 shadow-sm">
                                ❌ تم رفض طلب الموعد
                              </span>
                            )}
                            {isCanceled && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-[11px] font-black border border-slate-200 shadow-sm">
                                ❌ تم إلغاء الموعد
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Visual Progress Steps for Accepted Requests */}
                        {isAccepted && (
                          <div className="space-y-3.5 bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 text-right">
                            <p className="text-xs text-emerald-800 font-extrabold flex items-center gap-1">
                              🚀 تم قبول طلبك وجدولة موعدك بنجاح! مقدم الخدمة في الطريق إليك في
                              الموعد المحدد.
                            </p>
                          </div>
                        )}

                        {/* Visual progress for Executing Requests */}
                        {isExecuting && (
                          <div className="space-y-3.5 bg-blue-50/50 p-4 rounded-xl border border-blue-100 text-right">
                            <p className="text-xs text-blue-800 font-extrabold flex items-center gap-1">
                              🩺 المختص ينفذ الخدمة لك حالياً. نتمنى لك الشفاء العاجل!
                            </p>
                          </div>
                        )}

                        {/* Visual progress for Completed Requests */}
                        {isCompleted && (
                          <div className="space-y-3.5 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 text-right">
                            <p className="text-xs text-indigo-800 font-extrabold flex items-center gap-1">
                              ✨ تم اكتمال تقديم الخدمة بنجاح. شكراً لثقتكم بنا!
                            </p>
                          </div>
                        )}

                        {isCanceled && (
                          <div className="space-y-3.5 bg-slate-50 p-4 rounded-xl border border-slate-200 text-right">
                            <p className="text-xs text-slate-600 font-extrabold flex items-center gap-1">
                              ⚠️ تم إلغاء هذا الموعد بنجاح وعاد الوقت متاحاً للحجز مجدداً.
                            </p>
                          </div>
                        )}

                        {(isPending || isAccepted) && (
                          <div className="pt-3 border-t border-slate-100 flex justify-end">
                            <button
                              onClick={() => handleCancelBooking(req.id)}
                              className="px-4 py-2 text-xs font-black text-red-650 bg-red-50/50 hover:bg-red-100/70 rounded-xl transition border border-red-150 cursor-pointer flex items-center gap-1.5 shadow-sm"
                            >
                              <span>إلغاء هذا الموعد ❌</span>
                            </button>
                          </div>
                        )}

                        {/* Polite notification & replacements view for Rejected Requests */}
                        {isRejected && (
                          <div className="space-y-3 bg-red-50/50 p-4 rounded-xl border border-red-100 text-right font-sans">
                            <div className="space-y-1.5">
                              <p className="text-xs text-red-800 font-black leading-relaxed flex items-center gap-1">
                                <span>⚠️</span>
                                <span>تم اعتذار المختص عن قبول الطلب:</span>
                                <span className="underline text-red-900">{req.specialistName}</span>
                              </p>
                              <div className="text-xs text-slate-700 space-y-1.5 bg-white/75 p-3 rounded-xl border border-red-100/40 font-semibold">
                                <div>
                                  <strong>حالة الطلب:</strong> معتذر عنه.
                                </div>
                                <div>
                                  <strong>سبب الاعتذار:</strong>{" "}
                                  {req.rejectionReason || "الموعد غير متاح"}
                                </div>
                                <div>
                                  <strong>تاريخ الرد:</strong> {req.rejectionDate || "—"}
                                </div>
                                <div>
                                  <strong>اسم المختص:</strong> {req.specialistName}
                                </div>
                              </div>
                              <div className="bg-red-100/40 rounded-xl p-3 text-xs text-red-850 font-bold leading-relaxed border border-red-200/40">
                                💡 <strong>رسالة مساعدة:</strong>{" "}
                                {req.rejectionMessage || "يمكنك اختيار موعد آخر."}
                              </div>
                            </div>

                            <p className="text-[11px] text-slate-550 font-black mt-3 border-t border-slate-100 pt-2">
                              يرجى اختيار مختص آخر من القائمة المقترحة أدناه:
                            </p>

                            <div className="grid gap-3 sm:grid-cols-2 pt-1 text-right">
                              {/* Filter replacement options */}
                              {(() => {
                                const reqCategory = getInferredCategory(req);
                                const targetService =
                                  reqCategory === "nursing"
                                    ? "care"
                                    : reqCategory === "psychology"
                                      ? "psych"
                                      : "speech";
                                const candidates = LOCAL_SPECIALISTS.filter(
                                  (s) =>
                                    s.name !== req.specialistName && s.service === targetService,
                                );
                                const sorted = [...candidates].sort((a, b) => b.rating - a.rating);
                                return sorted.slice(0, 2);
                              })().map((alt) => (
                                <div
                                  key={alt.id}
                                  className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between items-start text-right w-full"
                                >
                                  <div className="text-right w-full">
                                    <h5 className="text-xs font-black text-slate-855">
                                      {alt.name}
                                    </h5>
                                    <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                      {alt.specialty} • ⭐ {alt.rating}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => handleRebook(alt.id)}
                                    className="mt-2 text-[10px] font-black text-white bg-[#0284C7] hover:bg-[#0274b0] py-1.5 px-3 rounded-md transition text-center cursor-pointer w-full leading-none"
                                  >
                                    طلب حجز بديل 🔄
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Security notice regarding privacy and permission credentials */}
                        <div className="text-[9px] text-slate-400 font-bold border-t border-slate-100 pt-2 flex justify-between font-sans">
                          <span>🔐 نظام صلاحيات نشط لحماية بيانات المستخدمين</span>
                          <span>معرّف الخدمة: {req.id}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : !showNursingServices ? (
                <div className="flex flex-col items-center justify-center py-10 text-center text-slate-400 gap-2">
                  <Inbox className="h-10 w-10 text-slate-300" />
                  <p className="text-xs font-bold">
                    {isSplitByAgeMode
                      ? isAdult
                        ? "لا توجد حجوزات للبالغين في هذا القسم حالياً"
                        : "لا توجد حجوزات للأطفال في هذا القسم حالياً"
                      : "لا توجد طلبات في هذا القسم حالياً"}
                  </p>
                </div>
              ) : null}

              {legacyUncategorizedCount > 0 && (
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/70 text-[11px] font-bold text-amber-900 text-right">
                  ℹ️ توجد {legacyUncategorizedCount} حجوزات سابقة محفوظة بدون تحديد الفئة (بالغ /
                  طفل). تم الإبقاء عليها كما هي دون تصنيفها بالتخمين للحفاظ على دقة الفصل بين
                  القسمين.
                </div>
              )}

              {/* Clear Log button */}
              <div className="flex justify-start text-[11px] pt-1">
                <button
                  onClick={() => {
                    localStorage.removeItem("takafol_requests");
                    localStorage.removeItem("allBookings");
                    localStorage.removeItem("pendingBookings");
                    localStorage.removeItem("activeNursingRequest");
                    localStorage.removeItem("patientNotifications");
                    setRequests([]);
                    setActiveCareBooking(null);
                    setShowNursingServices(false);
                  }}
                  className="text-slate-400 hover:text-slate-600 underline font-semibold cursor-pointer font-sans"
                >
                  مسح السجل المؤقت للمحاكاة
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Fallback view for unauthorized access
  if (userRole !== "patient") {
    return (
      <div
        className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center"
        dir="rtl"
      >
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-4">
          <X className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-black text-slate-900 mb-2 font-sans">
          ليس لديك صلاحية الوصول إلى هذه الصفحة
        </h1>
        <p className="text-slate-500 max-w-sm text-sm mb-6 font-semibold">
          عذراً، هذه الصفحة مخصصة لولوج فئة المرضى والمستفيدين فقط.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white px-6 py-3 font-bold text-sm shadow-md transition-all cursor-pointer"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة إلى الصفحة الرئيسية</span>
        </Link>
      </div>
    );
  }

  // --- 4. VIDEO CALL VIEW (UI Only) ---
  if (inVideoCall) {
    return (
      <div
        className="fixed inset-0 bg-slate-950 z-50 flex flex-col justify-between p-4 md:p-6 select-none font-sans"
        dir="rtl"
      >
        {/* Fullscreen simulated video feed */}
        <div className="absolute inset-0 w-full h-full bg-slate-900 overflow-hidden flex items-center justify-center">
          <div className="text-center text-white/30 space-y-3 z-10 p-4">
            <div className="relative inline-block">
              <span className="block h-16 w-16 rounded-full bg-indigo-500/10 animate-ping absolute inset-0" />
              <Video className="h-16 w-16 mx-auto text-sky-450 relative" />
            </div>
            <p className="text-lg md:text-xl font-extrabold text-sky-200">
              مكالمة فيديو مباشرة ونشطة ...
            </p>
            <p className="text-sm text-slate-400">
              جلسة علاج النطق واللغة الحية مع الأخصائية أمينة
            </p>
          </div>
          {/* Ambient color simulation of remote room */}
          <div className="absolute inset-0 bg-gradient-to-tr from-sky-950/20 via-slate-900/40 to-indigo-950/20" />
        </div>

        {/* Top bar layer: Doctor's small metadata circles */}
        <div className="relative z-10 flex items-center justify-between w-full">
          <div className="flex items-center gap-3 bg-slate-900/80 backdrop-blur-md p-3 rounded-2xl border border-white/10 shadow-lg">
            {/* Small doctor circle avatar */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-sky-400 to-indigo-400 text-white flex items-center justify-center text-xl font-bold shadow-md border-2 border-white/20">
              👩‍⚕️
            </div>
            <div>
              <p className="text-white text-xs font-black">أ. أمينة بوقرة</p>
              <span className="text-[10px] text-emerald-400 font-extrabold flex items-center gap-1">
                <span className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-pulse" />
                متصل
              </span>
            </div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-md px-3.5 py-2 rounded-xl text-white text-xs font-black font-mono border border-white/10 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
            04:45
          </div>
        </div>

        {/* Local feed overlay: Partner's small circle avatar at bottom */}
        <div className="absolute bottom-24 left-6 z-20 w-28 h-36 md:w-36 md:h-48 rounded-2xl bg-slate-800/90 border-2 border-indigo-400 overflow-hidden shadow-2xl transition-all">
          {isCameraOff ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-2 text-center bg-slate-900">
              <VideoOff className="h-5 w-5 mb-1" />
              <p className="text-[10px] font-bold">كاميراتك مغلقة</p>
            </div>
          ) : (
            <div className="w-full h-full relative flex items-center justify-center bg-slate-700/60 p-2">
              <div className="text-center">
                <p className="text-4xl animate-bounce">{isAdult ? "👨" : "👦"}</p>
                <p className="text-[10px] font-bold text-sky-200 mt-1">أنت</p>
              </div>
              <span className="absolute top-2 left-2 bg-emerald-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-full">
                مباشر
              </span>
            </div>
          )}
        </div>

        {/* Bottom toolbar with 3 rounded controls */}
        <div className="relative z-10 flex items-center justify-center gap-4 py-4">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-md ${
              isMuted
                ? "bg-amber-500 hover:bg-amber-600 text-white animate-pulse"
                : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
            }`}
          >
            {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>

          <button
            onClick={() => setShowExitConfirm(true)}
            className="w-14 h-14 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-all cursor-pointer shadow-lg transform hover:scale-105"
            title="إنهاء المكالمة"
          >
            <Phone className="h-6 w-6 rotate-[135deg]" />
          </button>

          <button
            onClick={() => setIsCameraOff(!isCameraOff)}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-md ${
              isCameraOff
                ? "bg-amber-500 hover:bg-amber-600 text-white animate-pulse"
                : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
            }`}
          >
            {isCameraOff ? <VideoOff className="h-5 w-5" /> : <Video className="h-5 w-5" />}
          </button>
        </div>

        {/* Confirmation Modal to Exit Video Call */}
        {showExitConfirm && (
          <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl text-center border-4 border-indigo-400">
              <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto">
                <Phone className="h-6 w-6 rotate-[135deg]" />
              </div>
              <h3 className="text-xl font-black text-slate-900 font-sans">
                هل أنت متأكد من إنهاء الجلسة؟
              </h3>
              <p className="text-slate-500 text-sm font-semibold">
                ستعود إلى مساحتك الخاصة بعد إغلاق المكالمة.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowExitConfirm(false);
                    setInVideoCall(false);
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-xl font-black text-xs cursor-pointer shadow-sm transition-all"
                >
                  نعم، إنهاء
                </button>
                <button
                  onClick={() => setShowExitConfirm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 px-4 rounded-xl font-black text-xs cursor-pointer transition-all"
                >
                  إلغاء
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // --- MAIN PORTAL VIEW ---
  return (
    <div
      className="min-h-screen bg-slate-50/70 pb-16 font-sans selection:bg-indigo-400 selection:text-white"
      dir="rtl"
    >
      {/* 1. TOP BAR (Header) */}
      <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b-2 border-slate-150 z-30 transition-all shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Right: Home Icon to navigate home */}
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="flex items-center gap-2 bg-[#E0F2FE] text-[#1E3A5F] px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm hover:bg-sky-200 transition-all cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <span>الرئيسية</span>
            </Link>
          </div>

          {/* Center: Dual switch on-the-fly toggler (🧒 أنا طفل & 👨 أنا بالغ) */}
          {activeTab !== "nursing" ? (
            <div className="bg-slate-100/75 p-1 rounded-2xl flex items-center gap-1 border border-slate-200 shadow-inner">
              <button
                onClick={() => setIsAdult(false)}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-2 transition-all cursor-pointer ${
                  !isAdult
                    ? "bg-[#3B82F6] text-white shadow-md scale-102"
                    : "bg-transparent text-slate-600 hover:bg-slate-200/50"
                }`}
              >
                <span>🧒 أنا طفل</span>
              </button>
              <button
                onClick={() => setIsAdult(true)}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-black flex items-center gap-2 transition-all cursor-pointer ${
                  isAdult
                    ? "bg-[#3B82F6] text-white shadow-md scale-102"
                    : "bg-transparent text-slate-600 hover:bg-slate-200/50"
                }`}
              >
                <span>👨 أنا بالغ</span>
              </button>
            </div>
          ) : (
            <div className="text-slate-600 font-black text-xs md:text-sm bg-slate-50 px-4 py-2 rounded-2xl border border-slate-205 flex items-center gap-1.5 shadow-inner">
              <span>🩺</span>
              <span>الخدمة تشمل جميع الأعمار والفئات</span>
            </div>
          )}

          {/* Left: Notification Bell icon - Removed */}
          <div className="flex items-center gap-2"></div>
        </div>
      </header>

      {/* Main Content constraints */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {/* Patient notification bar */}
        <div
          className="bg-[#ECFDF5] border border-emerald-200/50 p-4.5 rounded-2xl flex items-center gap-3 shadow-sm"
          dir="rtl"
        >
          <Bell className="h-5 w-5 text-[#065F46] shrink-0 animate-pulse" />
          <p className="text-xs md:text-sm font-bold text-[#065F46] leading-relaxed">
            🟢 للعلم: آخر تحديث لملفك كان من المختص منذ 10 دقائق.
          </p>
        </div>

        {/* Dynamic Patient Rejection & Alert Notifications - Removed from above tabs, now displayed inside the requests log section of each corresponding tab */}

        {/* SIMULATION CONTROLLER (Allows simulating state conditions on-the-fly easily) */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 inline-flex flex-wrap items-center gap-3 text-xs w-full justify-between shadow-sm">
          <div className="flex items-center gap-2 font-bold text-slate-705">
            <span className="text-sm">⚡</span>
            <span>لوحة محاكاة موعد المريض (لتغيير العداد بسهولة):</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center bg-slate-50 rounded-xl p-1 border">
              <span className="px-2 font-black text-slate-500 text-[10px]">الموعد المتبقي:</span>
              <button
                onClick={() => setSessionMode("future")}
                className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                  sessionMode === "future"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-750 hover:bg-slate-100"
                }`}
              >
                ساعتان (&gt; ٥ د)
              </button>
              <button
                onClick={() => setSessionMode("ready")}
                className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                  sessionMode === "ready"
                    ? "bg-emerald-600 text-white"
                    : "text-slate-755 hover:bg-slate-100"
                }`}
              >
                ٤ دقائق (≤ ٥ د)
              </button>
              <button
                onClick={() => setSessionMode("none")}
                className={`px-2 py-0.5 rounded text-[10px] font-black cursor-pointer ${
                  sessionMode === "none"
                    ? "bg-red-500 text-white"
                    : "text-slate-755 hover:bg-slate-100"
                }`}
              >
                لا يوجد موعد
              </button>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-2xl p-1.5 flex border border-slate-200 shadow-sm w-full relative z-20">
          <button
            type="button"
            onClick={() => handleTabChange("speech")}
            className={`flex-1 py-3 px-2 md:px-4 rounded-xl text-xs md:text-sm font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === "speech"
                ? "bg-[#3B82F6] text-white shadow-md"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span className="text-sm md:text-base">🗣️</span>
            <span>الأرطوفونيا</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("psych")}
            className={`flex-1 py-3 px-2 md:px-4 rounded-xl text-xs md:text-sm font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === "psych"
                ? "bg-[#3B82F6] text-white shadow-md"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span className="text-sm md:text-base">🧠</span>
            <span>الدعم النفسي</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("nursing")}
            className={`flex-1 py-3 px-2 md:px-4 rounded-xl text-xs md:text-sm font-black transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === "nursing"
                ? "bg-[#3B82F6] text-white shadow-md"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <span className="text-sm md:text-base">🩹</span>
            <span>التمريض والمرافقة</span>
          </button>
        </div>

        {/* Dynamic Layout based on chosen user role switch state */}
        {activeTab === "nursing" ? (
          /* =========================================
             UNIFIED NURSING & ESCORT VIEW 🩺 - No child/adult split
             ========================================= */
          <div className="space-y-6 animate-fade-in text-slate-900">
            {/* Elegant Display Header */}
            <div className="bg-gradient-to-r from-emerald-800 via-teal-700 to-cyan-850 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl border border-white/5">
              <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl transform translate-x-12 -translate-y-12" />
              <div className="relative z-10 space-y-2">
                <span className="bg-emerald-500/25 text-emerald-300 border border-emerald-500/35 px-2.5 py-0.5 rounded-full text-xs font-bold inline-block">
                  مساحة التمريض والمرافقة المنزلية
                </span>
                <h2 className="text-2xl md:text-3xl font-black text-white">
                  التمريض والمرافقة والخدمات المساندة 🩺
                </h2>
                <p className="text-sm md:text-base text-slate-200">
                  رعاية صحية متكاملة ومرافقة طبية دافئة ومستمرة في منزلك لراحة وسلامة المستفيد. تتبع
                  الخطط، وافحص المؤشرات، واطلب الرعاية الفورية بكل أمان.
                </p>
              </div>
            </div>

            {/* Live Requests and Tracking Log Section */}
            {renderRequestsLogSection()}

            {/* STACKED CARDS SYSTEM */}
            <div className="flex flex-col gap-6 w-full">
              {/* CARD 1: متابعة الزيارات وجدول التمريض */}
              <div className="bg-white border-2 border-emerald-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[280px]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                    <h3 className="text-base font-black text-emerald-700 flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-emerald-600" />
                      جدول زيارات التمريض المنزلي المجدولة
                    </h3>
                    <span className="text-[10px] bg-emerald-50 text-emerald-750 font-bold px-2.5 py-1 rounded-full">
                      الزيارات النشطة
                    </span>
                  </div>

                  <div className="space-y-3">
                    {/* Visit 1 (Next) */}
                    <div className="p-4 bg-emerald-50/30 rounded-2xl border border-emerald-100 relative space-y-1.5 text-right">
                      <span className="absolute left-3 top-3 h-2.5 w-2.5 rounded-full bg-emerald-600 animate-pulse" />
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-800">
                          زيارة قياس مؤشرات وتغيير الضماد الرعائي
                        </span>
                        <span className="text-[9px] bg-emerald-150 text-emerald-800 font-black rounded px-1.5 py-0.2">
                          قادمة غداً
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                        تشمل قياس ضغط الدم، فحص مستوى السكر، ومراقبة استقرار الجروح وتضميدها بشكل
                        معقم.
                      </p>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold pt-1 border-t border-slate-100/50">
                        <span>غداً - الساعة 10:00 صباحاً</span>
                        <span className="text-emerald-700">الممرض: أ. عمر الفاروق</span>
                      </div>
                    </div>

                    {/* Visit 2 (Previous) */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 space-y-1.5 text-right opacity-80">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-700">
                          سحب عينات دم وتوصيل الأدوية الشهرية
                        </span>
                        <span className="text-[9px] bg-slate-200 text-slate-600 font-black rounded px-1.5 py-0.2">
                          مكتملة
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400 font-bold">
                        <span>أمس - الساعة 04:00 مساءً</span>
                        <span>الممرض: أ. عمر الفاروق</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <p className="text-[11px] text-slate-500 font-bold text-right">
                      هل تحتاج إلى رعاية أو زيارة تمريضية إضافية؟
                    </p>
                    <button
                      onClick={() => {
                        setShowNursingServices(true);
                        setIsRequestsOpen(true);
                        setTimeout(() => {
                          document
                            .getElementById("requests-log-section")
                            ?.scrollIntoView({ behavior: "smooth" });
                        }, 100);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2 px-5 rounded-xl transition-all text-xs cursor-pointer shadow-sm flex items-center gap-1.5 w-full sm:w-auto justify-center"
                    >
                      <span>طلب خدمة رعاية أو تمريض جديدة 🩹</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* CARD 2: قياس المؤشرات الحيوية والتثقيف الصحي */}
              {sentExercise && getSentExerciseCategory(sentExercise) === "nursing" ? (
                <div className="bg-white border-2 border-emerald-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                      <h3 className="text-base font-black text-emerald-700 flex items-center gap-2">
                        <Activity className="h-5 w-5 text-emerald-600" />
                        {sentExercise.name}
                      </h3>
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                        توجيه مخصص اليوم
                      </span>
                    </div>

                    <div className="space-y-2 text-right">
                      <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                        {sentExercise.description}
                      </p>
                      {sentExercise.duration && (
                        <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                          <span>⏱️ المدة: {sentExercise.duration}</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4 pt-2">
                      {!exerciseFinishedNursing ? (
                        <ExerciseVideoPlayer
                          exerciseId={sentExercise?.id || "nursing_1"}
                          exerciseName={sentExercise?.name || "دليل النشاط الصحي والتأهيلي"}
                          category="nursing"
                          videoUrl="/videos/exercise-nursing.mp4"
                          title={sentExercise?.name || "دليل النشاط الصحي والتأهيلي"}
                          isFinished={exerciseFinishedNursing}
                          onFinish={() => {
                            setExerciseFinishedNursing(true);
                          }}
                        />
                      ) : null}

                      {exerciseFinishedNursing && (
                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center shadow-inner space-y-3">
                          <p className="text-sm font-black text-slate-800">
                            عمل ممتاز ومفيد! قيم مدى سهولة تطبيق هذه التعليمات والنشاط بالنجوم:
                          </p>
                          <div className="flex justify-center gap-2" dir="ltr">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                onMouseEnter={() => setHoverRatingNursing(star)}
                                onMouseLeave={() => setHoverRatingNursing(0)}
                                onClick={() => setRatingNursing(star)}
                                className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                              >
                                <Star
                                  className={`h-8 w-8 transition-colors ${
                                    star <= (hoverRatingNursing || ratingNursing)
                                      ? "fill-yellow-405 text-yellow-500"
                                      : "text-slate-300"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          {ratingNursing > 0 && (
                            <p className="text-xs text-emerald-700 font-extrabold animate-fade-in">
                              شكراً لتقييمك ({ratingNursing} نجوم)! تم تسجيل ردك لمساعدة طاقم
                              التمريض في تقديم رعاية أفضل.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    {!exerciseFinishedNursing && (
                      <button
                        onClick={() => {
                          setExerciseFinishedNursing(true);
                          setIsVideoPlayingNursing(false);
                        }}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all text-center border-b-4 border-emerald-800"
                      >
                        <span>أكملت النشاط الطبي الموصى به بنجاح ✅</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-white border-2 border-emerald-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                      <h3 className="text-base font-black text-emerald-700 flex items-center gap-2">
                        <Activity className="h-5 w-5 text-emerald-600" />
                        مراقبة قياس المؤشرات الحيوية اليومية 🌡️
                      </h3>
                      <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                        مستقر وآمن
                      </span>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl text-center">
                        <span className="text-xs text-slate-500 font-bold block">ضغط الدم</span>
                        <span className="text-base font-black text-emerald-600 block mt-1">
                          120 / 80
                        </span>
                        <span className="text-[9px] text-emerald-650 bg-emerald-50 px-1.5 py-0.2 rounded font-extrabold mt-1 inline-block">
                          طبيعي ✅
                        </span>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl text-center">
                        <span className="text-xs text-slate-500 font-bold block">مستوى السكر</span>
                        <span className="text-base font-black text-emerald-600 block mt-1">
                          110 mg/dL
                        </span>
                        <span className="text-[9px] text-emerald-650 bg-emerald-50 px-1.5 py-0.2 rounded font-extrabold mt-1 inline-block">
                          طبيعي ✅
                        </span>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl text-center">
                        <span className="text-xs text-slate-500 font-bold block">نبضات القلب</span>
                        <span className="text-base font-black text-emerald-600 block mt-1">
                          72 bpm
                        </span>
                        <span className="text-[9px] text-emerald-650 bg-emerald-50 px-1.5 py-0.2 rounded font-extrabold mt-1 inline-block">
                          طبيعي ✅
                        </span>
                      </div>
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl text-center">
                        <span className="text-xs text-slate-500 font-bold block">درجة الحرارة</span>
                        <span className="text-base font-black text-emerald-600 block mt-1">
                          36.8 °C
                        </span>
                        <span className="text-[9px] text-emerald-650 bg-emerald-50 px-1.5 py-0.2 rounded font-extrabold mt-1 inline-block">
                          طبيعي ✅
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4 pt-2">
                      <p className="text-xs font-semibold text-slate-600 leading-relaxed text-right">
                        شاهد فيديو الدليل التثقيفي لتعلم الطريقة الصحيحة لقياس المؤشرات الحيوية من
                        المنزل وتسجيلها بدقة لتسهيل متابعة حالتك.
                      </p>

                      {/* Nursing Video Player */}
                      {!exerciseFinishedNursing ? (
                        <div className="relative w-full aspect-video rounded-2xl bg-black border border-white/20 overflow-hidden shadow-sm flex items-center justify-center">
                          {isVideoPlayingNursing ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black p-4 text-center text-white">
                              <span className="block h-8 w-8 rounded-full border-4 border-white border-t-transparent animate-spin mb-3" />
                              <p className="text-base md:text-lg font-black animate-pulse text-emerald-400">
                                جاري تشغيل دليل قياس المؤشرات الحيوية والتثقيف الصحي... 🩺📹
                              </p>
                            </div>
                          ) : (
                            <button
                              onClick={() => setIsVideoPlayingNursing(true)}
                              className="w-16 h-16 rounded-full bg-slate-900 border border-white/25 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer"
                              title="شغل فيديو التثقيف التمريضي"
                            >
                              <Play className="h-8 w-8 fill-current text-white" />
                            </button>
                          )}
                        </div>
                      ) : null}

                      {/* Rating Widget for Nursing Guide */}
                      {exerciseFinishedNursing && (
                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center shadow-inner space-y-3">
                          <p className="text-sm font-black text-slate-800">
                            عمل ممتاز ومفيد! قيم مدى سهولة تطبيق دليل القياس والتعليمات الصحية
                            بالنجوم:
                          </p>
                          <div className="flex justify-center gap-2" dir="ltr">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                onMouseEnter={() => setHoverRatingNursing(star)}
                                onMouseLeave={() => setHoverRatingNursing(0)}
                                onClick={() => setRatingNursing(star)}
                                className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                              >
                                <Star
                                  className={`h-8 w-8 transition-colors ${
                                    star <= (hoverRatingNursing || ratingNursing)
                                      ? "fill-yellow-405 text-yellow-500"
                                      : "text-slate-300"
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                          {ratingNursing > 0 && (
                            <p className="text-xs text-emerald-700 font-extrabold animate-fade-in">
                              شكراً لتقييمك ({ratingNursing} نجوم)! تم تسجيل ردك لمساعدة طاقم
                              التمريض في تقديم محتوى أفضل.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    {!exerciseFinishedNursing && (
                      <button
                        onClick={() => {
                          setExerciseFinishedNursing(true);
                          setIsVideoPlayingNursing(false);
                        }}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all text-center border-b-4 border-emerald-800"
                      >
                        <span>لقد أنهيت مشاهدة الدليل التثقيفي ✅</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* CARD 3: التعليمات المنزلية والإرشاد الصحي */}
              <div className="bg-white border-2 border-emerald-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[250px]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                    <h3 className="text-base font-black text-emerald-700 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-emerald-600" />
                      التعليمات الطبية والإرشادات المنزلية الهامة 📋
                    </h3>
                  </div>

                  <ul className="space-y-2.5 text-right text-xs md:text-sm text-slate-600 font-semibold list-disc list-inside">
                    <li className="leading-relaxed">
                      الالتزام التام بمواعيد الأدوية المحددة في جدول العلاج اليومي الموصى به.
                    </li>
                    <li className="leading-relaxed">
                      شرب كميات كافية من الماء (على الأقل 2 لتر يومياً) للمحافظة على رطوبة واستقرار
                      الجسم.
                    </li>
                    <li className="leading-relaxed">
                      قياس مستوى ضغط الدم ونسبة السكر بالدم مرتين يومياً وتسجيل القراءات بانتظام.
                    </li>
                    <li className="leading-relaxed">
                      الحفاظ على جفاف ونظافة منطقة الضمادات والضماد الرعائي لمنع حدوث أي التهابات
                      بكتيرية.
                    </li>
                  </ul>
                </div>
              </div>

              {/* CARD 4: الخطة التمريضية */}
              <div className="bg-white border-2 border-emerald-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[250px]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                    <h3 className="text-base font-black text-emerald-700 flex items-center gap-2">
                      <Activity className="h-5 w-5 text-emerald-600" />
                      الخطة التمريضية الفردية المتكاملة 🧭
                    </h3>
                  </div>

                  <div className="space-y-3 text-right">
                    <div className="p-3 bg-emerald-50/10 border border-emerald-100/50 rounded-2xl">
                      <h4 className="text-xs font-black text-emerald-800">
                        الأسبوع الحالي: متابعة استقرار المؤشرات الحيوية
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        التركيز على قياسات الضغط المنتظمة، مراقبة التئام الجروح، والمساعدة الحركية
                        الخفيفة بالمنزل لتجنب ضمور العضلات.
                      </p>
                    </div>
                    <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl">
                      <h4 className="text-xs font-black text-slate-700">
                        التغذية والرعاية: الحمية الغذائية المقررة
                      </h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        تجنب الأطعمة الغنية بالصوديوم أو السكريات المباشرة، والتركيز على الخضروات
                        والألياف والبروتينات الخفيفة المناسبة.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* CARD 5: التواصل مع مقدم الرعاية */}
              <div className="bg-white border-2 border-emerald-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                    <h3 className="text-base font-black text-emerald-700 flex items-center gap-2">
                      <MessageSquare className="h-5 w-5 text-emerald-600" />
                      التواصل المباشر مع المختص أو الممرض المتابع 👩‍⚕️
                    </h3>
                  </div>

                  <p className="text-xs text-slate-500 font-semibold leading-relaxed text-right">
                    لديك قنوات اتصال مباشرة آمنة للتواصل الفوري مع الممرض المتابع أو لتعديل مواعيد
                    الرعاية والزيارات المنزلية المحددة.
                  </p>

                  <div className="p-3 bg-emerald-50/55 rounded-2xl border border-emerald-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs font-bold font-mono">
                      عمر
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-emerald-600 font-black">الممرض المتابع:</p>
                      <p className="text-xs text-slate-700 font-bold">
                        أ. عمر الفاروق (أخصائي تمريض منزلي معتمد)
                      </p>
                    </div>
                  </div>

                  {/* 4 Icon Buttons Row */}
                  <div className="grid grid-cols-4 gap-2 pt-2">
                    {/* 1. Video call */}
                    <button
                      onClick={() => setInVideoCall(true)}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                      title="مكالمة فيديو مع الممرض"
                    >
                      <Video className="h-5 w-5 text-emerald-600" />
                      <span className="text-[10px] font-black">فيديو</span>
                    </button>

                    {/* 2. Voice Call */}
                    <button
                      onClick={() => setShowVoiceModal(true)}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                      title="اتصال صوتي مع الممرض"
                    >
                      <Phone className="h-5 w-5 text-emerald-600" />
                      <span className="text-[10px] font-black">صوت</span>
                    </button>

                    {/* 3. Record voice */}
                    <button
                      onClick={() => setShowRecordModal(true)}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                      title="تسجيل رسالة للممرض"
                    >
                      <Mic className="h-5 w-5 text-emerald-600" />
                      <span className="text-[10px] font-black">تسجيل</span>
                    </button>

                    {/* 4. Send File */}
                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                      title="إرسال ملف طبي"
                    >
                      <Paperclip className="h-5 w-5 text-emerald-600" />
                      <span className="text-[10px] font-black">إرسال</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2">
                  <button
                    onClick={() => setShowChatModal(true)}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black py-3.5 px-4 rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare className="h-4 w-4 text-emerald-600" />
                    <span>مراسلة ممرض الرعاية (دردشة كتابية)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : !isAdult ? (
          /* =========================================
             CHILD MODE 🧒 (وضع الطفل - 4 بطاقات مرتبة عمودياً)
             ========================================= */
          <div className="space-y-6 animate-fade-in">
            {activeTab === "speech" && (
              <>
                {/* Playful Colorful Welcome Header */}
                <div className="bg-gradient-to-r from-orange-400 via-pink-400 to-indigo-400 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl shadow-indigo-100/50">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl transform translate-x-12 -translate-y-12" />
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl transform -translate-x-12 translate-y-12" />

                  <div className="relative z-10 space-y-2 flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl md:text-5xl font-black text-white drop-shadow-sm">
                        مرحباً يا بطل! 🌟
                      </h2>
                      <p className="text-base md:text-xl font-bold text-orange-50 mt-1">
                        ماذا تريد أن تفعل اليوم؟ هيا بنا نقوم بمغامرات علاج النطق السعيدة!
                      </p>
                    </div>
                    <div className="text-4xl md:text-6xl animate-bounce">🚀</div>
                  </div>
                </div>

                {/* Live Requests and Tracking Log Section */}
                {renderRequestsLogSection()}

                {/* STACKED CARDS SYSTEM ONLY: flex flex-col gap-6 */}
                <div className="flex flex-col gap-6 w-full">
                  {/* CARD 1: كم تبقى لموعدك؟ (أزرق فاتح #E0F2FE) */}
                  <div className="bg-[#E0F2FE] border-2 border-sky-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[280px]">
                    <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                    <div className="space-y-4 relative z-10">
                      <div className="flex items-center justify-between">
                        <span className="text-sky-950 bg-white/80 border border-sky-100 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          كم تبقى لموعدك؟
                        </span>
                        <span className="text-3xl">⏰</span>
                      </div>

                      {sessionMode !== "none" ? (
                        <>
                          <div className="space-y-1.5">
                            <SessionCountdownDisplay
                              sessionMode={sessionMode}
                              className="text-3xl font-black text-sky-950 font-mono tracking-wider bg-white/80 py-3 px-4 rounded-xl inline-block border border-sky-100 shadow-sm"
                            />
                          </div>

                          <div className="p-3 bg-white/60 rounded-2xl border border-sky-100 inline-block">
                            <p className="text-[10px] text-sky-600 font-bold">
                              الأخصائية المحبوبة:
                            </p>
                            <p className="text-xs font-black text-sky-950">أ. أمينة</p>
                          </div>

                          {sessionMode === "ready" && (
                            <div className="pt-2">
                              <button
                                onClick={() => setInVideoCall(true)}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs py-3 px-5 rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transform active:scale-95 transition-all text-center border-b-4 border-emerald-700 w-full"
                              >
                                <Video className="h-4 w-4" />
                                <span>دخول الجلسة المباركة 🚪</span>
                              </button>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="bg-white/80 rounded-2xl p-4 border border-sky-100 text-center space-y-1.5">
                          <p className="text-sm font-black text-sky-950">لا يوجد موعد قادم</p>
                          <p className="text-xs text-sky-600 font-semibold leading-relaxed">
                            اضغط بالأسفل لحجز جلسة ممتعة لتعلّم الأصوات!
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CARD 2: تمارين اليوم 🦁 (أصفر فاتح #FEF9C3) */}
                  {sentExercise && getSentExerciseCategory(sentExercise) === "speech" ? (
                    <div className="bg-[#FEF9C3] border-2 border-yellow-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                      <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                      <div className="space-y-4 relative z-10 w-full">
                        <div className="flex items-center justify-between">
                          <span className="text-amber-900 bg-white/80 border border-yellow-105 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 font-sans">
                            <Dumbbell className="h-4 w-4 text-amber-600" />
                            تمرين اليوم {sentExercise.icon || "🦁"}
                          </span>
                          <span className="text-3xl">{sentExercise.icon || "🦁"}</span>
                        </div>

                        <div>
                          <h3 className="text-base font-black text-amber-950 font-sans leading-tight">
                            {sentExercise.name}
                          </h3>
                          <p className="text-xs font-semibold text-amber-900/85 mt-2 leading-relaxed">
                            {sentExercise.description}
                          </p>
                          {sentExercise.duration && (
                            <div className="flex items-center gap-1 mt-2 text-xs font-black text-amber-800">
                              <span>⏱️ المدة:</span>
                              <span>{sentExercise.duration}</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-4">
                          {!exerciseFinishedChild ? (
                            <ExerciseVideoPlayer
                              exerciseId={sentExercise?.id || "speech_child_1"}
                              exerciseName={sentExercise?.name || "تمرين نطق مخارج الحروف للأطفال"}
                              category="speech"
                              videoUrl="/videos/exercise-speech.mp4"
                              title={sentExercise?.name || "تمرين النطق اليومي"}
                              isFinished={exerciseFinishedChild}
                              onFinish={() => {
                                setExerciseFinishedChild(true);
                              }}
                            />
                          ) : (
                            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 space-y-3 font-sans">
                              <p className="text-xs text-emerald-800 font-extrabold text-center">
                                أحسنت! كيف كان لفظك اليوم؟ قيم نفسك:
                              </p>
                              <div className="flex justify-center gap-1.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRatingChild(star)}
                                    onMouseEnter={() => setHoverRatingChild(star)}
                                    onMouseLeave={() => setHoverRatingChild(0)}
                                    className="focus:outline-none transition-transform hover:scale-115 active:scale-95"
                                  >
                                    <Star
                                      className={`h-8 w-8 transition-colors ${
                                        star <= (hoverRatingChild || ratingChild)
                                          ? "fill-yellow-400 text-yellow-500"
                                          : "text-slate-200"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                              {ratingChild > 0 && (
                                <p className="text-xs text-emerald-600 font-extrabold animate-pulse text-center font-sans">
                                  تقييمك الذكي ({ratingChild} نجوم) مذهل ورائع! ⭐🏆
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-6">
                        {/* Exit/Finish button is visible as long as the video has not been finished yet */}
                        {!exerciseFinishedChild && (
                          <button
                            onClick={() => {
                              setExerciseFinishedChild(true);
                              setIsVideoPlayingChild(false);
                            }}
                            className="w-full bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all text-center border-b-4 border-[#10B981]/80 transform active:scale-95 font-sans"
                          >
                            <span>لقد أنهيت التمرين ✅</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#FEF9C3] border-2 border-yellow-200 rounded-3xl p-6 shadow-md flex flex-col justify-center items-center text-center transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                      <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />
                      <div className="relative z-10 space-y-4 flex flex-col items-center">
                        <div className="h-16 w-16 rounded-full bg-yellow-100 text-yellow-600 flex items-center justify-center">
                          <Dumbbell className="h-8 w-8" />
                        </div>
                        <p className="text-base font-black text-amber-950 max-w-xs leading-relaxed">
                          لا توجد تمارين اليوم. تواصل مع مختصك لإرسال تمرين.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* CARD 3: هيا نلعب! ✨ (أخضر فاتح #DCFCE7) */}
                  <div className="bg-[#DCFCE7] border-2 border-emerald-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                    <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                    {isLensActiveChild && (
                      <div className="absolute inset-0 bg-black/80 z-20 flex flex-col items-center justify-center p-6 text-center animate-pulse">
                        <div className="absolute top-4 right-4 flex items-center gap-1 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                          <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                          الكاميرا نشطة 📸
                        </div>
                        <div className="text-white space-y-2 select-none">
                          <p className="text-base font-black text-emerald-400">
                            الكاميرا والواقع المعزز قيد التشغيل...
                          </p>
                          <p className="text-xs font-bold text-sky-100 leading-snug">
                            🦁 قل 'أسد' وحرك يديك كالبطل أمام الكاميرا!
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsLensActiveChild(false);
                          }}
                          className="mt-4 bg-white/20 hover:bg-white/30 text-white rounded-xl py-1 px-3 text-[10px] font-black transition-all cursor-pointer"
                        >
                          إغلاق الكاميرا
                        </button>
                      </div>
                    )}

                    <div className="space-y-4 relative z-10 w-full text-right">
                      <div className="flex items-center justify-between">
                        <span className="text-emerald-950 bg-white/80 border border-emerald-100 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 font-sans">
                          <Camera className="h-4 w-4 text-emerald-600" />
                          هيا نلعب بالواقع المعزز ✨
                        </span>
                        <span className="text-3xl">🎮</span>
                      </div>

                      <div>
                        <h3 className="text-base font-black text-emerald-950 font-sans leading-tight">
                          لعبة تقليد وتحليل الصوت ثلاثي الأبعاد
                        </h3>
                        <p className="text-xs text-[#047857]/80 font-semibold mt-1 font-sans">
                          اضغط على الكاميرا وابدأ لعبة تقليد الأصوات
                        </p>
                      </div>

                      <div
                        onClick={() => setIsLensActiveChild(true)}
                        className="w-full aspect-video rounded-2xl bg-white border border-emerald-100 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-emerald-100/30 transition-all p-4 border-dashed"
                      >
                        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center transition-transform hover:scale-110 shadow-inner">
                          <Camera className="h-6 w-6" />
                        </div>
                        <p className="text-[10px] font-black text-emerald-800 text-center font-sans">
                          اضغط لفتح الكاميرا والاندماج الصوتي 🚀
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* CARD 4: أدخل العالم الافتراضي (وردي فاتح #FCE7F3 - طفل فقط!) */}
                  <div className="bg-[#FCE7F3] border-2 border-pink-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                    <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                    <div className="space-y-4 relative z-10 w-full font-sans text-right">
                      <div className="flex items-center justify-between">
                        <span className="text-pink-900 bg-white/80 border border-pink-100 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 font-sans">
                          <Sparkles className="h-4 w-4 text-pink-600" />
                          أدخل العالم الافتراضي
                        </span>
                        <span className="text-3xl">🦄</span>
                      </div>

                      <div className="space-y-1.5 text-right w-full">
                        <h3 className="text-lg font-black text-pink-950 font-sans leading-tight">
                          عالم تفاعلي مرح ثلاثي الأبعاد 🦄
                        </h3>
                        <p className="text-xs md:text-sm text-pink-850 font-bold leading-relaxed">
                          ألعاب ومؤثرات ومكافآت مرحة تجعل عملية علاج النطق رحلة ممتلئة بالحياة
                          والمؤثرات الطريفة
                        </p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <button
                        onClick={() => setIsVirtualWorldActive(true)}
                        className="w-full bg-pink-600 hover:bg-pink-700 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transform active:scale-95 transition-all text-center border-b-4 border-pink-800"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>ابدأ الآن</span>
                      </button>
                    </div>
                  </div>

                  {/* CARD 5: التواصل مع المختص (خلفية بنفسجية فاتحة #E0E7FF - طفل) */}
                  <div className="bg-[#E0E7FF] border-2 border-indigo-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                    <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                    <div className="space-y-4 relative z-10 w-full text-right font-sans">
                      <div className="flex items-center justify-between">
                        <span className="text-indigo-900 bg-white/80 border border-indigo-100 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5">
                          <MessageSquare className="h-4 w-4 text-indigo-600" />
                          التواصل مع المختص
                        </span>
                        <span className="text-3xl">👩‍⚕️</span>
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-lg font-black text-indigo-950 leading-tight">
                          تواصل مباشر مع المختص 🗣️
                        </h3>
                        <p className="text-xs text-indigo-900/85 font-semibold leading-relaxed">
                          هل لديك سؤال أو ترغب في إرسال تمرين مسجل للمختص؟ تواصل مباشرة من هنا!
                        </p>
                      </div>

                      <div className="p-3 bg-white/60 rounded-2xl border border-indigo-100 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#3B82F6] text-white flex items-center justify-center text-xs font-bold font-mono">
                          أمينة
                        </div>
                        <div>
                          <p className="text-xs text-[#3B82F6] font-black">المعالج المتابع:</p>
                          <p className="text-xs text-slate-700 font-bold">
                            أ. أمينة بوقرة (أخصائي أرطوفونيا)
                          </p>
                        </div>
                      </div>

                      {/* 4 Icon Buttons Row */}
                      <div className="grid grid-cols-4 gap-2 pt-2">
                        {/* 1. Video call */}
                        <button
                          onClick={() => setInVideoCall(true)}
                          className="bg-white hover:bg-indigo-50 border border-indigo-150 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="مكالمة فيديو"
                        >
                          <Video className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">فيديو</span>
                        </button>

                        {/* 2. Voice Call */}
                        <button
                          onClick={() => setShowVoiceModal(true)}
                          className="bg-white hover:bg-indigo-50 border border-indigo-150 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="اتصال صوتي"
                        >
                          <Phone className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">صوت</span>
                        </button>

                        {/* 3. Record voice */}
                        <button
                          onClick={() => setShowRecordModal(true)}
                          className="bg-white hover:bg-indigo-50 border border-indigo-150 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="تسجيل صوتي"
                        >
                          <Mic className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">تسجيل</span>
                        </button>

                        {/* 4. Send File */}
                        <button
                          onClick={() => setShowUploadModal(true)}
                          className="bg-white hover:bg-indigo-50 border border-indigo-150 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="إرسال ملف"
                        >
                          <Paperclip className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">إرسال</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "psych" && (
              <>
                {/* Playful Colorful Welcome Header */}
                <div className="bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl shadow-teal-100/50">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl transform translate-x-12 -translate-y-12" />
                  <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl transform -translate-x-12 translate-y-12" />

                  <div className="relative z-10 space-y-2 flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl md:text-5xl font-black text-white drop-shadow-sm">
                        مرحباً يا بطل في عالم المشاعر! 🧠🌟
                      </h2>
                      <p className="text-base md:text-xl font-bold text-teal-50 mt-1">
                        هيا بنا نقوم بمغامرات التركيز والاسترخاء مع رفاقنا اللطيفين!
                      </p>
                    </div>
                    <div className="text-4xl md:text-6xl animate-bounce">🧠</div>
                  </div>
                </div>

                {/* Live Requests and Tracking Log Section */}
                {renderRequestsLogSection()}

                {/* STACKED CARDS SYSTEM */}
                <div className="flex flex-col gap-6 w-full">
                  {/* CARD 1: كم تبقى لموعدك؟ */}
                  <div className="bg-[#E0F2FE] border-2 border-sky-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[280px]">
                    <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                    <div className="space-y-4 relative z-10">
                      <div className="flex items-center justify-between">
                        <span className="text-sky-950 bg-white/80 border border-sky-100 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          كم تبقى لموعد جلسة الدعم النفسي؟
                        </span>
                        <span className="text-3xl">⏰</span>
                      </div>

                      {sessionMode !== "none" ? (
                        <>
                          <div className="space-y-1.5">
                            <SessionCountdownDisplay
                              sessionMode={sessionMode}
                              className="text-3xl font-black text-sky-950 font-mono tracking-wider bg-white/80 py-3 px-4 rounded-xl inline-block border border-sky-100 shadow-sm"
                            />
                          </div>

                          <div className="p-3 bg-white/60 rounded-2xl border border-sky-100 inline-block">
                            <p className="text-[10px] text-sky-600 font-bold">
                              الأخصائي النفسي المحبوب:
                            </p>
                            <p className="text-xs font-black text-sky-950">أ. كمال بوشارب</p>
                          </div>

                          {sessionMode === "ready" && (
                            <div className="pt-2">
                              <button
                                onClick={() => setInVideoCall(true)}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs py-3 px-5 rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transform active:scale-95 transition-all text-center border-b-4 border-emerald-700 w-full"
                              >
                                <Video className="h-4 w-4" />
                                <span>دخول الجلسة المباركة 🚪</span>
                              </button>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="bg-white/80 rounded-2xl p-4 border border-sky-100 text-center space-y-1.5">
                          <p className="text-sm font-black text-sky-950">لا يوجد موعد قادم</p>
                          <p className="text-xs text-sky-600 font-semibold leading-relaxed">
                            تواصل مع أخصائي الدعم النفسي لحجز جلسة مميزة!
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CARD 2: تمارين اليوم */}
                  {sentExercise && getSentExerciseCategory(sentExercise) === "psychology" ? (
                    <div className="bg-[#FEF9C3] border-2 border-yellow-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                      <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                      <div className="space-y-4 relative z-10 w-full">
                        <div className="flex items-center justify-between">
                          <span className="text-amber-900 bg-white/80 border border-yellow-105 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 font-sans">
                            <Dumbbell className="h-4 w-4 text-amber-600" />
                            تمرين اليوم {sentExercise.icon || "🧘"}
                          </span>
                          <span className="text-3xl">{sentExercise.icon || "🧘"}</span>
                        </div>

                        <div>
                          <h3 className="text-base font-black text-amber-950 font-sans leading-tight">
                            {sentExercise.name}
                          </h3>
                          <p className="text-xs font-semibold text-amber-900/85 mt-2 leading-relaxed">
                            {sentExercise.description}
                          </p>
                          {sentExercise.duration && (
                            <div className="flex items-center gap-1 mt-2 text-xs font-black text-amber-800">
                              <span>⏱️ المدة:</span>
                              <span>{sentExercise.duration}</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-4">
                          {!exerciseFinishedPsychChild ? (
                            <ExerciseVideoPlayer
                              exerciseId={sentExercise?.id || "psych_child_1"}
                              exerciseName={sentExercise?.name || "تمرين الهدوء والاسترخاء للأطفال"}
                              category="psychology"
                              videoUrl="/videos/exercise-psychology.mp4"
                              title={sentExercise?.name || "تمرين الهدوء والاسترخاء"}
                              isFinished={exerciseFinishedPsychChild}
                              onFinish={() => {
                                setExerciseFinishedPsychChild(true);
                              }}
                            />
                          ) : (
                            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 space-y-3 font-sans">
                              <p className="text-xs text-emerald-800 font-extrabold text-center">
                                أحسنت! كيف تشعر الآن بعد تمرين الهدوء؟ قيم نفسك:
                              </p>
                              <div className="flex justify-center gap-1.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRatingPsychChild(star)}
                                    onMouseEnter={() => setHoverRatingPsychChild(star)}
                                    onMouseLeave={() => setHoverRatingPsychChild(0)}
                                    className="focus:outline-none transition-transform hover:scale-115 active:scale-95"
                                  >
                                    <Star
                                      className={`h-8 w-8 transition-colors ${
                                        star <= (hoverRatingPsychChild || ratingPsychChild)
                                          ? "fill-yellow-404 text-yellow-500"
                                          : "text-slate-200"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                              {ratingPsychChild > 0 && (
                                <p className="text-xs text-emerald-600 font-extrabold animate-pulse text-center font-sans">
                                  شعورك بالاسترخاء رائع جدًا يا بطل! ⭐🏆
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-6">
                        {!exerciseFinishedPsychChild && (
                          <button
                            onClick={() => {
                              setExerciseFinishedPsychChild(true);
                              setIsVideoPlayingPsychChild(false);
                            }}
                            className="w-full bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all text-center border-b-4 border-[#10B981]/80 transform active:scale-95 font-sans"
                          >
                            <span>لقد أنهيت التمرين ✅</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#FEF9C3] border-2 border-yellow-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                      <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                      <div className="space-y-4 relative z-10 w-full">
                        <div className="flex items-center justify-between">
                          <span className="text-amber-900 bg-white/80 border border-yellow-105 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 font-sans">
                            <Dumbbell className="h-4 w-4 text-amber-600" />
                            تمرين الهدوء والاسترخاء اليوم 🧸
                          </span>
                          <span className="text-3xl">🧸</span>
                        </div>

                        <div>
                          <h3 className="text-base font-black text-amber-950 font-sans leading-tight">
                            مغامرة الدب الهادئ والتحكم بالمشاعر
                          </h3>
                          <p className="text-xs font-semibold text-amber-900/85 mt-2 leading-relaxed">
                            استمع للأخصائي في الفيديو وتعلّم كيف يتنفس الدب بلطف ويعبر عن مشاعر
                            الهدوء والسلام دون غضب!
                          </p>
                        </div>

                        <div className="space-y-4">
                          {!exerciseFinishedPsychChild ? (
                            <ExerciseVideoPlayer
                              exerciseId="psych_child_default"
                              exerciseName="مغامرة الدب الهادئ والتحكم بالمشاعر"
                              category="psychology"
                              videoUrl="/videos/exercise-psychology.mp4"
                              title="مغامرة الدب الهادئ والتحكم بالمشاعر"
                              isFinished={exerciseFinishedPsychChild}
                              onFinish={() => {
                                setExerciseFinishedPsychChild(true);
                              }}
                            />
                          ) : (
                            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100 space-y-3 font-sans">
                              <p className="text-xs text-emerald-800 font-extrabold text-center">
                                أحسنت! كيف تشعر الآن بعد تمرين الهدوء؟ قيم نفسك:
                              </p>
                              <div className="flex justify-center gap-1.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRatingPsychChild(star)}
                                    onMouseEnter={() => setHoverRatingPsychChild(star)}
                                    onMouseLeave={() => setHoverRatingPsychChild(0)}
                                    className="focus:outline-none transition-transform hover:scale-115 active:scale-95"
                                  >
                                    <Star
                                      className={`h-8 w-8 transition-colors ${
                                        star <= (hoverRatingPsychChild || ratingPsychChild)
                                          ? "fill-yellow-404 text-yellow-500"
                                          : "text-slate-200"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                              {ratingPsychChild > 0 && (
                                <p className="text-xs text-emerald-600 font-extrabold animate-pulse text-center font-sans">
                                  شعورك بالاسترخاء رائع جدًا يا بطل! ⭐🏆
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-6">
                        {!exerciseFinishedPsychChild && (
                          <button
                            onClick={() => {
                              setExerciseFinishedPsychChild(true);
                              setIsVideoPlayingPsychChild(false);
                            }}
                            className="w-full bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all text-center border-b-4 border-[#10B981]/80 transform active:scale-95 font-sans"
                          >
                            <span>لقد أنهيت التمرين ✅</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* CARD 3: هيا نلعب بالواقع المعزز */}
                  <div className="bg-[#DCFCE7] border-2 border-emerald-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                    <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                    {isLensActivePsychChild && (
                      <div className="absolute inset-0 bg-black/80 z-20 flex flex-col items-center justify-center p-6 text-center animate-pulse">
                        <div className="absolute top-4 right-4 flex items-center gap-1 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                          <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                          الكاميرا نشطة 📸
                        </div>
                        <div className="text-white space-y-2 select-none">
                          <p className="text-base font-black text-emerald-400">
                            مرآة المشاعر والواقع المعزز قيد التشغيل...
                          </p>
                          <p className="text-xs font-bold text-sky-100 leading-snug">
                            ابتسم واصنع تعبيراً سعيداً وجميلاً أمام الكاميرا! 🧒😊
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsLensActivePsychChild(false);
                          }}
                          className="mt-4 bg-white/20 hover:bg-white/30 text-white rounded-xl py-1 px-3 text-[10px] font-black transition-all cursor-pointer"
                        >
                          إغلاق الكاميرا
                        </button>
                      </div>
                    )}

                    <div className="space-y-4 relative z-10 w-full text-right">
                      <div className="flex items-center justify-between">
                        <span className="text-emerald-950 bg-white/80 border border-emerald-100 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 font-sans">
                          <Camera className="h-4 w-4 text-emerald-600" />
                          هيا نلعب بمرآة المشاعر بالواقع المعزز ✨
                        </span>
                        <span className="text-3xl">🎮</span>
                      </div>

                      <div>
                        <h3 className="text-base font-black text-emerald-950 font-sans leading-tight">
                          تحدي تعبيرات الوجه السعيدة والضحك التفاعلي
                        </h3>
                        <p className="text-xs text-[#047857]/80 font-semibold mt-1 font-sans">
                          اضغط على الكاميرا وقم بتقليد وجوه المشاعر السعيدة والهدوء
                        </p>
                      </div>

                      <div
                        onClick={() => setIsLensActivePsychChild(true)}
                        className="w-full aspect-video rounded-2xl bg-white border border-emerald-100 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-emerald-100/30 transition-all p-4 border-dashed"
                      >
                        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center transition-transform hover:scale-110 shadow-inner">
                          <Camera className="h-6 w-6" />
                        </div>
                        <p className="text-[10px] font-black text-emerald-800 text-center font-sans">
                          اضغط لفتح كاميرا تقليد المشاعر 🚀
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* CARD 4: أدخل العالم الافتراضي */}
                  <div className="bg-[#FCE7F3] border-2 border-pink-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                    <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                    <div className="space-y-4 relative z-10 w-full font-sans text-right">
                      <div className="flex items-center justify-between">
                        <span className="text-pink-900 bg-white/80 border border-pink-100 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5 font-sans">
                          <Sparkles className="h-4 w-4 text-pink-600" />
                          أدخل عالم التأمل والهدوء ثلاثي الأبعاد
                        </span>
                        <span className="text-3xl">🦄</span>
                      </div>

                      <div className="space-y-1.5 text-right w-full">
                        <h3 className="text-lg font-black text-pink-950 font-sans leading-tight">
                          عالم الاسترخاء والتنفس اليقظ 🦄
                        </h3>
                        <p className="text-xs md:text-sm text-pink-850 font-bold leading-relaxed">
                          جولة تفاعلية رائعة في غابة المشاعر والزهور العجيبة لمساعدة البطل على النوم
                          والاسترخاء بعمق وسعادة!
                        </p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <button
                        onClick={() => setIsVirtualWorldActive(true)}
                        className="w-full bg-pink-600 hover:bg-pink-700 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transform active:scale-95 transition-all text-center border-b-4 border-pink-800"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>ابدأ الاسترخاء الآن</span>
                      </button>
                    </div>
                  </div>

                  {/* CARD 5: التواصل مع المختص */}
                  <div className="bg-[#E0E7FF] border-2 border-indigo-200 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                    <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/40 rounded-full blur-xl" />

                    <div className="space-y-4 relative z-10 w-full text-right font-sans">
                      <div className="flex items-center justify-between">
                        <span className="text-indigo-900 bg-white/80 border border-indigo-100 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5">
                          <MessageSquare className="h-4 w-4 text-indigo-600" />
                          التواصل مع الأخصائي النفسي
                        </span>
                        <span className="text-3xl">🧠</span>
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-lg font-black text-indigo-950 leading-tight">
                          تواصل مباشر مع معالجك النفسي 🧠
                        </h3>
                        <p className="text-xs text-indigo-900/85 font-semibold leading-relaxed">
                          هل ترغب في توجيه سؤال أو التحدث مع مختص الدعم السلوكي؟ تواصل معه الآن!
                        </p>
                      </div>

                      <div className="p-3 bg-white/60 rounded-2xl border border-indigo-100 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-teal-500 text-white flex items-center justify-center text-xs font-bold font-mono">
                          كمال
                        </div>
                        <div>
                          <p className="text-xs text-teal-600 font-black">المعالج المتابع:</p>
                          <p className="text-xs text-slate-700 font-bold">
                            أ. كمال بوشارب (أخصائي دعم نفسي وسلوكي)
                          </p>
                        </div>
                      </div>

                      {/* 4 Icon Buttons Row */}
                      <div className="grid grid-cols-4 gap-2 pt-2">
                        <button
                          onClick={() => setInVideoCall(true)}
                          className="bg-white hover:bg-indigo-50 border border-indigo-150 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="مكالمة فيديو"
                        >
                          <Video className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">فيديو</span>
                        </button>

                        <button
                          onClick={() => setShowVoiceModal(true)}
                          className="bg-white hover:bg-indigo-50 border border-indigo-150 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="اتصال صوتي"
                        >
                          <Phone className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">صوت</span>
                        </button>

                        <button
                          onClick={() => setShowRecordModal(true)}
                          className="bg-white hover:bg-indigo-50 border border-indigo-150 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="تسجيل صوتي"
                        >
                          <Mic className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">تسجيل</span>
                        </button>

                        <button
                          onClick={() => setShowUploadModal(true)}
                          className="bg-white hover:bg-indigo-50 border border-indigo-150 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="إرسال ملف"
                        >
                          <Paperclip className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">إرسال</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          /* =========================================
             ADULT MODE 👨 (وضع البالغ - 4 بطاقات مرتبة عمودياً)
             ========================================= */
          <div className="space-y-6 animate-fade-in text-slate-900">
            {activeTab === "speech" && (
              <>
                {/* Elegant, calm display header */}
                <div className="bg-gradient-to-r from-slate-900 via-[#3B82F6] to-indigo-950 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl border border-white/5">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl transform translate-x-12 -translate-y-12" />
                  <div className="relative z-10 space-y-2">
                    <span className="bg-sky-500/25 text-sky-300 border border-sky-500/35 px-2.5 py-0.5 rounded-full text-xs font-bold inline-block">
                      مساحة علاج النطق واللغة (الأرطوفونيا)
                    </span>
                    <h2 className="text-2xl md:text-3xl font-black text-white">
                      {beneficiaryAccount?.fullName
                        ? `مرحباً بك، ${beneficiaryAccount.fullName} 👨`
                        : "مرحباً بك 👨"}
                    </h2>
                    <p className="text-sm md:text-base text-slate-300">
                      تابع تقدمك الشخصي، مواعيد الجلسات الطبية القادمة، وتواصل بكل سهولة مع الممارس
                      المختص.
                    </p>
                  </div>
                </div>

                {renderRequestsLogSection()}

                {/* STACKED CARDS SYSTEM ONLY: flex flex-col gap-6 */}
                <div className="flex flex-col gap-6 w-full">
                  {/* CARD 1: مواعيدي (خلفية بيضاء، حدود زرقاء) */}
                  <div className="bg-white border-2 border-indigo-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[280px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                        <h3 className="text-base font-black text-[#3B82F6] flex items-center gap-2">
                          <Calendar className="h-5 w-5 text-indigo-500" />
                          مواعيدي القادمة
                        </h3>
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                          أقرب موعدين
                        </span>
                      </div>

                      {sessionMode !== "none" ? (
                        <div className="space-y-3">
                          {/* Active Session Countdown */}
                          <div className="p-3 bg-slate-50 rounded-xl border border-indigo-50 text-center space-y-1">
                            <p className="text-[10px] font-bold text-slate-500">
                              الوقت المتبقي حتى الجلسة التالية:
                            </p>
                            <SessionCountdownDisplay
                              sessionMode={sessionMode}
                              className="text-2xl font-black text-[#3B82F6] font-mono tracking-wider bg-white py-1.5 px-3 rounded-lg inline-block border border-indigo-100 shadow-sm"
                            />
                          </div>

                          {/* Appointment 1 */}
                          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150 relative space-y-1.5">
                            <span className="absolute left-2.5 top-2.5 h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black text-slate-800">
                                جلسة تصحيح النطق الحية
                              </span>
                              <span className="text-[9px] bg-emerald-50 text-emerald-750 font-black rounded px-1.5 py-0.2">
                                مباشر
                              </span>
                            </div>
                            <div
                              className="flex items-center justify-between text-[11px] text-slate-500 font-semibold"
                              dir="ltr"
                            >
                              <span>اليوم - الساعة 04:30 مساءً</span>
                              <span>أ. أمينة بوقرة</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-slate-500 text-xs">
                          <p>لا توجد مواعيد مخصصة حالياً.</p>
                          <p className="mt-1">يرجى الضغط للتواصل الفوري مع المختص لحجز موعد.</p>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 space-y-2">
                      <SessionReadyStatusButton
                        sessionMode={sessionMode}
                        onEnterCall={() => setInVideoCall(true)}
                        buttonClassName="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer transition-all text-center flex items-center justify-center gap-2 border-b-4 border-emerald-800"
                      />
                    </div>
                  </div>

                  {/* CARD 2: تمارين اليوم 🦁 (خلفية بيضاء، حدود زرقاء - مفعّل للبالغ) */}
                  {sentExercise && getSentExerciseCategory(sentExercise) === "speech" ? (
                    <div className="bg-white border-2 border-indigo-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                          <h3 className="text-base font-black text-[#3B82F6] flex items-center gap-2">
                            <Dumbbell className="h-5 w-5 text-indigo-500" />
                            {sentExercise.name}
                          </h3>
                          <span className="text-[10px] bg-orange-50 text-orange-700 px-2 py-0.5 rounded-full font-bold">
                            تم تصميمه لك
                          </span>
                        </div>

                        <div className="space-y-2 text-right">
                          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                            {sentExercise.description}
                          </p>
                          {sentExercise.duration && (
                            <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                              <span>⏱️ المدة:</span>
                              <span>{sentExercise.duration}</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-4">
                          {/* Video Player */}
                          {!exerciseFinishedAdult ? (
                            <ExerciseVideoPlayer
                              exerciseId={sentExercise?.id || "speech_adult_1"}
                              exerciseName={
                                sentExercise?.name || "تمرين النطق ومخارج الحروف للبالغين"
                              }
                              category="speech"
                              videoUrl="/videos/exercise-speech.mp4"
                              title={sentExercise?.name || "تمرين النطق ومخارج الحروف"}
                              isFinished={exerciseFinishedAdult}
                              onFinish={() => {
                                setExerciseFinishedAdult(true);
                              }}
                            />
                          ) : null}

                          {/* Highly Polished Interactive 5-Star Survey Widget */}
                          {exerciseFinishedAdult && (
                            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center shadow-inner space-y-3">
                              <p className="text-sm font-black text-slate-800">
                                عمل مذهل ومثمر! قيم أداء مخارج الحروف بالنجوم:
                              </p>
                              <div className="flex justify-center gap-2" dir="ltr">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    onMouseEnter={() => setHoverRatingAdult(star)}
                                    onMouseLeave={() => setHoverRatingAdult(0)}
                                    onClick={() => setRatingAdult(star)}
                                    className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                                  >
                                    <Star
                                      className={`h-8 w-8 transition-colors ${
                                        star <= (hoverRatingAdult || ratingAdult)
                                          ? "fill-yellow-405 text-yellow-500"
                                          : "text-slate-300"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                              {ratingAdult > 0 && (
                                <p className="text-xs text-indigo-700 font-extrabold animate-fade-in">
                                  تم حفظ التقييم الخاص بك ({ratingAdult} نجوم) بنجاح وإرساله للمختص.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-4">
                        {!exerciseFinishedAdult && (
                          <button
                            onClick={() => {
                              setExerciseFinishedAdult(true);
                              setIsVideoPlayingAdult(false);
                            }}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all text-center border-b-4 border-emerald-800"
                          >
                            <span>لقد أنهيت التدريب اليومي ✅</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white border-2 border-indigo-100 rounded-3xl p-6 shadow-md flex flex-col justify-center items-center text-center transition-all min-h-[300px]">
                      <div className="space-y-4 flex flex-col items-center">
                        <div className="h-16 w-16 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center">
                          <Dumbbell className="h-8 w-8" />
                        </div>
                        <p className="text-base font-black text-slate-800 max-w-xs leading-relaxed">
                          لا توجد تمارين اليوم. تواصل مع مختصك لإرسال تمرين.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* CARD 3: هيا نلعب بالواقع المعزز (مفعّل للبالغ) */}
                  <div className="bg-white border-2 border-indigo-100 rounded-3xl p-6 shadow-md flex flex-col justify-between transition-all hover:translate-y-[-2px] relative overflow-hidden min-h-[300px]">
                    {isLensActiveAdult && (
                      <div className="absolute inset-0 bg-black/80 z-20 flex flex-col items-center justify-center p-6 text-center animate-pulse">
                        <div className="absolute top-4 right-4 flex items-center gap-1 bg-red-655 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                          <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                          الكاميرا نشطة
                        </div>

                        <div className="text-white space-y-3 select-none">
                          <p className="text-lg font-black text-emerald-400">
                            الكاميرا قيد التشغيل...
                          </p>
                          <p className="text-base font-bold text-sky-100 leading-snug">
                            🦁 قل 'أسد' بصوت عالٍ!
                          </p>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsLensActiveAdult(false);
                          }}
                          className="absolute bottom-4 left-4 bg-white/20 hover:bg-white/30 text-white rounded-xl py-1.5 px-3 text-xs font-black transition-all cursor-pointer"
                        >
                          إغلاق الكاميرا
                        </button>
                      </div>
                    )}

                    <div className="space-y-4 relative z-10 w-full">
                      <div className="flex items-center justify-between">
                        <span className="text-indigo-900 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full text-xs font-black flex items-center gap-1.5">
                          <Camera className="h-4 w-4 text-indigo-600" />
                          تقليف ومعايرة الأصوات بالواقع المعزز 🎮
                        </span>
                        <span className="text-3xl">🎮</span>
                      </div>

                      <div>
                        <h3 className="text-base font-black text-[#3B82F6] font-sans leading-tight">
                          الاختبار التفاعلي المباشر لمخارج الحروف والرموز الصوتية
                        </h3>
                      </div>

                      <div
                        onClick={() => setIsLensActiveAdult(true)}
                        className="w-full aspect-video rounded-2xl bg-slate-50 border border-slate-205 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-indigo-50/50 transition-all p-4 border-dashed"
                      >
                        <div className="w-12 h-12 rounded-full bg-indigo-100 text-[#3B82F6] flex items-center justify-center transition-transform shadow-inner">
                          <Camera className="h-6 w-6" />
                        </div>
                        <p className="text-[10px] font-black text-indigo-950 text-center">
                          اضغط لتنشيط الكاميرا وفتح فحص مخارج الصوت بالواقع المعزز
                        </p>
                      </div>
                    </div>

                    <div className="mt-6">
                      <button
                        onClick={() => setIsLensActiveAdult(true)}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all border-b-4 border-indigo-800"
                      >
                        <Camera className="h-4 w-4" />
                        <span>تنشيط الواقع المعزز</span>
                      </button>
                    </div>
                  </div>

                  {/* CARD 4: متابعة حالتي والتقدم (خلفية بيضاء، حدود زرقاء) */}
                  <div className="bg-white border-2 border-indigo-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                        <h3 className="text-base font-black text-[#3B82F6] flex items-center gap-2">
                          <BarChart className="h-5 w-5 text-indigo-500" />
                          متابعة حالتي والتقدم المستمر
                        </h3>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                          آخر ٥ جلسات علاجية
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 font-semibold">
                        معدل تحسن مخارج الرموز والأصوات اللفظية:
                      </p>

                      {/* Simple Custom Bar Chart widget */}
                      <div className="h-32 flex items-end justify-between gap-3 pt-4 border-b border-slate-200 px-2">
                        {[
                          { session: "ج١", height: "h-12", pct: "35%", active: false },
                          { session: "ج٢", height: "h-16", pct: "45%", active: false },
                          { session: "ج٣", height: "h-20", pct: "60%", active: false },
                          { session: "ج٤", height: "h-24", pct: "75%", active: false },
                          { session: "ج٥", height: "h-28", pct: "90%", active: true },
                        ].map((bar, idx) => (
                          <div
                            key={idx}
                            className="flex-1 flex flex-col items-center gap-1 group relative"
                          >
                            {/* Hover tooltip */}
                            <span className="absolute bottom-full mb-1 bg-slate-900 text-white text-[9px] px-1 md:px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                              {bar.pct}
                            </span>

                            {/* Bar */}
                            <div
                              className={`w-full rounded-t-lg transition-all ${
                                bar.active ? "bg-[#3B82F6]" : "bg-sky-400 hover:bg-sky-500"
                              } ${bar.height} shadow-sm`}
                            />

                            {/* Label */}
                            <span className="text-[9px] font-bold text-slate-500 mt-1">
                              {bar.session}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 text-center">
                      <p className="text-[10px] text-emerald-600 font-extrabold flex items-center justify-center gap-1">
                        ✨ تقرير الجلسة الأخيرة متاح! حققت تحسناً وتفاعلاً بنسبة ٩٠٪
                      </p>
                    </div>
                  </div>

                  {/* CARD 5: التواصل مع المختص (خلفية بيضاء، حدود زرقاء) */}
                  <div className="bg-white border-2 border-indigo-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                        <h3 className="text-base font-black text-[#3B82F6] flex items-center gap-2">
                          <MessageSquare className="h-5 w-5 text-indigo-500" />
                          التواصل مع المختص
                        </h3>
                      </div>

                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                        لديك قنوات اتصال مباشرة آمنة للإجابة على استفساراتك أو لتغيير جدول الحصص
                        والتمارين المنزلية المحددة.
                      </p>

                      <div className="p-3 bg-indigo-50/55 rounded-2xl border border-indigo-100 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#3B82F6] text-white flex items-center justify-center text-xs font-bold font-mono">
                          أمينة
                        </div>
                        <div>
                          <p className="text-xs text-[#3B82F6] font-black">المعالج المتابع:</p>
                          <p className="text-xs text-slate-500 font-semibold">
                            أ. أمينة بوقرة (أخصائي أرطوفونيا)
                          </p>
                        </div>
                      </div>

                      {/* 4 Icon Buttons Row */}
                      <div className="grid grid-cols-4 gap-2 pt-2">
                        {/* 1. Video call */}
                        <button
                          onClick={() => setInVideoCall(true)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-800 animate-fade-in"
                          title="مكالمة فيديو"
                        >
                          <Video className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">فيديو</span>
                        </button>

                        {/* 2. Voice Call */}
                        <button
                          onClick={() => setShowVoiceModal(true)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-800 animate-fade-in"
                          title="اتصال صوتي"
                        >
                          <Phone className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">صوت</span>
                        </button>

                        {/* 3. Record voice */}
                        <button
                          onClick={() => setShowRecordModal(true)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-800 animate-fade-in"
                          title="تسجيل صوتي"
                        >
                          <Mic className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">تسجيل</span>
                        </button>

                        {/* 4. Send File */}
                        <button
                          onClick={() => setShowUploadModal(true)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-800 animate-fade-in"
                          title="إرسال ملف"
                        >
                          <Paperclip className="h-5 w-5 text-indigo-600" />
                          <span className="text-[10px] font-black">إرسال</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-2">
                      <button
                        onClick={() => setShowChatModal(true)}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black py-3.5 px-4 rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="h-4 w-4 text-[#3B82F6]" />
                        <span>مراسلة المختص (دردشة كتابية)</span>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === "psych" && (
              <>
                {/* Elegant, calm display header for Psych */}
                <div className="bg-gradient-to-r from-slate-900 via-teal-600 to-emerald-950 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl border border-white/5">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl transform translate-x-12 -translate-y-12" />
                  <div className="relative z-10 space-y-2">
                    <span className="bg-teal-500/25 text-teal-300 border border-teal-500/35 px-2.5 py-0.5 rounded-full text-xs font-bold inline-block">
                      مساحة الدعم النفسي والتمكين السلوكي
                    </span>
                    <h2 className="text-2xl md:text-3xl font-black text-white">
                      {beneficiaryAccount?.fullName
                        ? `مرحباً بك، ${beneficiaryAccount.fullName} 👨`
                        : "مرحباً بك 👨"}
                    </h2>
                    <p className="text-sm md:text-base text-slate-300">
                      تابع برامج الإرشاد النفسي والسلوكي المتكاملة، وطبق تمارين الاسترخاء والتأمل
                      للتغلب على الضغوط اليومية وصعوبات النطق النفسية.
                    </p>
                  </div>
                </div>

                {renderRequestsLogSection()}

                {/* STACKED CARDS SYSTEM ONLY: flex flex-col gap-6 */}
                <div className="flex flex-col gap-6 w-full">
                  {/* CARD 1: مواعيدي وجدول جلسات الدعم النفسي */}
                  <div className="bg-white border-2 border-teal-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[280px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                        <h3 className="text-base font-black text-teal-600 flex items-center gap-2">
                          <Calendar className="h-5 w-5 text-teal-500" />
                          مواضيع وجدول جلسات الإرشاد النفسي القادمة
                        </h3>
                        <span className="text-[10px] bg-teal-50 text-teal-755 px-2 py-0.5 rounded-full font-bold">
                          جلسة الإرشاد القادمة
                        </span>
                      </div>

                      {sessionMode !== "none" ? (
                        <div className="space-y-3">
                          {/* Active Session Countdown */}
                          <div className="p-3 bg-slate-50 rounded-xl border border-teal-50 text-center space-y-1">
                            <p className="text-[10px] font-bold text-slate-500">
                              الوقت المتبقي حتى الجلسة التالية:
                            </p>
                            <SessionCountdownDisplay
                              sessionMode={sessionMode}
                              className="text-2xl font-black text-teal-600 font-mono tracking-wider bg-white py-1.5 px-3 rounded-lg inline-block border border-teal-100 shadow-sm"
                            />
                          </div>

                          {/* Appointment 1 */}
                          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-150 relative space-y-1.5">
                            <span className="absolute left-2.5 top-2.5 h-2 w-2 rounded-full bg-teal-600 animate-pulse" />
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black text-slate-800">
                                جلسة التمكين السلوكي والتحكم بالقلق
                              </span>
                              <span className="text-[9px] bg-emerald-50 text-emerald-750 font-black rounded px-1.5 py-0.2">
                                مباشر
                              </span>
                            </div>
                            <div
                              className="flex items-center justify-between text-[11px] text-slate-500 font-bold"
                              dir="ltr"
                            >
                              <span>اليوم - الساعة 04:30 مساءً</span>
                              <span className="text-teal-700">أ. كمال بوشارب</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-slate-500 text-xs">
                          <p>لا توجد مواعيد مخصصة حالياً.</p>
                          <p className="mt-1">
                            يرجى الضغط للتواصل الفوري مع المختص النفسي لحجز موعد.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-6 space-y-2">
                      <SessionReadyStatusButton
                        sessionMode={sessionMode}
                        onEnterCall={() => setInVideoCall(true)}
                        buttonClassName="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer transition-all text-center flex items-center justify-center gap-2 border-b-4 border-emerald-800"
                      />
                    </div>
                  </div>

                  {/* CARD 2: تمارين الاسترخاء وإعادة التأهيل السلوكي اليوم 🧘 */}
                  {sentExercise && getSentExerciseCategory(sentExercise) === "psychology" ? (
                    <div className="bg-white border-2 border-teal-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                          <h3 className="text-base font-black text-teal-600 flex items-center gap-2">
                            <Dumbbell className="h-5 w-5 text-teal-500" />
                            {sentExercise.name}
                          </h3>
                          <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-bold">
                            تمرين مخصص اليوم
                          </span>
                        </div>

                        <div className="space-y-2 text-right">
                          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                            {sentExercise.description}
                          </p>
                          {sentExercise.duration && (
                            <div className="flex items-center gap-1 text-xs font-bold text-slate-400">
                              <span>⏱️ المدة الموصى بها: {sentExercise.duration}</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-4 pt-2">
                          {!exerciseFinishedPsychAdult ? (
                            <ExerciseVideoPlayer
                              exerciseId={sentExercise?.id || "psych_adult_1"}
                              exerciseName={
                                sentExercise?.name || "تمرين الاسترخاء والتنفس للبالغين"
                              }
                              category="psychology"
                              videoUrl="/videos/exercise-psychology.mp4"
                              title={sentExercise?.name || "تمرين الاسترخاء والتنفس"}
                              isFinished={exerciseFinishedPsychAdult}
                              onFinish={() => {
                                setExerciseFinishedPsychAdult(true);
                              }}
                            />
                          ) : null}

                          {exerciseFinishedPsychAdult && (
                            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center shadow-inner space-y-3">
                              <p className="text-sm font-black text-slate-800">
                                عمل ممتاز ومريح! قيم مدى تحسن شعورك بالهدوء والراحة بالنجوم:
                              </p>
                              <div className="flex justify-center gap-2" dir="ltr">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    onMouseEnter={() => setHoverRatingPsychAdult(star)}
                                    onMouseLeave={() => setHoverRatingPsychAdult(0)}
                                    onClick={() => setRatingPsychAdult(star)}
                                    className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                                  >
                                    <Star
                                      className={`h-8 w-8 transition-colors ${
                                        star <= (hoverRatingPsychAdult || ratingPsychAdult)
                                          ? "fill-yellow-405 text-yellow-500"
                                          : "text-slate-300"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                              {ratingPsychAdult > 0 && (
                                <p className="text-xs text-emerald-700 font-extrabold animate-fade-in">
                                  شكراً لتقييمك ({ratingPsychAdult} نجوم)! تم تسجيل ردك بنجاح
                                  للأخصائي لمتابعة تقدمك النفسي.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-4">
                        {!exerciseFinishedPsychAdult && (
                          <button
                            onClick={() => {
                              setExerciseFinishedPsychAdult(true);
                              setIsVideoPlayingPsychAdult(false);
                            }}
                            className="w-full bg-[#3B82F6] hover:bg-blue-600 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all text-center border-b-4 border-blue-800"
                          >
                            <span>أكملت التمرين بنجاح ✅</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white border-2 border-teal-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                          <h3 className="text-base font-black text-teal-600 flex items-center gap-2">
                            <Dumbbell className="h-5 w-5 text-teal-500" />
                            تمارين الاسترخاء الذهني والسلوكي اليوم
                          </h3>
                          <span className="text-[10px] bg-teal-50 text-teal-755 px-2 py-0.5 rounded-full font-bold">
                            تمارين المتابعة السلوكية
                          </span>
                        </div>

                        <div className="space-y-2 text-right">
                          <p className="text-xs font-black text-slate-800">
                            🧘 جلسة التأمل الفكري والسيطرة على القلق والضغوط
                          </p>
                          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                            تمرين فيديو توجيهي من الأخصائي لتعلم تقنيات التنفس العميق والتحكم
                            بالاستجابات الانفعالية اليومية. يساعدك على إرخاء العضلات الفكية لتسهيل
                            انسياب الكلام.
                          </p>
                          <div className="flex items-center gap-4 text-[11px] text-slate-400 font-bold pt-1">
                            <span>⏱️ المدة الموصى بها: 15 دقيقة</span>
                            <span>🔥 المستوى: مناسب للجميع</span>
                          </div>
                        </div>

                        <div className="space-y-4 pt-2">
                          {/* Video Player block */}
                          {!exerciseFinishedPsychAdult ? (
                            <ExerciseVideoPlayer
                              exerciseId="psych_adult_default"
                              exerciseName="تمرين فيديو توجيهي لتقنيات التنفس العميق"
                              category="psychology"
                              videoUrl="/videos/exercise-psychology.mp4"
                              title="تمرين التنفس العميق والتحكم بالضغوط"
                              isFinished={exerciseFinishedPsychAdult}
                              onFinish={() => {
                                setExerciseFinishedPsychAdult(true);
                              }}
                            />
                          ) : null}

                          {/* Rating stars */}
                          {exerciseFinishedPsychAdult && (
                            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center shadow-inner space-y-3">
                              <p className="text-sm font-black text-slate-800">
                                عمل ممتاز ومريح! قيم مدى تحسن شعورك بالهدوء والراحة بالنجوم:
                              </p>
                              <div className="flex justify-center gap-2" dir="ltr">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    onMouseEnter={() => setHoverRatingPsychAdult(star)}
                                    onMouseLeave={() => setHoverRatingPsychAdult(0)}
                                    onClick={() => setRatingPsychAdult(star)}
                                    className="p-1 cursor-pointer transition-transform hover:scale-125 focus:outline-none"
                                  >
                                    <Star
                                      className={`h-8 w-8 transition-colors ${
                                        star <= (hoverRatingPsychAdult || ratingPsychAdult)
                                          ? "fill-yellow-405 text-yellow-500"
                                          : "text-slate-300"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                              {ratingPsychAdult > 0 && (
                                <p className="text-xs text-emerald-700 font-extrabold animate-fade-in">
                                  شكراً لتقييمك ({ratingPsychAdult} نجوم)! تم تسجيل ردك بنجاح
                                  للأخصائي لمتابعة تقدمك النفسي.
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-4">
                        {!exerciseFinishedPsychAdult && (
                          <button
                            onClick={() => {
                              setExerciseFinishedPsychAdult(true);
                              setIsVideoPlayingPsychAdult(false);
                            }}
                            className="w-full bg-[#3B82F6] hover:bg-blue-600 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all text-center border-b-4 border-blue-800"
                          >
                            <span>أكملت تمرين الاسترخاء السلوكي بنجاح ✅</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* CARD 3: مرآة المعايرة النفسية والسلوكية بالواقع المعزز 🎭 */}
                  <div className="bg-white border-2 border-teal-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                        <h3 className="text-base font-black text-teal-600 flex items-center gap-2">
                          <Camera className="h-5 w-5 text-teal-500" />
                          مرآة المعايرة النفسية والسلوكية التفاعلية 🎭
                        </h3>
                        <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-bold">
                          تقنية ذكية
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                        استخدم الكاميرا لمراقبة تعبيرات الوجه وممارسة التبسم الهادئ وتقنيات
                        الاسترخاء السلوكي تحت التوجيه الفوري الذكي.
                      </p>

                      {isLensActivePsychAdult && (
                        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl text-center text-white space-y-3 relative overflow-hidden">
                          <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-655 text-white text-[9px] font-black px-2 py-0.5 rounded-full">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping" />
                            الكاميرا نشطة
                          </div>
                          <p className="text-sm font-black text-emerald-400">
                            الكاميرا قيد التشغيل...
                          </p>
                          <p className="text-xs font-bold text-sky-100 leading-snug">
                            قم بالتبسم وممارسة التنفس الهادئ أمام المرآة التفاعلية... 🌟
                          </p>
                          <button
                            onClick={() => setIsLensActivePsychAdult(false)}
                            className="bg-red-500 hover:bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-xl"
                          >
                            إيقاف الكاميرا
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mt-4">
                      {!isLensActivePsychAdult && (
                        <button
                          onClick={() => setIsLensActivePsychAdult(true)}
                          className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-black py-4 px-6 rounded-2xl shadow-md cursor-pointer flex items-center justify-center gap-1.5 transition-all border-b-4 border-teal-850"
                        >
                          <Camera className="h-4 w-4" />
                          <span>تنشيط مرآة المعايرة النفسية 🎭</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* CARD 4: تتبع استقرار الحالة المزاجية والهدوء النفسي 📊 */}
                  <div className="bg-white border-2 border-teal-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                        <h3 className="text-base font-black text-teal-600 flex items-center gap-2">
                          <BarChart className="h-5 w-5 text-teal-500" />
                          معدل استقرار الحالة المزاجية والهدوء النفسي
                        </h3>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                          آخر ٥ جلسات تتبع
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 font-semibold">
                        معدل استقرار التوتر وتحسن الحالة السلوكية للمستفيد:
                      </p>

                      {/* Custom bar chart */}
                      <div className="h-32 flex items-end justify-between gap-3 pt-4 border-b border-slate-200 px-2">
                        {[
                          { session: "ج١", height: "h-14", pct: "40%", active: false },
                          { session: "ج٢", height: "h-16", pct: "50%", active: false },
                          { session: "ج٣", height: "h-20", pct: "65%", active: false },
                          { session: "ج٤", height: "h-24", pct: "75%", active: false },
                          { session: "ج٥", height: "h-28", pct: "85%", active: true },
                        ].map((bar, idx) => (
                          <div
                            key={idx}
                            className="flex-1 flex flex-col items-center gap-1 group relative"
                          >
                            <span className="absolute bottom-full mb-1 bg-slate-900 text-white text-[9px] px-1 md:px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                              {bar.pct}
                            </span>
                            <div
                              className={`w-full rounded-t-lg transition-all ${bar.active ? "bg-teal-600" : "bg-teal-400 hover:bg-teal-500"} ${bar.height} shadow-sm`}
                            />
                            <span className="text-[9px] font-bold text-slate-500 mt-1">
                              {bar.session}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 text-center">
                      <p className="text-[10px] text-teal-600 font-extrabold flex items-center justify-center gap-1">
                        ✨ تقرير الاستقرار النفسي ممتاز! استجاباتك الانفعالية أكثر توازناً وهدوءاً.
                      </p>
                    </div>
                  </div>

                  {/* CARD 5: التواصل مع المختص النفسي */}
                  <div className="bg-white border-2 border-teal-100 rounded-3xl p-6 shadow-md flex flex-col justify-between hover:shadow-lg transition-all min-h-[300px]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                        <h3 className="text-base font-black text-teal-600 flex items-center gap-2">
                          <MessageSquare className="h-5 w-5 text-teal-500" />
                          التواصل مع أخصائي الدعم النفسي
                        </h3>
                      </div>

                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                        لديك قنوات اتصال مباشرة آمنة للتحدث الفوري مع الأخصائي النفسي المتابع، أو
                        طلب استشارة سلوكية عاجلة.
                      </p>

                      <div className="p-3 bg-teal-50/55 rounded-2xl border border-teal-100 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold font-mono">
                          كمال
                        </div>
                        <div>
                          <p className="text-xs text-teal-600 font-black">الأخصائي المتابع:</p>
                          <p className="text-xs text-slate-500 font-semibold">
                            أ. كمال بوشارب (أخصائي دعم نفسي وسلوكي)
                          </p>
                        </div>
                      </div>

                      {/* 4 Icon Buttons Row */}
                      <div className="grid grid-cols-4 gap-2 pt-2">
                        {/* 1. Video call */}
                        <button
                          onClick={() => setInVideoCall(true)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="مكالمة فيديو مع الأخصائي النفسي"
                        >
                          <Video className="h-5 w-5 text-teal-600" />
                          <span className="text-[10px] font-black">فيديو</span>
                        </button>

                        {/* 2. Voice Call */}
                        <button
                          onClick={() => setShowVoiceModal(true)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="اتصال صوتي مع الأخصائي النفسي"
                        >
                          <Phone className="h-5 w-5 text-teal-600" />
                          <span className="text-[10px] font-black">صوت</span>
                        </button>

                        {/* 3. Record voice */}
                        <button
                          onClick={() => setShowRecordModal(true)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="تسجيل رسالة للأخصائي"
                        >
                          <Mic className="h-5 w-5 text-teal-500" />
                          <span className="text-[10px] font-black">تسجيل</span>
                        </button>

                        {/* 4. Send File */}
                        <button
                          onClick={() => setShowUploadModal(true)}
                          className="bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl p-3 flex flex-col items-center justify-center gap-1 shadow-sm transition-all hover:scale-105 cursor-pointer text-slate-850"
                          title="إرسال ملف استشاري"
                        >
                          <Paperclip className="h-5 w-5 text-teal-500" />
                          <span className="text-[10px] font-black">إرسال</span>
                        </button>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col gap-2">
                      <button
                        onClick={() => setShowChatModal(true)}
                        className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black py-3.5 px-4 rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="h-4 w-4 text-teal-600" />
                        <span>مراسلة الأخصائي (دردشة كتابية)</span>
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* IMMERSIVE FULLSCREEN VIRTUAL WORLD GAME (VR Overlay - Child Mode) */}
      {isVirtualWorldActive && (
        <div
          className="fixed inset-0 bg-slate-950 z-50 flex flex-col items-center justify-center p-6 text-center select-none font-sans"
          dir="rtl"
        >
          {/* Futuristic/Virtual background gradients */}
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/40 via-black to-[#1E3A5F]/40" />

          {/* Interactive virtual visual box */}
          <div className="relative z-10 max-w-md w-full space-y-6 bg-slate-900/90 backdrop-blur-md p-8 rounded-3xl border border-purple-500/30 shadow-2xl">
            <div className="w-20 h-20 rounded-full bg-purple-500/15 text-purple-400 flex items-center justify-center mx-auto border border-purple-500/40 animate-pulse">
              <Glasses className="h-10 w-10 text-purple-400" />
            </div>

            <div className="space-y-3">
              <h3 className="text-2xl md:text-3xl font-black text-white leading-tight">
                مرحباً بك في العالم الافتراضي...
              </h3>
              <p className="text-purple-200 text-sm md:text-base font-semibold leading-relaxed">
                استكشف الأصوات من حولك وجرّب نطق الحروف مع رفاقك المجسمين!
              </p>
            </div>

            <div className="p-4 bg-purple-950/45 border border-purple-800/40 rounded-2xl flex items-center gap-3 justify-center text-xs font-black text-emerald-400 animate-bounce">
              <span>🔊 تم تنشيط المعالجة الصوتية ثلاثية الأبعاد!</span>
            </div>

            <button
              onClick={() => setIsVirtualWorldActive(false)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-black text-xs py-4 px-6 rounded-2xl shadow-xl transition-all cursor-pointer border-b-4 border-purple-900 transform active:scale-95"
            >
              خروج من العالم الافتراضي 🚪
            </button>
          </div>
        </div>
      )}

      {/* Elegant Simulated Adult Message Chat Modal */}
      {showChatModal && <PatientChatModal onClose={() => setShowChatModal(false)} />}

      {/* 1. Voice Call Modal (📞 صوت) */}
      {showVoiceModal && (
        <div
          className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4"
          dir="rtl"
        >
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-200 p-6 space-y-6 animate-fade-in text-right font-sans">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <div className="flex items-center gap-2 text-indigo-650">
                <Phone className="h-5 w-5" />
                <h3 className="text-base font-black text-slate-900">اتصال صوتي بالمختص</h3>
              </div>
              <button
                onClick={() => {
                  setShowVoiceModal(false);
                  setIsCallingVoice(false);
                }}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!isCallingVoice ? (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  للاتصال الصوتي بالمختص (أ. أمينة بوقرة)، يرجى النقر على زر الاتصال بالأسفل للبدء.
                </p>
                <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100/50 flex items-center gap-3">
                  <span className="text-2xl">📞</span>
                  <p className="text-xs text-indigo-950 font-bold leading-relaxed">
                    هذا اتصال مشفر وآمن مخصص لمتابعة الحالة الطبية وجلسات التخاطب المنزلية.
                  </p>
                </div>
                <button
                  onClick={() => setIsCallingVoice(true)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs py-3.5 px-4 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Phone className="h-4 w-4 animate-bounce" />
                  <span>اتصال الآن</span>
                </button>
              </div>
            ) : (
              <div className="space-y-6 text-center flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <span className="absolute inline-flex h-16 w-16 rounded-full bg-emerald-400 opacity-75 animate-ping" />
                  <div className="relative h-16 w-16 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                    <Phone className="h-8 w-8" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-base font-black text-slate-900">جاري الاتصال بالمختص...</h4>
                  <p className="text-xs text-slate-400 font-bold animate-pulse">
                    يرجى الانتظار لحين قبول الطبيب للمكالمة
                  </p>
                </div>

                {/* Simulated Audio Waves */}
                <div className="flex gap-1 justify-center items-center h-8">
                  <div
                    className="w-1 bg-emerald-500 h-3 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  />
                  <div
                    className="w-1 bg-emerald-500 h-6 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  />
                  <div
                    className="w-1 bg-emerald-500 h-4 rounded-full animate-bounce"
                    style={{ animationDelay: "0.3s" }}
                  />
                  <div
                    className="w-1 bg-emerald-500 h-7 rounded-full animate-bounce"
                    style={{ animationDelay: "0.4s" }}
                  />
                  <div
                    className="w-1 bg-emerald-500 h-2 rounded-full animate-bounce"
                    style={{ animationDelay: "0.5s" }}
                  />
                </div>

                <button
                  onClick={() => setIsCallingVoice(false)}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-black text-xs py-3.5 px-4 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>إنهاء المكالمة ❌</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Record Voice Modal (🎤 تسجيل) */}
      {showRecordModal && (
        <div
          className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4"
          dir="rtl"
        >
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-200 p-6 space-y-6 animate-fade-in text-right font-sans">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <div className="flex items-center gap-2 text-indigo-650">
                <Mic className="h-5 w-5" />
                <h3 className="text-base font-black text-slate-900">تسجيل صوتي</h3>
              </div>
              <button
                onClick={() => {
                  setShowRecordModal(false);
                  setIsRecordingVoice(false);
                }}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!isRecordingVoice ? (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                  يمكنك تسجيل نطقك للتمارين الحالية بجودة عالية، ليقوم المختص بمراجعتها وتقديم
                  التقييم الملائم.
                </p>
                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex items-center gap-3">
                  <span className="text-2xl">🎤</span>
                  <p className="text-xs text-amber-950 font-bold leading-relaxed">
                    تأكد من الوجود في مكان هادئ والنطق بوضوح تام لضمان دقة التشخيص والتقييم.
                  </p>
                </div>
                <button
                  onClick={() => setIsRecordingVoice(true)}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs py-3.5 px-4 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Mic className="h-4 w-4 animate-pulse" />
                  <span>بدء التسجيل</span>
                </button>
              </div>
            ) : (
              <div className="space-y-6 text-center flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <span className="absolute inline-flex h-16 w-16 rounded-full bg-red-400 opacity-75 animate-ping" />
                  <div className="relative h-16 w-16 rounded-full bg-red-500 text-white flex items-center justify-center">
                    <Mic className="h-8 w-8" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-base font-black text-slate-900">🔴 جاري التسجيل صوتياً...</h4>
                  <p className="text-xs text-slate-400 font-bold">
                    تحدث بوضوح تام لتسجيل مخرج الحروف السليم
                  </p>
                </div>

                {/* Pulse Audio Waveform */}
                <div className="flex gap-1.5 justify-center items-center h-12 w-full max-w-xs bg-slate-50 border rounded-2xl p-3">
                  {[...Array(12)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1.5 bg-red-500 rounded-full animate-bounce"
                      style={{
                        height: `${Math.floor(Math.random() * 32) + 8}px`,
                        animationDelay: `${i * 0.08}s`,
                        animationDuration: "0.6s",
                      }}
                    />
                  ))}
                </div>

                <button
                  onClick={() => {
                    setIsRecordingVoice(false);
                    setShowRecordModal(false);
                    alert("تم حفظ التسجيل وإرساله للمختص بنجاح! 🎉");
                  }}
                  className="w-full bg-[#10B981] hover:bg-emerald-600 text-white font-black text-xs py-3.5 px-4 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>إيقاف وحفظ الإرسال ✅</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Upload File Modal (📎 إرسال) */}
      {showUploadModal && (
        <div
          className="fixed inset-0 bg-black/60 z-40 flex items-center justify-center p-4"
          dir="rtl"
        >
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden border border-slate-200 p-6 space-y-6 animate-fade-in text-right font-sans">
            <div className="flex items-center justify-between border-b pb-3 border-slate-100">
              <div className="flex items-center gap-2 text-indigo-650">
                <Paperclip className="h-5 w-5" />
                <h3 className="text-base font-black text-slate-900">إرسال ملف أو فيديو</h3>
              </div>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadedFile(null);
                }}
                className="p-1 rounded-xl hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                يرجى إرسال ملف أو مقطع فيديو توضيحي لتسجيل الحالة ليقوم الطبيب بمراجعته بشكل دقيق.
              </p>

              {/* Upload Drop Zone */}
              {!uploadedFile ? (
                <div
                  onClick={() => setUploadedFile("تمرين_مخارج_الحروف_أحمد.mp4")}
                  className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-3 cursor-pointer bg-slate-50 hover:bg-indigo-50/20 transition-all"
                >
                  <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center">
                    <Paperclip className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-slate-700">
                      اسحب وأفلت الملفات هنا أو انقر للاختيار
                    </p>
                    <p className="text-[10px] text-slate-400 font-bold mt-1">
                      يدعم الفيديو، الصوت، والصور (الحد الأقصى: ٥٠ ميجابايت)
                    </p>
                  </div>
                  <button className="bg-indigo-600 text-white text-[11px] font-black py-2 px-4 rounded-xl shadow-sm cursor-pointer mt-2">
                    اختيار ملف
                  </button>
                </div>
              ) : (
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">📎</span>
                    <div>
                      <p className="text-xs font-black text-emerald-950">{uploadedFile}</p>
                      <p className="text-[9px] text-emerald-600 font-bold">
                        تم التجهيز للإرسال بنجاح (12.4 ميجابايت)
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setUploadedFile(null)}
                    className="text-xs font-bold text-red-500 hover:text-red-700 underline cursor-pointer"
                  >
                    حذف
                  </button>
                </div>
              )}

              {uploadedFile && (
                <button
                  onClick={() => {
                    setUploadedFile(null);
                    setShowUploadModal(false);
                    alert("تم إرسال الملف بنجاح للمختص! 🚀");
                  }}
                  className="w-full bg-[#10B981] hover:bg-emerald-600 text-white font-black text-xs py-3.5 px-4 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>إرسال الملف إلى الطبيب المختص 🚀</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
