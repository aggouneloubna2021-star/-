/* eslint-disable @typescript-eslint/no-explicit-any */
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LOCAL_SPECIALISTS, getSpecialistServices } from "./search";
import {
  LayoutDashboard,
  Calendar,
  Users,
  BookOpen,
  FileText,
  UserCircle,
  User,
  Settings,
  Bell,
  Video,
  UserCheck,
  ClipboardList,
  Menu,
  X,
  ArrowRight,
  LogOut,
  Inbox,
  Eye,
  Volume2,
  MessageSquare,
  Brain,
  Search,
  Home,
  Compass,
  ChevronDown,
  Clock,
  Trash2,
  CheckCircle,
} from "lucide-react";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      menu: (search.menu as string) || undefined,
      specialistId: search.specialistId ? Number(search.specialistId) : undefined,
      specialist: (search.specialist as string) || undefined,
      specialty: (search.specialty as string) || undefined,
    };
  },
  head: () => ({ meta: [{ title: "لوحة تحكم المختص — تكفل" }] }),
  component: DashboardPage,
});

// Mock patients/sessions data specified
const todaysSessions = [
  { id: 1, name: "أحمد علي", type: "جلسة نطق", time: "10:00 ص", status: "قادمة" },
  { id: 2, name: "سارة محمد", type: "متابعة", time: "11:30 ص", status: "جارية", isHomeVisit: true },
  { id: 3, name: "ياسين بلقاسم", type: "تقييم", time: "09:00 ص", status: "مكتملة" },
];

interface DashboardItem {
  id: string | number;
  patientName: string;
  specialistName: string;
  serviceType?: string;
  time?: string;
  date?: string;
  status: string;
}

const specialists: Record<string, { title: string; field: string }> = {
  "أ. أمينة بوقرة": { title: "أخصائية أرطوفونية", field: "أرطوفونيا" },
  "محمد زروق": { title: "أخصائي أرطوفوني", field: "أرطوفونيا" },
  "أ. سليمة عثماني": { title: "أخصائية أرطوفونية", field: "أرطوفونيا" },
  "أ. ياسين بودبزة": { title: "أخصائي أرطوفوني", field: "أرطوفونيا" },
  "أ. نورة شريفي": { title: "أخصائية أرطوفونية", field: "أرطوفونيا" },
  "أ. هاجر بوعكاز": { title: "أخصائية أرطوفونية", field: "أرطوفونيا" },
  "أ. فريد زواوي": { title: "أخصائي أرطوفوني", field: "أرطوفونيا" },
  "أ. مريم جلابي": { title: "أخصائية أرطوفونية", field: "أرطوفونيا" },
  "أ. إلياس معمري": { title: "أخصائي أرطوفوني", field: "أرطوفونيا" },
  "أ. إكرام بلغول": { title: "أخصائية أرطوفونية", field: "أرطوفونيا" },
  "أ. كمال بوشارب": { title: "أخصائي نفساني", field: "علم النفس" },
  "أ. فاطمة لوصيف": { title: "أخصائية نفسانية", field: "علم النفس" },
  "مراد قادري": { title: "معالج نفسي", field: "علم النفس" },
  "أ. نجاة بلغول": { title: "أخصائية نفسانية", field: "علم النفس" },
  "أ. عبد الحق زواوي": { title: "أخصائي نفساني", field: "علم النفس" },
  "أ. وسيلة معمري": { title: "أخصائية نفسانية", field: "علم النفس" },
  "أ. سامي شريفي": { title: "أخصائي نفساني", field: "علم النفس" },
  "أ. هدى بوعيشة": { title: "أخصائية نفسانية", field: "علم النفس" },
  "أ. رشيد حمداوي": { title: "أخصائي نفساني", field: "علم النفس" },
  "أ. سارة بودبزة": { title: "أخصائية نفسانية", field: "علم النفس" },
  "أحمد جلابي": { title: "مقدم رعاية صحية", field: "تمريض ومرافقة" },
  "سعاد بلقاسم": { title: "مقدمة رعاية صحية", field: "تمريض ومرافقة" },
  "ليلى معمري": { title: "مقدمة رعاية صحية", field: "تمريض ومرافقة" },
  "كريم بوعيشة": { title: "مقدم رعاية صحية", field: "تمريض ومرافقة" },
  "نادية حمداوي": { title: "مقدمة رعاية صحية", field: "تمريض ومرافقة" },
  "إسماعيل شريط": { title: "مقدم رعاية صحية", field: "تمريض ومرافقة" },
  "أ. نجيب زروق": { title: "مقدم رعاية صحية", field: "تمريض ومرافقة" },
  "أ. سامية بلغول": { title: "مقدمة رعاية صحية", field: "تمريض ومرافقة" },
  "أ. فؤاد جلابي": { title: "مقدم رعاية صحية", field: "تمريض ومرافقة" },
  "أ. ملاك شريفي": { title: "مقدمة رعاية صحية", field: "تمريض ومرافقة" },
};

function DashboardPage() {
  const { specialistId, menu, specialist, specialty } = Route.useSearch();
  const urlSpecialty = (specialty || "").trim().toLowerCase();
  const isUrlNursing =
    urlSpecialty === "nursing" || urlSpecialty === "care" || specialty === "تمريض ومرافقة";

  const [activeMenu, setActiveMenu] = useState(() => {
    if (menu) return menu;
    if (isUrlNursing) return "appointments";
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("currentUser");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed?.specialty === "تمريض ومرافقة") return "appointments";
        }
      } catch (e) {
        console.error(e);
      }
    }
    return "dashboard";
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const [isClient, setIsClient] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isTableVisible, setIsTableVisible] = useState(false);

  const [requests, setRequests] = useState<DashboardItem[]>([]);
  const [pendingBookings, setPendingBookings] = useState<DashboardItem[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [exerciseSearchQuery, setExerciseSearchQuery] = useState("");

  // Custom Exercises (saved to localStorage under customExercises)
  const [customExercises, setCustomExercises] = useState<any[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("customExercises");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });
  const [isAddExerciseModalOpen, setIsAddExerciseModalOpen] = useState(false);
  const [exerciseName, setExerciseName] = useState("");
  const [exerciseDescription, setExerciseDescription] = useState("");
  const [exerciseCategory, setExerciseCategory] = useState("نطق");
  const [exerciseFormError, setExerciseFormError] = useState("");

  // Deleted Exercises (IDs saved to localStorage under deletedExercises)
  const [deletedExerciseIds, setDeletedExerciseIds] = useState<(string | number)[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("deletedExercises");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });
  const [exerciseToDelete, setExerciseToDelete] = useState<any | null>(null);

  // Medical Interventions for Nursing / Care Specialists
  const [medicalInterventions, setMedicalInterventions] = useState<any[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem("medicalInterventions");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return [
      {
        id: "int-1",
        patientName: "فاطمة الزهراء",
        interventionType: "قياس المؤشرات الحيوية وفحص السكري",
        medication: "أنسولين سريع المفعول 10 وحدات",
        notes: "المؤشرات الحيوية مستقرة وضغط الدم 12/8.",
        date: "2026-09-28 - 10:30 ص",
      },
      {
        id: "int-2",
        patientName: "الحاج بلقاسم",
        interventionType: "تغيير ضمادات وتعقيم الجرح",
        medication: "مرهم مطهر بيتادين وشاش معقم",
        notes: "التئام الجرح بصورة جيدة بدون علامات التهاب.",
        date: "2026-09-27 - 04:15 م",
      },
      {
        id: "int-3",
        patientName: "سليم بوحفص",
        interventionType: "حقن وريدي ومرافقة علاجية",
        medication: "مضاد حيوي سفترياكسون 1 غرام",
        notes: "تم إعطاء الجرعة ببطء مع مراقبة استجابة المريض.",
        date: "2026-09-26 - 11:00 ص",
      },
    ];
  });
  const [isNewInterventionModalOpen, setIsNewInterventionModalOpen] = useState(false);
  const [interventionPatientName, setInterventionPatientName] = useState("");
  const [interventionType, setInterventionType] = useState("");
  const [interventionMedication, setInterventionMedication] = useState("");
  const [interventionNotes, setInterventionNotes] = useState("");
  const [interventionFormError, setInterventionFormError] = useState("");

  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectingBookingId, setRejectingBookingId] = useState<string | number | null>(null);
  const [rejectReason, setRejectReason] = useState<string>("الموعد غير متاح");
  const [customReasonText, setCustomReasonText] = useState<string>("");

  const [selectedSpecialist, setSelectedSpecialist] = useState<string>(() => {
    if (specialist) {
      const found = LOCAL_SPECIALISTS.find(
        (s) => s.name === specialist || s.specialty === specialist,
      );
      if (found) return found.name;
    }
    if (specialistId) {
      const found = LOCAL_SPECIALISTS.find((s) => s.id === Number(specialistId));
      if (found) return found.name;
    }
    if (typeof window !== "undefined") {
      const storedName = localStorage.getItem("currentSpecialistName");
      if (storedName && storedName !== "اختر المختص...") return storedName;
    }
    if (isUrlNursing) {
      return "أحمد جلابي";
    }
    return "اختر المختص...";
  });
  const currentSpecialistName = selectedSpecialist === "اختر المختص..." ? "" : selectedSpecialist;
  const [isSpecDropdownOpen, setIsSpecDropdownOpen] = useState(false);
  const [specSearchQuery, setSpecSearchQuery] = useState("");

  const [specialistServices, setSpecialistServices] = useState<any[]>([]);
  const [newServiceName, setNewServiceName] = useState("");
  const [newServiceDuration, setNewServiceDuration] = useState("⏱️ 30 دقيقة");

  const getRelativeTime = (id: string | number) => {
    const numId = Number(id);
    if (!numId || isNaN(numId)) return "منذ قليل";
    const ms = Date.now() - numId;
    const mins = Math.floor(ms / 60000);
    if (mins < 1) return "منذ قليل";
    if (mins === 1) return "منذ دقيقة";
    if (mins === 2) return "منذ دقيقتين";
    if (mins < 11) return `منذ ${mins} دقائق`;
    const hours = Math.floor(mins / 60);
    if (hours < 1) return `منذ ${mins} دقيقة`;
    if (hours === 1) return "منذ ساعة";
    if (hours === 2) return "منذ ساعتين";
    if (hours < 11) return `منذ ${hours} ساعات`;
    const days = Math.floor(hours / 24);
    if (days < 1) return `منذ ${hours} ساعة`;
    if (days === 1) return "منذ يوم";
    if (days === 2) return "منذ يومين";
    return `منذ ${days} أيام`;
  };

  const loggedInSpecialistId = (() => {
    if (typeof window === "undefined") return null;
    const storedId = localStorage.getItem("currentSpecialistId");
    if (storedId) return Number(storedId);
    const value = localStorage.getItem("currentSpecialist");
    if (!value) return null;
    try {
      const parsed = JSON.parse(value);
      if (parsed && typeof parsed === "object" && parsed.id) return parsed.id;
    } catch (e) {
      // ignore
    }
    const found = LOCAL_SPECIALISTS.find((s) => s.name === value);
    return found ? found.id : null;
  })();

  const loadAllData = () => {
    const allBookingsRaw = localStorage.getItem("allBookings");
    const takafolRequestsRaw = localStorage.getItem("takafol_requests");
    const pendingBookingsRaw = localStorage.getItem("pendingBookings");

    let combinedRequests: any[] = [];
    let combinedPendingBookings: any[] = [];

    if (allBookingsRaw) {
      try {
        const parsed = JSON.parse(allBookingsRaw);
        if (Array.isArray(parsed)) {
          combinedRequests = [...combinedRequests, ...parsed];
          combinedPendingBookings = [...combinedPendingBookings, ...parsed];
        }
      } catch (e) {
        console.error(e);
      }
    }

    if (takafolRequestsRaw) {
      try {
        const parsed = JSON.parse(takafolRequestsRaw);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            const itemId = item.bookingId || item.id;
            if (
              !combinedRequests.some((existing) => (existing.bookingId || existing.id) === itemId)
            ) {
              combinedRequests.push(item);
            }
          });
        }
      } catch (e) {
        console.error(e);
      }
    }

    if (pendingBookingsRaw) {
      try {
        const parsed = JSON.parse(pendingBookingsRaw);
        if (Array.isArray(parsed)) {
          parsed.forEach((item) => {
            const itemId = item.bookingId || item.id;
            if (
              !combinedPendingBookings.some(
                (existing) => (existing.bookingId || existing.id) === itemId,
              )
            ) {
              combinedPendingBookings.push(item);
            }
          });
        }
      } catch (e) {
        console.error(e);
      }
    }

    setRequests(combinedRequests);
    setPendingBookings(combinedPendingBookings);
  };

  useEffect(() => {
    setIsClient(true);
    loadAllData();
    const interval = setInterval(loadAllData, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (specialist) {
      const found = LOCAL_SPECIALISTS.find(
        (s) => s.name === specialist || s.specialty === specialist,
      );
      if (found) {
        setSelectedSpecialist(found.name);
      }
    } else if (specialistId) {
      const found = LOCAL_SPECIALISTS.find((s) => s.id === Number(specialistId));
      if (found) {
        setSelectedSpecialist(found.name);
      }
    }
  }, [specialist, specialistId]);

  const currentUserObj = (() => {
    if (typeof window === "undefined") return null;
    try {
      const stored = localStorage.getItem("currentUser");
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore
    }
    return null;
  })();

  const currentUserSpecialty =
    currentUserObj && typeof currentUserObj.specialty === "string"
      ? currentUserObj.specialty.trim()
      : "";

  const currentUserEmail =
    currentUserObj && typeof currentUserObj.email === "string"
      ? currentUserObj.email.trim()
      : (() => {
          if (typeof window === "undefined") return "";
          try {
            const spec = localStorage.getItem("currentSpecialist");
            if (spec) {
              const parsed = JSON.parse(spec);
              if (parsed?.email) return parsed.email.trim();
            }
          } catch (e) {
            console.error(e);
          }
          return "";
        })();

  const selectedSpecObj = LOCAL_SPECIALISTS.find((s) => s.name === selectedSpecialist);
  const effectiveSpecialty = isUrlNursing
    ? "تمريض ومرافقة"
    : currentUserSpecialty || selectedSpecObj?.specialty || "أرطوفونيا";
  const isNursing =
    isUrlNursing ||
    effectiveSpecialty === "تمريض ومرافقة" ||
    (!currentUserSpecialty &&
      (selectedSpecObj?.service === "care" || selectedSpecObj?.specialty === "تمريض ومرافقة"));
  const urlSpecialist = LOCAL_SPECIALISTS.find((s) => s.name === specialist);
  const activeSpecialistId =
    urlSpecialist?.id ||
    Number(specialistId) ||
    (() => {
      if (typeof window === "undefined") return null;
      try {
        const storedId = localStorage.getItem("currentSpecialistId");
        if (storedId) return Number(storedId);
      } catch (e) {
        console.error(e);
      }
      return loggedInSpecialistId;
    })();

  useEffect(() => {
    if (selectedSpecObj) {
      const srvs = getSpecialistServices(selectedSpecObj.id, selectedSpecObj.service);
      setSpecialistServices(srvs);
    } else {
      setSpecialistServices([]);
    }
  }, [selectedSpecObj]);

  // Conditional return placed AFTER all hooks to adhere to React Hook Guidelines
  if (isClient && localStorage.getItem("specialistLoggedIn") !== "true") {
    return (
      <div
        className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4 animate-fade-in"
        dir="rtl"
      >
        <div className="bg-white rounded-3xl p-8 md:p-12 text-center shadow-lg border border-slate-105/50 max-w-md w-full space-y-6">
          <div className="h-16 w-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto">
            <UserCircle className="h-10 w-10" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-900 leading-tight">
              ليس لديك صلاحية الوصول. الرجاء الدخول كمختص من صفحة تسجيل الدخول.
            </h2>
          </div>
          <button
            onClick={() => navigate({ to: "/login" })}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] hover:bg-[#0274b0] text-sm font-bold text-white transition-all py-3 shadow cursor-pointer border border-transparent"
          >
            تسجيل الدخول
          </button>
        </div>
      </div>
    );
  }

  const dynamicSpecialistName = selectedSpecialist;

  const handleAddService = () => {
    if (!newServiceName.trim()) return;
    const updated = [
      ...specialistServices,
      { name: newServiceName.trim(), duration: newServiceDuration.trim() },
    ];
    setSpecialistServices(updated);
    setNewServiceName("");
    if (selectedSpecObj) {
      localStorage.setItem(
        `takafol_specialist_services_${selectedSpecObj.id}`,
        JSON.stringify(updated),
      );
    }
  };

  const handleRemoveService = (indexToRemove: number) => {
    const updated = specialistServices.filter((_, idx) => idx !== indexToRemove);
    setSpecialistServices(updated);
    if (selectedSpecObj) {
      localStorage.setItem(
        `takafol_specialist_services_${selectedSpecObj.id}`,
        JSON.stringify(updated),
      );
    }
  };

  // Filter requests/bookings for this specialist
  const myPendingBookings = pendingBookings.filter((b: any) => {
    return b.specialistName === currentSpecialistName;
  });

  const myRequests = requests.filter((r: any) => {
    return r.specialistName === currentSpecialistName;
  });

  // Merge the pending bookings and requests uniquely by ID or bookingId
  const mergedPendingRequests = [
    ...myPendingBookings.filter(
      (b) => b.status === "pending" || b.status === "معلق" || b.status === "بانتظار قبول المختص",
    ),
    ...myRequests.filter(
      (r) => r.status === "pending" || r.status === "معلق" || r.status === "بانتظار قبول المختص",
    ),
  ].reduce((acc: any[], current: any) => {
    const currentId = current.bookingId || current.id;
    if (!acc.some((item) => (item.bookingId || item.id) === currentId)) {
      acc.push(current);
    }
    return acc;
  }, []);

  const pendingCount = mergedPendingRequests.length;

  const getBookingCategoryById = (id: string | number): string => {
    try {
      const allB = localStorage.getItem("allBookings");
      const pendB = localStorage.getItem("pendingBookings");
      const takaB = localStorage.getItem("takafol_requests");

      const listToCheck: any[] = [];
      if (allB) listToCheck.push(...JSON.parse(allB));
      if (pendB) listToCheck.push(...JSON.parse(pendB));
      if (takaB) listToCheck.push(...JSON.parse(takaB));

      const foundItem = listToCheck.find(
        (item: any) => String(item.bookingId || item.id) === String(id),
      );
      if (foundItem) {
        if (foundItem.serviceCategory) return foundItem.serviceCategory;
        if (foundItem.service) return foundItem.service;
        if (foundItem.serviceType) return foundItem.serviceType;
      }
    } catch (e) {
      console.error("Error getting booking category:", e);
    }
    // Fallback to active specialist service
    if (currentSpecialistName) {
      const specObj = LOCAL_SPECIALISTS.find((s) => s.name === currentSpecialistName);
      if (specObj?.service) return specObj.service;
    }
    return "speech";
  };

  const getCustomMessage = (
    serviceCategory: string,
    specialistName: string,
    type: "accepted" | "executing" | "completed" | "rejected",
    extra?: string,
  ): string => {
    const cat = (serviceCategory || "").toLowerCase();
    const isSpeech =
      cat === "speech" || cat === "speech_therapy" || cat.includes("أرطو") || cat.includes("نطق");
    const isPsych =
      cat === "psychology" || cat === "psych" || cat.includes("نفس") || cat.includes("سلوك");
    const isCare =
      cat === "care" || cat === "nursing" || cat.includes("تمريض") || cat.includes("رعاية");

    if (type === "accepted") {
      if (isSpeech) {
        return `تم قبول الجلسة مع المختص: ${specialistName}`;
      }
      if (isPsych) {
        return `تم تأكيد الجلسة مع المختص: ${specialistName}`;
      }
      if (isCare) {
        return `مقدم الرعاية في الطريق إليك (المختص: ${specialistName})`;
      }
      return `تم قبول وحجز موعدك بنجاح مع المختص: ${specialistName}`;
    }

    if (type === "executing") {
      if (isSpeech) {
        return `بدأت جلسة الأرطوفونيا الآن مع الأخصائي: ${specialistName}`;
      }
      if (isPsych) {
        return `بدأت جلسة الدعم النفسي الآن مع الأخصائي: ${specialistName}`;
      }
      if (isCare) {
        return `مقدم الرعاية ${specialistName} يقدم لك الخدمة حالياً.`;
      }
      return `بدأ المختص ${specialistName} تقديم الخدمة لك الآن.`;
    }

    if (type === "completed") {
      if (isSpeech) {
        return `تم اكتمال الجلسة الأرطوفونية بنجاح مع المختص: ${specialistName}. شكراً لك!`;
      }
      if (isPsych) {
        return `تمت جلسة الدعم النفسي بنجاح مع المختص: ${specialistName}. نتمنى لكم راحة مستمرة!`;
      }
      if (isCare) {
        return `اكتملت زيارة الرعاية والتمريض بنجاح مع المختص: ${specialistName}. نتمنى لكم الصحة والعافية!`;
      }
      return `تم اكتمال تقديم الخدمة بنجاح مع المختص: ${specialistName}. شكراً لك!`;
    }

    if (type === "rejected") {
      const reasonText = extra || "الموعد غير متاح";
      if (isSpeech) {
        return `اعتذر أخصائي الأرطوفونيا ${specialistName} عن قبول الجلسة لسبب: ${reasonText}`;
      }
      if (isPsych) {
        return `تعذر تأكيد جلسة الدعم النفسي مع الأخصائي ${specialistName} لسبب: ${reasonText}`;
      }
      if (isCare) {
        return `اعتذر مقدم الرعاية ${specialistName} عن تلبية الطلب حالياً لسبب: ${reasonText}`;
      }
      return `تم اعتذار المختص ${specialistName} عن قبول الطلب لسبب: ${reasonText}`;
    }

    return "";
  };

  const handleAcceptItem = (itemId: string | number) => {
    const updateList = (storedKey: string) => {
      const stored = localStorage.getItem(storedKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            const updated = parsed.map((item: any) => {
              const currentId = item.bookingId || item.id;
              if (String(currentId) === String(itemId)) {
                return { ...item, status: "accepted" };
              }
              return item;
            });
            localStorage.setItem(storedKey, JSON.stringify(updated));
          }
        } catch (e) {
          console.error(e);
        }
      }
    };

    const serviceCat = getBookingCategoryById(itemId);
    const customMsg = getCustomMessage(serviceCat, currentSpecialistName, "accepted");

    updateList("allBookings");
    updateList("pendingBookings");
    updateList("takafol_requests");

    // Add accepted notification to patientNotifications
    try {
      const storedNotifs = localStorage.getItem("patientNotifications");
      const currentNotifs = storedNotifs ? JSON.parse(storedNotifs) : [];
      currentNotifs.unshift({
        id: Date.now(),
        bookingId: itemId,
        type: "accepted",
        specialistName: currentSpecialistName,
        message: customMsg,
        timestamp: new Date().toISOString(),
        isRead: false,
        status: "accepted",
      });
      localStorage.setItem("patientNotifications", JSON.stringify(currentNotifs));
    } catch (e) {
      console.error("Failed to save accepted notification:", e);
    }

    loadAllData();
  };

  const handleRejectItem = (itemId: string | number) => {
    const updateList = (storedKey: string) => {
      const stored = localStorage.getItem(storedKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            const updated = parsed.map((item: any) => {
              const currentId = item.bookingId || item.id;
              if (String(currentId) === String(itemId)) {
                return { ...item, status: "rejected" };
              }
              return item;
            });
            localStorage.setItem(storedKey, JSON.stringify(updated));
          }
        } catch (e) {
          console.error(e);
        }
      }
    };

    const serviceCat = getBookingCategoryById(itemId);
    const customMsg = getCustomMessage(
      serviceCat,
      currentSpecialistName,
      "rejected",
      "الموعد غير متاح",
    );

    updateList("allBookings");
    updateList("pendingBookings");
    updateList("takafol_requests");

    // Add rejected notification to patientNotifications
    try {
      const storedNotifs = localStorage.getItem("patientNotifications");
      const currentNotifs = storedNotifs ? JSON.parse(storedNotifs) : [];
      currentNotifs.unshift({
        id: Date.now(),
        bookingId: itemId,
        type: "rejected",
        specialistName: currentSpecialistName,
        reason: "الموعد غير متاح",
        message: customMsg,
        rejectionDate: new Date().toLocaleDateString("ar-EG"),
        timestamp: new Date().toISOString(),
        isRead: false,
        status: "rejected",
      });
      localStorage.setItem("patientNotifications", JSON.stringify(currentNotifs));
    } catch (e) {
      console.error("Failed to save rejected notification:", e);
    }

    loadAllData();
  };

  const handleStartService = (itemId: string | number) => {
    const updateList = (storedKey: string) => {
      const stored = localStorage.getItem(storedKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            const updated = parsed.map((item: any) => {
              const currentId = item.bookingId || item.id;
              if (String(currentId) === String(itemId)) {
                return { ...item, status: "executing" };
              }
              return item;
            });
            localStorage.setItem(storedKey, JSON.stringify(updated));
          }
        } catch (e) {
          console.error(e);
        }
      }
    };

    const serviceCat = getBookingCategoryById(itemId);
    const customMsg = getCustomMessage(serviceCat, currentSpecialistName, "executing");

    updateList("allBookings");
    updateList("pendingBookings");
    updateList("takafol_requests");

    // Add executing notification to patientNotifications
    try {
      const storedNotifs = localStorage.getItem("patientNotifications");
      const currentNotifs = storedNotifs ? JSON.parse(storedNotifs) : [];
      currentNotifs.unshift({
        id: Date.now(),
        bookingId: itemId,
        type: "executing",
        specialistName: currentSpecialistName,
        message: customMsg,
        timestamp: new Date().toISOString(),
        isRead: false,
        status: "executing",
      });
      localStorage.setItem("patientNotifications", JSON.stringify(currentNotifs));
    } catch (e) {
      console.error("Failed to save executing notification:", e);
    }

    loadAllData();
  };

  const handleCompleteService = (itemId: string | number) => {
    const updateList = (storedKey: string) => {
      const stored = localStorage.getItem(storedKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            const updated = parsed.map((item: any) => {
              const currentId = item.bookingId || item.id;
              if (String(currentId) === String(itemId)) {
                return { ...item, status: "completed" };
              }
              return item;
            });
            localStorage.setItem(storedKey, JSON.stringify(updated));
          }
        } catch (e) {
          console.error(e);
        }
      }
    };

    const serviceCat = getBookingCategoryById(itemId);
    const customMsg = getCustomMessage(serviceCat, currentSpecialistName, "completed");

    updateList("allBookings");
    updateList("pendingBookings");
    updateList("takafol_requests");

    // Add completed notification to patientNotifications
    try {
      const storedNotifs = localStorage.getItem("patientNotifications");
      const currentNotifs = storedNotifs ? JSON.parse(storedNotifs) : [];
      currentNotifs.unshift({
        id: Date.now(),
        bookingId: itemId,
        type: "completed",
        specialistName: currentSpecialistName,
        message: customMsg,
        timestamp: new Date().toISOString(),
        isRead: false,
        status: "completed",
      });
      localStorage.setItem("patientNotifications", JSON.stringify(currentNotifs));
    } catch (e) {
      console.error("Failed to save completed notification:", e);
    }

    loadAllData();
  };

  const confirmRejection = () => {
    if (!rejectingBookingId) return;

    const selectedReasonText = rejectReason === "سبب آخر" ? customReasonText : rejectReason;

    // Define help messages suitable for each reason exactly as requested by user
    let messageText = "";
    switch (rejectReason) {
      case "الموعد غير متاح":
        messageText = "يمكنك اختيار موعد آخر.";
        break;
      case "خارج نطاق التغطية":
        messageText = "يمكنك اختيار مختص آخر.";
        break;
      case "الخدمة غير متوفرة":
        messageText = "يمكنك اختيار خدمة أخرى أو مختصًا آخر.";
        break;
      case "ضغط المواعيد":
        messageText = "يمكنك إعادة المحاولة لاحقًا أو اختيار مختص آخر.";
        break;
      case "سبب آخر":
        messageText = customReasonText;
        break;
      default:
        messageText = customReasonText || "نعتذر عن عدم إمكانية قبول طلبكم في الوقت الحالي.";
    }

    const responseDate =
      new Date().toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }) +
      " " +
      new Date().toLocaleTimeString("ar-EG", {
        hour: "2-digit",
        minute: "2-digit",
      });

    const updateList = (storedKey: string) => {
      const stored = localStorage.getItem(storedKey);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            const updated = parsed.map((item: any) => {
              const currentId = item.bookingId || item.id;
              if (String(currentId) === String(rejectingBookingId)) {
                return {
                  ...item,
                  status: "rejected",
                  rejectionReason: selectedReasonText,
                  rejectionMessage: messageText,
                  rejectionDate: responseDate,
                  specialistName: item.specialistName || currentSpecialistName,
                };
              }
              return item;
            });
            localStorage.setItem(storedKey, JSON.stringify(updated));
          }
        } catch (e) {
          console.error(e);
        }
      }
    };

    const serviceCat = getBookingCategoryById(rejectingBookingId);
    const customMsg = getCustomMessage(
      serviceCat,
      currentSpecialistName,
      "rejected",
      selectedReasonText,
    );

    updateList("allBookings");
    updateList("pendingBookings");
    updateList("takafol_requests");

    // Send notification to patient in localStorage
    try {
      const storedNotifs = localStorage.getItem("patientNotifications");
      const currentNotifs = storedNotifs ? JSON.parse(storedNotifs) : [];
      currentNotifs.unshift({
        id: Date.now(),
        bookingId: rejectingBookingId,
        type: "rejected",
        status: "rejected",
        specialistName: currentSpecialistName,
        reason: selectedReasonText,
        message: customMsg,
        rejectionDate: responseDate,
        timestamp: new Date().toISOString(),
        isRead: false,
      });
      localStorage.setItem("patientNotifications", JSON.stringify(currentNotifs));
    } catch (e) {
      console.error("Failed to save patient notifications:", e);
    }

    setIsRejectModalOpen(false);
    setRejectingBookingId(null);
    loadAllData();
    setToastMessage("تم رفض الطلب بنجاح وإرسال السبب للمريض");
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const psychExercises = [
    {
      id: 1,
      name: "تمرين التنفس العميق 🌬️",
      category: "استرخاء",
      description: "تمرين لتنظيم وتعميق التنفس وتخفيف التوتر وتهدئة الجهاز العصبي.",
      duration: "10 دقائق",
      level: "سهل",
      icon: "🌬️",
      bg: "bg-sky-50 text-[#0284C7]",
    },
    {
      id: 2,
      name: "تمرين الاسترخاء العضلي 🧘",
      category: "استرخاء",
      description: "تمرين شد وإرخاء المجموعات العضلية تدريجياً لتقليل التوتر الجسدي.",
      duration: "15 دقيقة",
      level: "سهل",
      icon: "🧘",
      bg: "bg-indigo-50 text-indigo-600",
    },
    {
      id: 3,
      name: "تمرين التأمل الموجّه 🌙",
      category: "تأمل",
      description: "جلسة تأملية موجهة للتركيز على الحاضر وتصفية الذهن من الأفكار المشتتة.",
      duration: "20 دقيقة",
      level: "متوسط",
      icon: "🌙",
      bg: "bg-purple-50 text-purple-600",
    },
    {
      id: 4,
      name: "تمرين التعبير عن المشاعر 💭",
      category: "وعي ذاتي",
      description: "تمرين لتحديد المشاعر وتسميتها وتفريغها بطريقة صحية وبناءة.",
      duration: "15 دقيقة",
      level: "متوسط",
      icon: "💭",
      bg: "bg-emerald-50 text-emerald-600",
    },
    {
      id: 5,
      name: "تمرين التعامل مع القلق 🧠",
      category: "دعم نفسي",
      description: "تقنيات معرفية وسلوكية للتعرف على محفزات القلق وإدارتها بفعالية.",
      duration: "15 دقيقة",
      level: "متوسط",
      icon: "🧠",
      bg: "bg-amber-50 text-amber-600",
    },
    {
      id: 6,
      name: "تمرين الثقة بالنفس ✨",
      category: "تطوير الذات",
      description: "تمارين لتعزيز الصورة الإيجابية عن الذات وتأكيد القدرات الشخصية.",
      duration: "12 دقيقة",
      level: "سهل",
      icon: "✨",
      bg: "bg-rose-50 text-rose-600",
    },
  ];

  const getCategoryMeta = (cat: string) => {
    switch (cat) {
      case "نطق":
        return { icon: "🗣️", bg: "bg-sky-50 text-[#0284C7]" };
      case "لغة":
        return { icon: "✍️", bg: "bg-emerald-50 text-emerald-600" };
      case "استرخاء":
        return { icon: "🧘", bg: "bg-indigo-50 text-indigo-600" };
      case "تأمل":
        return { icon: "🌙", bg: "bg-purple-50 text-purple-600" };
      case "سلوكي":
        return { icon: "🧠", bg: "bg-amber-50 text-amber-600" };
      case "أخرى":
      default:
        return { icon: "✨", bg: "bg-rose-50 text-rose-600" };
    }
  };

  const handleSaveCustomExercise = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!exerciseName.trim()) {
      setExerciseFormError("يرجى إدخال اسم النشاط");
      return;
    }

    const meta = getCategoryMeta(exerciseCategory);
    const newActivity = {
      id: `custom-${Date.now()}`,
      name: exerciseName.trim(),
      description: exerciseDescription.trim(),
      category: exerciseCategory,
      duration: "15 دقيقة",
      level: "مخصص",
      icon: meta.icon,
      bg: meta.bg,
      specialistEmail: currentUserEmail,
      createdAt: new Date().toISOString(),
    };

    let existing: any[] = [];
    try {
      const stored = localStorage.getItem("customExercises");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          existing = parsed;
        }
      }
    } catch (err) {
      console.error("Failed to read customExercises:", err);
    }

    const updated = [newActivity, ...existing];
    try {
      localStorage.setItem("customExercises", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save customExercises:", err);
    }

    setCustomExercises(updated);
    setIsAddExerciseModalOpen(false);
    setExerciseName("");
    setExerciseDescription("");
    setExerciseCategory("نطق");
    setExerciseFormError("");
    setToastMessage("تمت إضافة النشاط بنجاح!");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleConfirmDeleteExercise = () => {
    if (!exerciseToDelete) return;

    const isCustom = customExercises.some(
      (item) => String(item.id) === String(exerciseToDelete.id),
    );

    if (isCustom) {
      // إذا كان نشاطاً مخصصاً: احذفه من customExercises في localStorage
      const updatedCustom = customExercises.filter(
        (item) => String(item.id) !== String(exerciseToDelete.id),
      );
      setCustomExercises(updatedCustom);
      try {
        localStorage.setItem("customExercises", JSON.stringify(updatedCustom));
      } catch (err) {
        console.error("Failed to update customExercises in localStorage:", err);
      }
    } else {
      // إذا كان النشاط افتراضياً: أضف معرفه إلى قائمة deletedExercises في localStorage
      let existingDeleted: (string | number)[] = [];
      try {
        const stored = localStorage.getItem("deletedExercises");
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            existingDeleted = parsed;
          }
        }
      } catch (err) {
        console.error("Failed to read deletedExercises:", err);
      }

      if (!existingDeleted.includes(exerciseToDelete.id)) {
        const updatedDeleted = [...existingDeleted, exerciseToDelete.id];
        setDeletedExerciseIds(updatedDeleted);
        try {
          localStorage.setItem("deletedExercises", JSON.stringify(updatedDeleted));
        } catch (err) {
          console.error("Failed to save deletedExercises:", err);
        }
      }
    }

    setToastMessage("تم حذف النشاط بنجاح!");
    setTimeout(() => setToastMessage(null), 3000);
    setExerciseToDelete(null);
  };

  const handleSaveIntervention = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!interventionType.trim()) {
      setInterventionFormError("يرجى إدخال نوع التدخل");
      return;
    }

    const newIntervention = {
      id: `int-${Date.now()}`,
      patientName: interventionPatientName.trim() || "مريض عام",
      interventionType: interventionType.trim(),
      medication: interventionMedication.trim() || "—",
      notes: interventionNotes.trim() || "—",
      date: new Date().toLocaleDateString("ar-DZ", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const updated = [newIntervention, ...medicalInterventions];
    setMedicalInterventions(updated);
    try {
      localStorage.setItem("medicalInterventions", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save medicalInterventions:", err);
    }

    setIsNewInterventionModalOpen(false);
    setInterventionPatientName("");
    setInterventionType("");
    setInterventionMedication("");
    setInterventionNotes("");
    setInterventionFormError("");
    setToastMessage("تم تسجيل المداخلة الطبية بنجاح!");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const defaultInterventionsOrExercises = !isNursing
    ? effectiveSpecialty === "دعم نفسي"
      ? psychExercises
      : [
          {
            id: 1,
            name: "نطق حرف الراء 🦁",
            category: "نطق",
            description: "تمرين لتقوية النطق السليم لحرف الراء ومخارج الحروف المختلفة.",
            duration: "10 دقائق",
            level: "سهل",
            icon: "🦁",
            bg: "bg-sky-50 text-[#0284C7]",
          },
          {
            id: 2,
            name: "تمييز الأصوات 🔊",
            category: "نطق",
            description: "تمرين لتقوية التمييز السمعي للأصوات وتحديد مصادر الصوت بدقة.",
            duration: "15 دقيقة",
            level: "سهل",
            icon: "🔊",
            bg: "bg-sky-50 text-[#0284C7]",
          },
          {
            id: 3,
            name: "تكرار الكلمات 🗣️",
            category: "نطق",
            description: "تمرين لتقوية النطق المتكرر للكلمات الصعبة وزيادة الطلاقة الكلامية.",
            duration: "12 دقيقة",
            level: "متوسط",
            icon: "🗣️",
            bg: "bg-sky-50 text-[#0284C7]",
          },
          {
            id: 4,
            name: "تمارين اللسان 👅",
            category: "نطق",
            description: "تمرين لتقوية عضلات اللسان والفك لتسهيل عملية مخارج الحروف.",
            duration: "8 دقائق",
            level: "سهل",
            icon: "👅",
            bg: "bg-sky-50 text-[#0284C7]",
          },
          {
            id: 5,
            name: "إكمال الجمل ✍️",
            category: "تخاطب",
            description: "تمرين لتقوية مهارات بناء الجمل وتركيبها اللغوي السليم.",
            duration: "15 دقيقة",
            level: "متوسط",
            icon: "✍️",
            bg: "bg-emerald-50 text-emerald-600",
          },
          {
            id: 6,
            name: "وصف الصور 🖼️",
            category: "تخاطب",
            description: "تمرين لتقوية الخيال اللغوي والقدرة على التعبير والوصف الإنشائي.",
            duration: "20 دقيقة",
            level: "سهل",
            icon: "🖼️",
            bg: "bg-emerald-50 text-emerald-600",
          },
          {
            id: 7,
            name: "سرد القصص 📖",
            category: "تخاطب",
            description: "تمرين لتقوية سرد الروايات البسيطة وترتيب الأحداث زمنياً وبلاغياً.",
            duration: "25 دقيقة",
            level: "متوسط",
            icon: "📖",
            bg: "bg-emerald-50 text-emerald-600",
          },
          {
            id: 8,
            name: "طرح الأسئلة ❓",
            category: "تخاطب",
            description: "تمرين لتقوية مهارات الحوار والتفاعل الاجتماعي وطرح الأسئلة الذكية.",
            duration: "10 دقائق",
            level: "سهل",
            icon: "❓",
            bg: "bg-emerald-50 text-emerald-600",
          },
          {
            id: 9,
            name: "تذكر الصور 🧠",
            category: "ذاكرة",
            description: "تمرين لتقوية الذاكرة البصرية والقدرة على تذكر مواضع الصور المختلفة.",
            duration: "15 دقيقة",
            level: "سهل",
            icon: "🧠",
            bg: "bg-purple-50 text-purple-600",
          },
          {
            id: 10,
            name: "تسلسل الأحداث 🔢",
            category: "ذاكرة",
            description: "تمرين لتقوية التذكر التسلسلي المنطقي وترتيب الخطوات المتتابعة.",
            duration: "18 دقيقة",
            level: "متوسط",
            icon: "🔢",
            bg: "bg-purple-50 text-purple-600",
          },
          {
            id: 11,
            name: "لعبة المتاهة 🌀",
            category: "ذاكرة",
            description: "تمرين لتقوية التخطيط الحركي البصري وحل المشكلات التوجيهية.",
            duration: "12 دقيقة",
            level: "متوسط",
            icon: "🌀",
            bg: "bg-purple-50 text-purple-600",
          },
          {
            id: 12,
            name: "تطابق الأشكال 🔷",
            category: "ذاكرة",
            description: "تمرين لتقوية التمييز البصري والتعرف على الأنماط والأشكال المتطابقة.",
            duration: "10 دقائق",
            level: "سهل",
            icon: "🔷",
            bg: "bg-purple-50 text-purple-600",
          },
        ]
    : [
        {
          id: 1,
          name: "قياس المؤشرات الحيوية 🌡️",
          category: "تمريض ورعاية",
          description: "متابعة وقياس ضغط الدم، السكري، درجة الحرارة ونبضات القلب بانتظام.",
          duration: "15 دقيقة",
          level: "دوري",
          icon: "🌡️",
          bg: "bg-red-50 text-red-600",
        },
        {
          id: 2,
          name: "تقديم وتنسيق الأدوية 💊",
          category: "إشراف طبي",
          description: "تنظيم وتنسيق جرعات الأدوية الموصوفة وتوجيه المريض وعائلته.",
          duration: "20 دقيقة",
          level: "يومي",
          icon: "💊",
          bg: "bg-blue-50 text-blue-600",
        },
        {
          id: 3,
          name: "العناية بالجروح والضمادات 🩹",
          category: "علاج تمريضي",
          description: "تنظيف وتطهير الجروح وتغيير الضمادات لمنع الالتهاب وتسريع الشفاء.",
          duration: "30 دقيقة",
          level: "حسب الحاجة",
          icon: "🩹",
          bg: "bg-amber-50 text-amber-600",
        },
        {
          id: 4,
          name: "مرافقة المريض ودعمه الحركي 🚶‍♂️",
          category: "رعاية حركية",
          description:
            "مساعدة المريض على الحركة الآمنة وتغيير وضعية الجلوس أو الاستلقاء لمنع القروح.",
          duration: "45 دقيقة",
          level: "مستمر",
          icon: "🚶‍♂️",
          bg: "bg-emerald-50 text-emerald-600",
        },
        {
          id: 5,
          name: "الحقن والتغذية العلاجية 💉",
          category: "مداخلة طبية",
          description:
            "إعطاء الحقن العضلية والوريدية الموصوفة وإدارة التغذية الأنبوبية عند الحاجة.",
          duration: "25 دقيقة",
          level: "دقيق",
          icon: "💉",
          bg: "bg-purple-50 text-purple-600",
        },
        {
          id: 6,
          name: "الدعم والمؤازرة النفسية 🤍",
          category: "مرافقة نفسية",
          description:
            "تقديم الرعاية العاطفية للمريض والاستماع إليه لتخفيف القلق وتعزيز مرونته النفسية.",
          duration: "30 دقيقة",
          level: "مستمر",
          icon: "🤍",
          bg: "bg-rose-50 text-rose-600",
        },
      ];

  const specialistCustomExercises = customExercises
    .filter((item) => {
      if (!currentUserEmail) return true;
      return item.specialistEmail === currentUserEmail;
    })
    .filter(
      (item) =>
        !deletedExerciseIds.includes(item.id) && !deletedExerciseIds.includes(String(item.id)),
    );

  const availableDefaultExercises = defaultInterventionsOrExercises.filter(
    (item) =>
      !deletedExerciseIds.includes(item.id) && !deletedExerciseIds.includes(String(item.id)),
  );

  const dynamicInterventionsOrExercises = [
    ...specialistCustomExercises,
    ...availableDefaultExercises,
  ];

  const patientsList = [
    // علاجية (أرطوفونيا / دعم نفسي)
    {
      name: "أحمد علي",
      age: "7 سنوات",
      diagnosis: "تأخر لغوي",
      lastSession: "اليوم",
      type: "session",
    },
    {
      name: "سارة محمد",
      age: "5 سنوات",
      diagnosis: "اضطراب نطق",
      lastSession: "أمس",
      type: "session",
    },
    {
      name: "ياسين بلقاسم",
      age: "9 سنوات",
      diagnosis: "تأتأة",
      lastSession: "3 أيام مضت",
      type: "session",
    },
    {
      name: "مريم جلابي",
      age: "6 سنوات",
      diagnosis: "اضطراب تواصل",
      lastSession: "أسبوع مضى",
      type: "session",
    },
    {
      name: "ريان بوقرة",
      age: "8 سنوات",
      diagnosis: "عسر قراءة",
      lastSession: "أمس",
      type: "session",
    },
    {
      name: "ليندة بلحاج",
      age: "12 سنة",
      diagnosis: "قلق وتوتر",
      lastSession: "يومين مضت",
      type: "session",
    },

    // تمريض ومرافقة
    {
      name: "الحاج صالح",
      age: "78 سنة",
      diagnosis: "جليس مسن - تضميد جروح",
      lastSession: "أمس",
      type: "nursing",
    },
    {
      name: "عمر فاسي",
      age: "62 سنة",
      diagnosis: "حقن وإبر منزلية",
      lastSession: "اليوم",
      type: "nursing",
    },
    {
      name: "خديجة رحماني",
      age: "45 سنة",
      diagnosis: "مرافقة للمستشفى",
      lastSession: "3 أيام مضت",
      type: "nursing",
    },
  ];

  const filteredPatients = patientsList
    .filter((p) => {
      if (isNursing) {
        return p.type === "nursing";
      } else {
        return p.type === "session";
      }
    })
    .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const acceptedRequests = myRequests.filter(
    (r) =>
      r.status === "accepted" ||
      r.status === "مقبول" ||
      r.status === "executing" ||
      r.status === "completed",
  );
  const acceptedBookings = myPendingBookings.filter(
    (b) =>
      b.status === "accepted" ||
      b.status === "مقبول" ||
      b.status === "executing" ||
      b.status === "completed",
  );

  const dynamicSessions = (() => {
    const list = [
      ...todaysSessions,
      ...acceptedRequests.map((r) => ({
        id: r.id || r.bookingId,
        name: r.patientName,
        requestedService:
          r.requestedService || r.serviceType || r.service || "العناية التمريضية والمرافقة",
        type: r.serviceType || r.service || "جلسة دعم نطق",
        time:
          r.selectedDate || r.date
            ? `${r.selectedDate || r.date} - ${r.selectedTime || r.time}`
            : r.time || "10:00 ص",
        status: r.status === "executing" ? "جارية" : r.status === "completed" ? "مكتملة" : "قادمة",
        isHomeVisit: r.isHomeVisit === true || r.isHomeVisit === "true" || r.visitType === "home",
      })),
      ...acceptedBookings.map((b) => ({
        id: b.bookingId || b.id,
        name: b.patientName,
        requestedService:
          b.requestedService || b.serviceType || b.service || "العناية التمريضية والمرافقة",
        type: b.serviceType || b.service || "أرطوفونيا",
        time:
          b.selectedDate || b.date
            ? `${b.selectedDate || b.date} - ${b.selectedTime || b.time}`
            : b.time || "10:00 ص",
        status: b.status === "executing" ? "جارية" : b.status === "completed" ? "مكتملة" : "قادمة",
        isHomeVisit: b.isHomeVisit === true || b.isHomeVisit === "true" || b.visitType === "home",
      })),
    ];
    const uniqueList = list.reduce((acc: any[], current: any) => {
      const currentId = current.id;
      if (!acc.some((item) => item.id === currentId)) {
        acc.push(current);
      }
      return acc;
    }, []);

    if (isNursing) {
      // "تمريض ومرافقة": show only requests of type "تمريض ومرافقة" or containing nursing-related keywords
      const nursingFromStorage = uniqueList.filter((s) => {
        const typeStr = String(s.type || "") + " " + String(s.requestedService || "");
        return (
          typeStr === "تمريض ومرافقة" ||
          typeStr === "care" ||
          typeStr.includes("تمريض") ||
          typeStr.includes("مرافقة") ||
          typeStr.includes("رعاية")
        );
      });

      const defaultNursingSessions = [
        {
          id: "nursing-vis-1",
          name: "فاطمة الزهراء",
          requestedService: "العناية التمريضية وقياس المؤشرات الحيوية",
          type: "تمريض ومرافقة",
          time: "اليوم - 10:00 ص",
          status: "قادمة",
          isHomeVisit: true,
        },
        {
          id: "nursing-vis-2",
          name: "الحاج بلقاسم",
          requestedService: "تغيير الضمادات ومتابعة الجروح",
          type: "تمريض ومرافقة",
          time: "اليوم - 11:30 ص",
          status: "قادمة",
          isHomeVisit: true,
        },
        {
          id: "nursing-vis-3",
          name: "سليم بوحفص",
          requestedService: "إعطاء الحقن والمرافقة الصحية",
          type: "تمريض ومرافقة",
          time: "اليوم - 02:00 م",
          status: "قادمة",
          isHomeVisit: false,
        },
      ];

      return nursingFromStorage.length > 0 ? nursingFromStorage : defaultNursingSessions;
    } else {
      // "أرطوفونيا" or "دعم نفسي": show only session requests. Do not show nursing/care requests.
      return uniqueList.filter((s) => {
        const typeStr = String(s.type || "");
        const isNursingType =
          typeStr === "تمريض ومرافقة" ||
          typeStr === "care" ||
          typeStr.includes("تمريض") ||
          typeStr.includes("مرافقة");
        return !isNursingType;
      });
    }
  })();

  // Sidebar list: for care providers (nursing), show only: الزيارات المجدولة، سجل المداخلات الطبية، المرضى
  const sidebarItems = isNursing
    ? [
        { id: "appointments", label: "الزيارات المجدولة", icon: Calendar },
        { id: "exercises", label: "سجل المداخلات الطبية", icon: ClipboardList },
        { id: "patients", label: "المرضى", icon: Users },
      ]
    : [
        { id: "dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
        { id: "schedule", label: "جدول التوفر", icon: Clock },
        { id: "appointments", label: "المواعيد", icon: Calendar },
        { id: "patients", label: "المرضى", icon: Users },
        {
          id: "exercises",
          label: "مكتبة الأنشطة والتمارين",
          icon: BookOpen,
        },
        { id: "reports", label: "التقارير", icon: FileText },
        { id: "profile", label: "الملف الشخصي", icon: UserCircle },
        { id: "settings", label: "الإعدادات", icon: Settings },
      ];

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col md:flex-row-reverse relative" dir="rtl">
      {/* Backdrop for click outside dropdown */}
      {isDropdownOpen && (
        <div
          onClick={() => setIsDropdownOpen(false)}
          className="fixed inset-0 z-40 bg-transparent cursor-default"
        />
      )}

      {/* Mobile Top Header (only for mobile screens) */}
      <div className="flex md:hidden items-center justify-between bg-[#1E3A5F] text-white p-4 shadow-md sticky top-0 z-50">
        <button
          onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          className="p-1 hover:bg-white/10 rounded-lg transition cursor-pointer"
        >
          {isMobileSidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
        <div className="font-bold text-lg">لوحة تحكم المختص</div>
        <div
          onClick={(e) => {
            e.stopPropagation();
            setIsDropdownOpen(!isDropdownOpen);
          }}
          className="relative cursor-pointer z-50"
        >
          <Bell className="h-6 w-6 text-white" />
          {pendingCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white font-bold">
              {pendingCount}
            </span>
          )}

          {/* Mobile Dropdown */}
          {isDropdownOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute left-0 mt-3 w-80 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-100 p-4 z-50 text-right animate-in fade-in duration-200"
              style={{ direction: "rtl" }}
            >
              <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100 text-slate-900 font-bold">
                <Bell className="h-4 w-4 text-amber-500 shrink-0" />
                <span className="font-black text-sm">الطلبــــات الجديدة</span>
              </div>

              {mergedPendingRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-6 text-center text-slate-400 gap-2">
                  <Inbox className="h-8 w-8 text-slate-300" />
                  <p className="text-xs font-bold">لا توجد طلبات جديدة</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {mergedPendingRequests.map((booking) => {
                    const bookingKeyId = booking.bookingId || booking.id;
                    const displayDate = booking.selectedDate || booking.date;
                    const displayTime = booking.selectedTime || booking.time;
                    return (
                      <div
                        key={bookingKeyId}
                        className="bg-slate-50/70 rounded-lg p-3 border border-slate-100 space-y-2.5 text-right"
                      >
                        {isNursing ? (
                          <div className="flex flex-col text-right space-y-1.5 text-xs text-slate-700">
                            <div>
                              <span className="font-bold text-slate-500">اسم المريض:</span>{" "}
                              <span className="text-slate-900 font-extrabold">
                                {booking.patientName}
                              </span>
                            </div>
                            <div>
                              <span className="font-bold text-slate-500">الخدمة المطلوبة:</span>{" "}
                              <span className="text-slate-900 font-extrabold">
                                {booking.requestedService || booking.serviceType || "تمريض ومرافقة"}
                              </span>
                            </div>
                            <div>
                              <span className="font-bold text-slate-500">نوع الزيارة:</span>{" "}
                              <span className="text-slate-900 font-extrabold">
                                {booking.isHomeVisit === true || booking.isHomeVisit === "true"
                                  ? "منزلية"
                                  : "خارج المنزل"}
                              </span>
                            </div>
                            <div>
                              <span className="font-bold text-slate-500">التاريخ المختار:</span>{" "}
                              <span className="text-[#0284C7] font-extrabold">
                                {displayDate || "—"}
                              </span>
                            </div>
                            <div>
                              <span className="font-bold text-slate-500">الساعة المختارة:</span>{" "}
                              <span className="text-[#0284C7] font-extrabold">
                                {displayTime || "—"}
                              </span>
                            </div>
                            {(booking.notes ||
                              booking.requestReason ||
                              booking.comment ||
                              booking.notes) && (
                              <div>
                                <span className="font-bold text-slate-500">الملاحظات:</span>{" "}
                                <span className="text-slate-900 font-medium bg-amber-50 px-1 rounded block mt-0.5">
                                  {booking.notes ||
                                    booking.requestReason ||
                                    booking.comment ||
                                    booking.notes}
                                </span>
                              </div>
                            )}
                            <div>
                              <span className="font-bold text-slate-500">حالة الطلب:</span>{" "}
                              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full text-[10px] font-black">
                                بانتظار القبول
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col text-right space-y-1">
                            <div className="text-xs font-bold text-slate-700">
                              اسم المريض:{" "}
                              <span className="text-slate-900 font-extrabold">
                                {booking.patientName}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-slate-700">
                              الخدمة:{" "}
                              <span className="text-slate-900 font-extrabold">
                                {booking.requestedService ||
                                  booking.serviceType ||
                                  booking.service ||
                                  "أرطوفونيا"}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-slate-700">
                              التاريخ المختار:{" "}
                              <span className="text-[#0284C7] font-extrabold">
                                {displayDate || "—"}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-slate-700">
                              الساعة المختارة:{" "}
                              <span className="text-[#0284C7] font-extrabold">
                                {displayTime || "—"}
                              </span>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-2 pt-1.5 border-t border-slate-100">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAcceptItem(bookingKeyId);
                            }}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold py-1 px-1.5 rounded-md transition-colors cursor-pointer text-center"
                          >
                            قبول ✅
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setRejectingBookingId(bookingKeyId);
                              setRejectReason("الموعد غير متاح");
                              setCustomReasonText("");
                              setIsRejectModalOpen(true);
                            }}
                            className="flex-1 border border-red-500 hover:bg-red-50 text-red-500 text-[10px] font-bold py-1 px-1.5 rounded-md transition-colors cursor-pointer text-center"
                          >
                            رفض ❌
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar on the right (RTL alignment) */}
      <aside
        className={`fixed inset-y-0 right-0 z-40 w-64 bg-[#1E3A5F] text-white flex flex-col justify-between transition-transform duration-300 transform md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          isMobileSidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col">
          {/* Header section of Sidebar: Circular specialist icon with name */}
          <div className="p-5 border-b border-white/10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3B82F6] text-white shrink-0">
              <User className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-white text-sm">{dynamicSpecialistName}</span>
            </div>
          </div>

          {/* Sidebar Menu Items */}
          <nav className="mt-6 px-4 space-y-1.5 flex-1">
            {sidebarItems.map((item) => {
              const IconComp = item.icon;
              const isActive =
                activeMenu === item.id ||
                (isNursing &&
                  item.id === "appointments" &&
                  (activeMenu === "dashboard" || activeMenu === "appointments"));
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === "appointments") {
                      setActiveMenu(isNursing ? "appointments" : "dashboard");
                      setIsMobileSidebarOpen(false);
                      setTimeout(() => {
                        const element = document.getElementById("today-sessions");
                        if (element) {
                          element.scrollIntoView({ behavior: "smooth" });
                        }
                      }, 100);
                    } else {
                      setActiveMenu(item.id);
                      setIsMobileSidebarOpen(false);
                    }
                  }}
                  className={`flex w-full items-center gap-3.5 px-4.5 py-3.5 rounded-2xl text-sm font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "bg-[#1E40AF] text-[#FFFFFF] shadow-sm"
                      : "text-slate-300 hover:bg-[#3B82F6]/20 hover:text-white"
                  } ${item.id === "settings" ? "hidden" : ""}`}
                >
                  <IconComp
                    className={`h-5 w-5 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Backdrop for mobile overlays */}
      {isMobileSidebarOpen && (
        <div
          onClick={() => setIsMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/55 z-30 md:hidden animate-fade-in"
        />
      )}

      {toastMessage && (
        <div
          className="fixed top-6 left-6 right-6 md:left-auto md:w-96 bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-xl z-50 flex items-center gap-3 animate-fade-in font-bold text-sm"
          dir="rtl"
        >
          <span className="text-lg">✅</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-8 space-y-8 max-w-7xl w-full mx-auto">
        {/* Informational notification bar */}
        <div
          className="bg-[#E0F2FE] border-b-2 border-[#0284C7] p-4.5 rounded-2xl flex items-center gap-3 shadow-sm"
          dir="rtl"
        >
          <Eye className="h-5 w-5 text-[#0284C7] shrink-0" />
          <p className="text-xs md:text-sm font-bold text-slate-800 leading-relaxed">
            🟢 للعلم فقط: أنت تتصفح بيانات المرضى المرتبطين بك. سيتم إشعار ولي الأمر تلقائياً عند أي
            تحديث للملف.
          </p>
        </div>

        {activeMenu !== "dashboard" && !(isNursing && activeMenu === "appointments") ? (
          <div className="space-y-6">
            {/* Back Button */}
            <div className="flex justify-start">
              <button
                onClick={() => setActiveMenu(isNursing ? "appointments" : "dashboard")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer border border-gray-200"
              >
                <ArrowRight className="h-4 w-4" />
                <span>رجوع</span>
              </button>
            </div>

            {activeMenu === "patients" ? (
              <div className="space-y-6 animate-fade-in" dir="rtl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-black text-slate-900 leading-tight">المرضى</h1>
                    <p className="text-sm text-slate-500 mt-1 font-semibold">
                      إدارة ومتابعة جميع ملفات المرضى والحالات المسجلة لديك
                    </p>
                  </div>
                  {/* Search input bar */}
                  <div className="relative w-full sm:w-72">
                    <input
                      type="text"
                      placeholder="ابحث باسم المريض..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-2xl py-3 pr-10 pl-4 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] transition-all shadow-sm"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Patients list table styled as white card */}
                <div className="bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="border-b border-slate-150 bg-slate-50 text-slate-500 text-xs font-bold">
                          <th className="py-4 pr-6">الاسم</th>
                          <th className="py-4 px-4">العمر</th>
                          <th className="py-4 px-4">التشخيص</th>
                          <th className="py-4 px-4">آخر جلسة</th>
                          <th className="py-4 pl-6 text-left">الإجراء</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredPatients.length > 0 ? (
                          filteredPatients.map((patient, index) => (
                            <tr
                              key={index}
                              className="hover:bg-slate-50/50 transition duration-150"
                            >
                              {/* Patient Name */}
                              <td className="py-4.5 pr-6 font-black text-slate-900 text-base">
                                {patient.name}
                              </td>
                              {/* Age */}
                              <td className="py-4.5 px-4 text-slate-600 font-bold text-sm">
                                {patient.age}
                              </td>
                              {/* Diagnosis */}
                              <td className="py-4.5 px-4 text-sm">
                                <span className="inline-block px-3 py-1.5 rounded-xl bg-sky-50 text-[#0284C7] font-bold text-xs border border-sky-100/50 animate-pulse-subtle">
                                  {patient.diagnosis}
                                </span>
                              </td>
                              {/* Last Session */}
                              <td className="py-4.5 px-4 text-slate-600 font-semibold text-sm">
                                {patient.lastSession}
                              </td>
                              {/* Action Button */}
                              <td className="py-4.5 pl-6 text-left">
                                <Link
                                  to="/patient-profile"
                                  className="inline-flex items-center justify-center rounded-xl bg-[#0284C7] hover:bg-[#0274b0] text-xs font-bold text-white transition-all px-4 py-2 border border-transparent shadow-sm hover:shadow cursor-pointer"
                                >
                                  عرض الملف
                                </Link>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan={5}
                              className="py-12 text-center text-slate-400 font-bold text-sm"
                            >
                              لم يتم العثور على نتائج للبحث المحدّد.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ) : activeMenu === "exercises" ? (
              isNursing ? (
                /* قسم سجل المداخلات الطبية المخصص لمقدمي الرعاية */
                <div className="space-y-6 animate-fade-in text-right" dir="rtl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-3xl font-black text-slate-900 leading-tight">
                        سجل المداخلات الطبية
                      </h1>
                      <p className="text-sm text-slate-500 mt-1 font-semibold">
                        سجل وتفاصيل المداخلات التمريضية والطبية السابقة ومتابعة حالة المرضى
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setInterventionFormError("");
                        setIsNewInterventionModalOpen(true);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0284C7] hover:bg-[#0274b0] text-white rounded-2xl text-xs sm:text-sm font-bold shadow-sm hover:shadow transition-all cursor-pointer whitespace-nowrap border border-transparent"
                    >
                      ➕ تسجيل مداخلة جديدة
                    </button>
                  </div>

                  {/* قائمة بالمداخلات السابقة (اسم المريض، نوع التدخل، التاريخ) */}
                  <div className="bg-white rounded-3xl shadow-md border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-right border-collapse">
                        <thead>
                          <tr className="border-b border-slate-150 bg-slate-50 text-slate-500 text-xs font-bold">
                            <th className="py-4 pr-6">اسم المريض</th>
                            <th className="py-4 px-4">نوع التدخل</th>
                            <th className="py-4 px-4">الدواء</th>
                            <th className="py-4 px-4">التاريخ</th>
                            <th className="py-4 pl-6">ملاحظات</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {medicalInterventions.length === 0 ? (
                            <tr>
                              <td
                                colSpan={5}
                                className="py-12 text-center text-slate-400 font-bold text-sm"
                              >
                                لا توجد مداخلات مسجلة حالياً
                              </td>
                            </tr>
                          ) : (
                            medicalInterventions.map((item) => (
                              <tr key={item.id} className="hover:bg-slate-50/50 transition">
                                <td className="py-4.5 pr-6 font-black text-slate-900 text-sm">
                                  {item.patientName}
                                </td>
                                <td className="py-4.5 px-4 font-bold text-slate-800 text-sm">
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-50 text-[#0284C7] text-xs font-extrabold border border-sky-100">
                                    🩺 {item.interventionType}
                                  </span>
                                </td>
                                <td className="py-4.5 px-4 text-slate-600 font-semibold text-xs">
                                  {item.medication || "—"}
                                </td>
                                <td className="py-4.5 px-4 text-slate-500 font-medium text-xs whitespace-nowrap">
                                  {item.date}
                                </td>
                                <td className="py-4.5 pl-6 text-slate-600 font-medium text-xs max-w-xs truncate">
                                  {item.notes || "—"}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
                /* مكتبة الأنشطة والتمارين الأصلية للأرطوفونيا والدعم النفسي */
                <div className="space-y-6 animate-fade-in text-right" dir="rtl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-3xl font-black text-slate-900 leading-tight">
                        مكتبة الأنشطة والتمارين
                      </h1>
                      <p className="text-sm text-slate-500 mt-1 font-semibold">
                        {effectiveSpecialty === "دعم نفسي"
                          ? "أنشطة وتمارين مخصصة للدعم النفسي والاسترخاء والتوازن الانفعالي"
                          : "تمارين مخصصة لمساعدة الحالات على تطوير مهارات النطق والذاكرة والتخاطب"}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setExerciseFormError("");
                          setIsAddExerciseModalOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0284C7] hover:bg-[#0274b0] text-white rounded-2xl text-xs sm:text-sm font-bold shadow-sm hover:shadow transition-all cursor-pointer whitespace-nowrap border border-transparent"
                      >
                        ➕ إضافة نشاط جديد
                      </button>

                      {/* شريط بحث صغير في الأعلى (للعرض فقط) */}
                      <div className="relative w-full sm:w-64">
                        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
                          <Search className="h-4 w-4" />
                        </div>
                        <input
                          type="text"
                          placeholder="ابحث عن تمرين... (للعرض فقط)"
                          disabled
                          className="w-full bg-white border border-slate-200 rounded-2xl py-2.5 pr-10 pl-4 text-xs font-semibold text-slate-400 focus:outline-none shadow-sm cursor-not-allowed"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {dynamicInterventionsOrExercises.map((exercise) => (
                      <div
                        key={exercise.id}
                        className="bg-white rounded-3xl p-6 border border-slate-100 shadow-md flex flex-col justify-between space-y-4 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div
                              className={`h-12 w-12 rounded-2xl ${exercise.bg} flex items-center justify-center text-2xl`}
                            >
                              {exercise.icon}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-black px-3 py-1 rounded-full bg-slate-50 text-slate-500 border border-slate-100">
                                {exercise.category}
                              </span>
                              <button
                                type="button"
                                onClick={() => setExerciseToDelete(exercise)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer border border-transparent hover:border-rose-100"
                                title="حذف النشاط"
                                aria-label="حذف النشاط"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 leading-tight">
                              {exercise.name}
                            </h3>
                            <p className="text-xs font-semibold text-slate-500 leading-relaxed min-h-[40px]">
                              {exercise.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                            <div className="flex items-center gap-1">
                              <span>⏱️</span>
                              <span>{exercise.duration}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span>📊</span>
                              <span>{exercise.level}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            localStorage.setItem(
                              "sentExercise",
                              JSON.stringify({
                                ...exercise,
                                serviceCategory:
                                  selectedSpecObj?.service ||
                                  (effectiveSpecialty === "دعم نفسي" ? "psych" : "speech"),
                              }),
                            );
                            setToastMessage("تم إرسال التمرين بنجاح!");
                            setTimeout(() => setToastMessage(null), 3000);
                          }}
                          className="w-full bg-[#0284C7] hover:bg-[#0274b0] text-white text-xs font-bold py-3 rounded-xl transition-all shadow-sm hover:shadow cursor-pointer border border-transparent"
                        >
                          إرسال إلى المريض
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )
            ) : activeMenu === "schedule" ? (
              <ScheduleManagementPanel
                specialistId={selectedSpecObj?.id || activeSpecialistId || 101}
                specialistName={dynamicSpecialistName}
              />
            ) : activeMenu === "reports" ? (
              <div className="space-y-6 animate-fade-in text-right" dir="rtl">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 leading-tight">
                    التقارير والإحصائيات
                  </h1>
                  <p className="text-sm text-slate-500 mt-1 font-semibold">
                    تتبع أداء المرضى والتحسن المحرز في الجلسات المختلفة
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-8 max-w-2xl">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">ملخص الأداء</h3>
                    <p className="text-xs text-slate-400 font-semibold mt-1">
                      متوسط تفاعل وتحسن المرضى خلال الأشهر الأربعة الأخيرة
                    </p>
                  </div>

                  {/* 4 Blue bars chart */}
                  <div className="flex items-end justify-around h-64 bg-slate-50 rounded-2xl p-6 border border-slate-100">
                    <div className="flex flex-col items-center gap-2 w-12">
                      <div className="w-8 bg-[#0284C7] rounded-t-lg h-36 transition-all duration-500 hover:opacity-90 shadow-sm"></div>
                      <span className="text-xs font-bold text-slate-600">مارس</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 w-12">
                      <div className="w-8 bg-[#0284C7] rounded-t-lg h-48 transition-all duration-500 hover:opacity-90 shadow-sm"></div>
                      <span className="text-xs font-bold text-slate-600">أبريل</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 w-12">
                      <div className="w-8 bg-[#0284C7] rounded-t-lg h-24 transition-all duration-500 hover:opacity-90 shadow-sm"></div>
                      <span className="text-xs font-bold text-slate-600">مايو</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 w-12">
                      <div className="w-8 bg-[#0284C7] rounded-t-lg h-56 transition-all duration-500 hover:opacity-90 shadow-sm"></div>
                      <span className="text-xs font-bold text-slate-600">يونيو</span>
                    </div>
                  </div>

                  <div className="bg-sky-50 text-[#0284C7] border border-sky-100 rounded-2xl p-4.5 text-center text-sm font-bold">
                    التقارير التفصيلية قيد التطوير
                  </div>
                </div>
              </div>
            ) : activeMenu === "profile" ? (
              <div className="space-y-6 animate-fade-in text-right" dir="rtl">
                <div>
                  <h1 className="text-3xl font-black text-slate-900 leading-tight">الملف الشخصي</h1>
                  <p className="text-sm text-slate-500 mt-1 font-semibold">
                    إدارة بياناتك الشخصية وتفاصيل تخصصك المهني
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6 max-w-xl">
                  {/* Default Avatar */}
                  <div className="flex flex-col items-center justify-center pb-4 space-y-3">
                    <div className="relative">
                      <div className="h-24 w-24 rounded-full bg-sky-50 text-[#0284C7] border-2 border-slate-100 flex items-center justify-center text-3xl font-bold overflow-hidden">
                        {dynamicSpecialistName ? dynamicSpecialistName.charAt(0) : "م"}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-400">صورة الحساب الافتراضية</span>
                    {dynamicSpecialistName && (
                      <div className="text-center mt-2">
                        <p className="text-lg font-extrabold text-slate-900">
                          {dynamicSpecialistName}
                        </p>
                        <p className="text-xs font-bold text-slate-500 mt-1">
                          {specialists[dynamicSpecialistName]?.title || "مختص في منصة تكفل"}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Form fields */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-2">الاسم</label>
                      <input
                        type="text"
                        disabled
                        value={dynamicSpecialistName || ""}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-400 cursor-not-allowed focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-2">التخصص</label>
                      <input
                        type="text"
                        disabled
                        value={
                          specialists[dynamicSpecialistName || ""]?.field || "مختص في منصة تكفل"
                        }
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-400 cursor-not-allowed focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Disabled edit button */}
                  <button
                    disabled
                    className="w-full bg-slate-100 text-slate-400 text-sm font-bold py-3.5 rounded-2xl cursor-not-allowed border border-transparent"
                  >
                    تعديل
                  </button>
                </div>

                {/* إدارة الخدمات المقدمة */}
                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-6 max-w-xl text-right">
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">إدارة الخدمات المقدمة</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      حدد الخدمات التي تقدمها للمرضى لتظهر مباشرة في ملفك الشخصي وعند حجز موعد.
                    </p>
                  </div>

                  {/* قائمة الخدمات الحالية */}
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-slate-500">
                      الخدمات المفعلة حالياً ({specialistServices.length}):
                    </label>
                    {specialistServices.length === 0 ? (
                      <p className="text-xs text-slate-400 font-bold bg-slate-50 p-4 rounded-2xl text-center">
                        لا توجد خدمات مضافة حالياً. يرجى إضافة خدمة.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {specialistServices.map((srv, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-sm"
                          >
                            <div className="text-right">
                              <p className="font-extrabold text-slate-800">{srv.name}</p>
                              <p className="text-xs text-slate-400 font-bold mt-0.5">
                                {srv.duration}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveService(idx)}
                              className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-1.5 px-3 rounded-xl transition text-xs font-bold border-0 cursor-pointer"
                            >
                              حذف
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* إضافة خدمة جديدة */}
                  <div className="border-t border-slate-100 pt-4 space-y-4">
                    <h4 className="text-xs font-bold text-slate-700">إضافة خدمة جديدة</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          اسم الخدمة
                        </label>
                        <input
                          type="text"
                          placeholder="مثال: جلسة تقييم نطق وتواصل"
                          value={newServiceName}
                          onChange={(e) => setNewServiceName(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-2xl py-2.5 px-4 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0284C7]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-400 mb-1">
                          المدة المتوقعة
                        </label>
                        <input
                          type="text"
                          placeholder="مثال: ⏱️ 45 دقيقة"
                          value={newServiceDuration}
                          onChange={(e) => setNewServiceDuration(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-2xl py-2.5 px-4 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#0284C7]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddService}
                        className="w-full bg-[#0284C7] hover:bg-[#0274b0] text-white text-xs font-bold py-2.5 rounded-2xl transition cursor-pointer shadow-sm border border-transparent"
                      >
                        إضافة الخدمة لمستودعي
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Placeholder section for under development categories */
              <div className="bg-white rounded-3xl p-12 text-center shadow-md border border-slate-100 flex flex-col items-center justify-center min-h-[400px]">
                <div className="h-16 w-16 rounded-2xl bg-[#EFF6FF] text-[#0284C7] flex items-center justify-center mb-6">
                  {activeMenu === "appointments" && <Calendar className="h-8 w-8" />}
                  {activeMenu === "exercises" && <BookOpen className="h-8 w-8" />}
                  {activeMenu === "reports" && <FileText className="h-8 w-8" />}
                  {activeMenu === "profile" && <UserCircle className="h-8 w-8" />}
                  {activeMenu === "settings" && <Settings className="h-8 w-8" />}
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  {activeMenu === "appointments" && "المواعيد"}
                  {activeMenu === "exercises" && "مكتبة الأنشطة والتمارين"}
                  {activeMenu === "reports" && "التقارير"}
                  {activeMenu === "profile" && "الملف الشخصي للمختص"}
                  {activeMenu === "settings" && "الإعدادات"}
                </h2>
                <p className="text-slate-500 text-sm mt-2 max-w-md font-medium leading-relaxed">
                  هذا القسم قيد التطوير حالياً وسيكون متاحاً قريباً لتزويدك بكافة الميزات لإدارة
                  وتتبع حالتك بأعلى كفاءة.
                </p>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* 1. Top Header Row */}
            <header className="flex items-center justify-between bg-white rounded-3xl p-6 shadow-sm border border-slate-105/50">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                    {dynamicSpecialistName === "اختر المختص..."
                      ? "لوحة التحكم"
                      : dynamicSpecialistName}
                  </h1>
                  <div className="relative inline-block text-right">
                    {/* Backdrop to close dropdown on clicking outside */}
                    {isSpecDropdownOpen && (
                      <div
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={() => {
                          setIsSpecDropdownOpen(false);
                          setSpecSearchQuery("");
                        }}
                      />
                    )}

                    <button
                      type="button"
                      id="specialist-select-dropdown"
                      onClick={() => setIsSpecDropdownOpen(!isSpecDropdownOpen)}
                      className="inline-flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#0284C7] cursor-pointer min-w-[180px] hover:bg-slate-100/50 transition duration-200"
                    >
                      <span className="truncate">{selectedSpecialist}</span>
                      <ChevronDown className="h-4 w-4 text-slate-500 shrink-0" />
                    </button>

                    {isSpecDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 py-3 z-50 animate-fade-in max-h-[400px] flex flex-col">
                        {/* Search Input Container */}
                        <div className="px-3 pb-2 border-b border-slate-100 flex items-center gap-2">
                          <Search className="h-4 w-4 text-slate-400 shrink-0" />
                          <input
                            type="text"
                            value={specSearchQuery}
                            onChange={(e) => setSpecSearchQuery(e.target.value)}
                            placeholder="ابحث عن مختص..."
                            className="w-full text-xs font-semibold text-slate-800 bg-transparent focus:outline-none placeholder-slate-400 py-1"
                            autoFocus
                          />
                        </div>
                        {/* Scrollable list */}
                        <div className="overflow-y-auto flex-1 max-h-[300px] mt-1 space-y-0.5 px-1.5 custom-scrollbar">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSpecialist("اختر المختص...");
                              setSpecSearchQuery("");
                              setIsSpecDropdownOpen(false);
                            }}
                            className={`w-full text-right px-3 py-2 rounded-xl text-xs font-bold transition ${
                              selectedSpecialist === "اختر المختص..."
                                ? "bg-slate-50 text-slate-700"
                                : "text-slate-500 hover:bg-slate-50"
                            }`}
                          >
                            اختر المختص...
                          </button>

                          {LOCAL_SPECIALISTS.filter((spec) => {
                            const query = specSearchQuery.trim().toLowerCase();
                            if (!query) return true;
                            const matchName = spec.name.toLowerCase().includes(query);
                            const matchTitle = (specialists[spec.name]?.title || "")
                              .toLowerCase()
                              .includes(query);
                            const matchField = (specialists[spec.name]?.field || "")
                              .toLowerCase()
                              .includes(query);
                            return matchName || matchTitle || matchField;
                          }).map((spec) => {
                            const info = specialists[spec.name] || {
                              title: "مختص في منصة تكفل",
                              field: "مختص",
                            };
                            return (
                              <button
                                key={spec.id}
                                type="button"
                                onClick={() => {
                                  setSelectedSpecialist(spec.name);
                                  setSpecSearchQuery("");
                                  setIsSpecDropdownOpen(false);
                                }}
                                className={`w-full text-right px-3 py-2 rounded-xl transition flex flex-col gap-0.5 ${
                                  selectedSpecialist === spec.name
                                    ? "bg-sky-50 text-[#0284C7]"
                                    : "hover:bg-slate-50 text-slate-700"
                                }`}
                              >
                                <span className="text-sm font-extrabold">{spec.name}</span>
                                <span className="text-[10px] font-semibold text-slate-400">
                                  {info.title}
                                </span>
                              </button>
                            );
                          })}

                          {LOCAL_SPECIALISTS.filter((spec) => {
                            const query = specSearchQuery.trim().toLowerCase();
                            if (!query) return true;
                            const matchName = spec.name.toLowerCase().includes(query);
                            const matchTitle = (specialists[spec.name]?.title || "")
                              .toLowerCase()
                              .includes(query);
                            const matchField = (specialists[spec.name]?.field || "")
                              .toLowerCase()
                              .includes(query);
                            return matchName || matchTitle || matchField;
                          }).length === 0 && (
                            <div className="text-center py-4 text-xs font-semibold text-slate-400">
                              لا توجد نتائج مطابقة
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {selectedSpecObj && (
                  <p className="text-xs md:text-sm text-slate-400 font-bold -mt-1">
                    {selectedSpecObj.specialty}
                  </p>
                )}
                <p className="text-slate-500 text-sm font-semibold">إليك ملخص يومك</p>
              </div>

              {/* Notification Bell with red circle */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsDropdownOpen(!isDropdownOpen);
                    }}
                    className="relative p-3 bg-slate-50 hover:bg-slate-100/80 text-slate-700 rounded-2xl border border-slate-100 transition z-50 cursor-pointer"
                  >
                    <Bell className="h-6 w-6" />
                    {pendingCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white font-bold">
                        {pendingCount}
                      </span>
                    )}
                  </button>

                  {/* Desktop Dropdown */}
                  {isDropdownOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute left-0 mt-2 w-80 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-100 p-4 z-50 text-right animate-in fade-in duration-200"
                      style={{ direction: "rtl" }}
                    >
                      <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-100 text-slate-900 font-bold">
                        <Bell className="h-4 w-4 text-amber-500 shrink-0" />
                        <span className="font-black text-sm">الطلبــــات الجديدة</span>
                      </div>

                      {mergedPendingRequests.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-6 text-center text-slate-400 gap-2">
                          <Inbox className="h-8 w-8 text-slate-300" />
                          <p className="text-xs font-bold">لا توجد طلبات جديدة</p>
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                          {mergedPendingRequests.map((booking) => {
                            const bookingKeyId = booking.bookingId || booking.id;
                            const displayDate = booking.selectedDate || booking.date;
                            const displayTime = booking.selectedTime || booking.time;
                            return (
                              <div
                                key={bookingKeyId}
                                className="bg-slate-50/70 rounded-lg p-3 border border-slate-100 space-y-2.5 text-right"
                              >
                                {isNursing ? (
                                  <div className="flex flex-col text-right space-y-1.5 text-xs text-slate-700">
                                    <div>
                                      <span className="font-bold text-slate-500">اسم المريض:</span>{" "}
                                      <span className="text-slate-900 font-extrabold">
                                        {booking.patientName}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="font-bold text-slate-500">
                                        الخدمة المطلوبة:
                                      </span>{" "}
                                      <span className="text-slate-900 font-extrabold">
                                        {booking.requestedService ||
                                          booking.serviceType ||
                                          "تمريض ومرافقة"}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="font-bold text-slate-500">نوع الزيارة:</span>{" "}
                                      <span className="text-slate-900 font-extrabold">
                                        {booking.isHomeVisit === true ||
                                        booking.isHomeVisit === "true"
                                          ? "منزلية"
                                          : "خارج المنزل"}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="font-bold text-slate-500">
                                        التاريخ المختار:
                                      </span>{" "}
                                      <span className="text-[#0284C7] font-extrabold">
                                        {displayDate || "—"}
                                      </span>
                                    </div>
                                    <div>
                                      <span className="font-bold text-slate-500">
                                        الساعة المختارة:
                                      </span>{" "}
                                      <span className="text-[#0284C7] font-extrabold">
                                        {displayTime || "—"}
                                      </span>
                                    </div>
                                    {(booking.notes ||
                                      booking.requestReason ||
                                      booking.comment ||
                                      booking.notes) && (
                                      <div>
                                        <span className="font-bold text-slate-500">الملاحظات:</span>{" "}
                                        <span className="text-slate-900 font-medium bg-amber-50 px-1 rounded block mt-0.5">
                                          {booking.notes ||
                                            booking.requestReason ||
                                            booking.comment ||
                                            booking.notes}
                                        </span>
                                      </div>
                                    )}
                                    <div>
                                      <span className="font-bold text-slate-500">حالة الطلب:</span>{" "}
                                      <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full text-[10px] font-black">
                                        بانتظار القبول
                                      </span>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex flex-col text-right space-y-1">
                                    <div className="text-xs font-bold text-slate-700">
                                      اسم المريض:{" "}
                                      <span className="text-slate-900 font-extrabold">
                                        {booking.patientName}
                                      </span>
                                    </div>
                                    <div className="text-xs font-bold text-slate-700">
                                      الخدمة:{" "}
                                      <span className="text-slate-900 font-extrabold">
                                        {booking.requestedService ||
                                          booking.serviceType ||
                                          booking.service ||
                                          "أرطوفونيا"}
                                      </span>
                                    </div>
                                    <div className="text-xs font-bold text-slate-700">
                                      التاريخ المختار:{" "}
                                      <span className="text-[#0284C7] font-extrabold">
                                        {displayDate || "—"}
                                      </span>
                                    </div>
                                    <div className="text-xs font-bold text-slate-700">
                                      الساعة المختارة:{" "}
                                      <span className="text-[#0284C7] font-extrabold">
                                        {displayTime || "—"}
                                      </span>
                                    </div>
                                  </div>
                                )}
                                <div className="flex items-center gap-2 pt-1.5 border-t border-slate-100">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAcceptItem(bookingKeyId);
                                    }}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold py-1 px-1.5 rounded-md transition-colors cursor-pointer text-center"
                                  >
                                    قبول ✅
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setRejectingBookingId(bookingKeyId);
                                      setRejectReason("الموعد غير متاح");
                                      setCustomReasonText("");
                                      setIsRejectModalOpen(true);
                                    }}
                                    className="flex-1 border border-red-500 hover:bg-red-50 text-red-500 text-[10px] font-bold py-1 px-1.5 rounded-md transition-colors cursor-pointer text-center"
                                  >
                                    رفض ❌
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <Link
                  to="/"
                  className="flex items-center gap-2 bg-[#E0F2FE] text-[#1E3A5F] px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm hover:bg-sky-200 transition-all cursor-pointer"
                >
                  <Home className="h-4 w-4" />
                  <span>الرئيسية</span>
                </Link>
              </div>
            </header>

            {selectedSpecialist === "اختر المختص..." ? (
              <div className="bg-white rounded-3xl p-12 text-center shadow-md border border-slate-100 flex flex-col items-center justify-center min-h-[400px]">
                <div className="h-16 w-16 rounded-2xl bg-sky-50 text-[#0284C7] flex items-center justify-center mb-6">
                  <UserCircle className="h-8 w-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 mb-2">
                  يرجى اختيار مختص أولاً
                </h2>
                <p className="text-slate-500 text-sm max-w-sm leading-relaxed">
                  يرجى تحديد مختص من القائمة المنسدلة في الشريط العلوي لعرض البيانات والطلبات وجدول
                  الجلسات الخاص به.
                </p>
              </div>
            ) : (
              <>
                {/* Statistics Row */}
                {isNursing ? (
                  /* 1. بطاقات إحصائية سريعة لمقدم الرعاية (3 بطاقات في الأعلى) */
                  <section className="grid gap-6 grid-cols-1 md:grid-cols-3">
                    {/* Card 1: زيارات اليوم */}
                    <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100/50 flex items-center justify-between transition-all duration-200 hover:shadow-lg">
                      <div className="space-y-1.5 text-right w-full">
                        <span className="text-slate-400 font-bold text-sm block">زيارات اليوم</span>
                        <span className="text-3xl font-black text-slate-950 block leading-none">
                          3
                        </span>
                      </div>
                      <div className="p-4 bg-sky-50 text-[#0284C7] rounded-2xl shrink-0 font-bold">
                        <Calendar className="h-6 w-6" />
                      </div>
                    </div>

                    {/* Card 2: زيارات مكتملة */}
                    <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100/50 flex items-center justify-between transition-all duration-200 hover:shadow-lg">
                      <div className="space-y-1.5 text-right w-full">
                        <span className="text-slate-400 font-bold text-sm block">
                          زيارات مكتملة
                        </span>
                        <span className="text-3xl font-black text-slate-950 block leading-none">
                          12
                        </span>
                      </div>
                      <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0 font-bold">
                        <CheckCircle className="h-6 w-6" />
                      </div>
                    </div>

                    {/* Card 3: مرضى للمتابعة */}
                    <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100/50 flex items-center justify-between transition-all duration-200 hover:shadow-lg">
                      <div className="space-y-1.5 text-right w-full">
                        <span className="text-slate-400 font-bold text-sm block">
                          مرضى للمتابعة
                        </span>
                        <span className="text-3xl font-black text-slate-950 block leading-none">
                          5
                        </span>
                      </div>
                      <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl shrink-0 font-bold">
                        <Users className="h-6 w-6" />
                      </div>
                    </div>
                  </section>
                ) : (
                  /* البطاقات الإحصائية الأصلية للأرطوفونيين والنفسانيين */
                  <section className="grid gap-6 grid-cols-1 sm:grid-cols-2">
                    {/* Card 1: Today's Sessions */}
                    <div className="bg-white rounded-2xl shadow-md p-6 border border-slate-100/50 flex items-center justify-between transition-all duration-200 hover:shadow-lg">
                      <div className="space-y-1.5 text-right w-full">
                        <span className="text-slate-400 font-bold text-sm block">جلسات اليوم</span>
                        <span className="text-3xl font-black text-slate-950 block leading-none">
                          {dynamicSessions.length}
                        </span>
                        <span className="text-slate-500 text-xs block font-bold">
                          {
                            dynamicSessions.filter(
                              (s) => s.status === "قادمة" || s.status === "جارية",
                            ).length
                          }{" "}
                          جلسة قادمة/جارية -{" "}
                          {dynamicSessions.filter((s) => s.status === "مكتملة").length} مكتملة
                        </span>
                      </div>
                      <div className="p-4 bg-sky-50 text-[#0284C7] rounded-2xl shrink-0 font-bold">
                        <Video className="h-6 w-6" />
                      </div>
                    </div>

                    {/* Card 2: Follow-up Patients */}
                    <div className="bg-white rounded-2xl shadow-md p-6 border border-[#EFF6FF] flex items-center justify-between transition-all duration-200 hover:shadow-lg">
                      <div className="space-y-1.5 text-right w-full">
                        <span className="text-slate-400 font-bold text-sm block">
                          مرضى للمتابعة
                        </span>
                        <span className="text-3xl font-black text-slate-950 block leading-none">
                          2
                        </span>
                        <span className="text-slate-505 text-xs block font-bold">
                          يحتاجون تحديث الخطة
                        </span>
                      </div>
                      <div className="p-4 bg-teal-50 text-teal-600 rounded-2xl shrink-0 font-bold">
                        <UserCheck className="h-6 w-6" />
                      </div>
                    </div>
                  </section>
                )}

                {/* 4. Sessions Section Table */}
                <section
                  id="today-sessions"
                  className="bg-white rounded-3xl shadow-md p-6 border border-slate-100/50"
                >
                  {/* Section Header with blue button "عرض الكل" */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-5 flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <h2 className="text-xl font-black text-slate-900">
                        {isNursing ? "الزيارات المجدولة" : "جلسات اليوم"}
                      </h2>
                      <button
                        onClick={() => setIsTableVisible(!isTableVisible)}
                        className="text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-lg border border-sky-200/50 transition cursor-pointer flex items-center gap-1"
                      >
                        {isTableVisible ? "إخفاء" : "عرض"}
                      </button>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {isNursing && (
                        <button
                          onClick={() => setIsMapOpen(true)}
                          className="text-xs md:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 rounded-xl border border-transparent transition-all cursor-pointer shadow-sm hover:shadow flex items-center gap-1.5"
                        >
                          <Compass className="h-4 w-4 shrink-0" />
                          <span>فتح الخريطة</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sessions Table */}
                  {isTableVisible && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-right border-collapse">
                        <thead>
                          {isNursing ? (
                            <tr className="border-b border-slate-100 text-slate-500 text-xs font-bold">
                              <th className="pb-3 pr-2">اسم المريض</th>
                              <th className="pb-3">الخدمة المطلوبة</th>
                              <th className="pb-3">التاريخ والساعة</th>
                              <th className="pb-3 text-left pl-2">الإجراءات</th>
                            </tr>
                          ) : (
                            <tr className="border-b border-slate-100 text-slate-500 text-xs font-bold">
                              <th className="pb-3 pr-2">المريض</th>
                              <th className="pb-3">نوع الجلسة</th>
                              <th className="pb-3">الوقت</th>
                              <th className="pb-3">الحالة</th>
                              <th className="pb-3 text-left pl-2">الإجراء</th>
                            </tr>
                          )}
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {dynamicSessions.length === 0 ? (
                            <tr>
                              <td
                                colSpan={isNursing ? 4 : 5}
                                className="py-12 text-center text-slate-400 font-bold text-sm"
                              >
                                {isNursing
                                  ? "لا توجد زيارات مجدولة حالياً"
                                  : "لا توجد جلسات مجدولة حالياً"}
                              </td>
                            </tr>
                          ) : isNursing ? (
                            /* صفوف جدول الزيارات المجدولة لمقدم الرعاية */
                            dynamicSessions.map((session) => (
                              <tr
                                key={session.id}
                                className="group hover:bg-slate-50/50 transition"
                              >
                                {/* اسم المريض */}
                                <td className="py-4 pr-2 font-black text-slate-900 text-base">
                                  {session.name}
                                </td>
                                {/* الخدمة المطلوبة (من requestedService) */}
                                <td className="py-4 text-slate-700 font-bold text-sm">
                                  {session.requestedService || session.type}
                                </td>
                                {/* التاريخ والساعة */}
                                <td className="py-4 text-slate-600 font-medium text-sm">
                                  <span className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-700 px-3 py-1.5 rounded-xl border border-slate-100 text-xs font-bold">
                                    {session.time}
                                  </span>
                                </td>
                                {/* الإجراءات: زر ابدأ الزيارة (أخضر) + زر فتح الخريطة إذا كانت الزيارة منزلية */}
                                <td className="py-4 text-left pl-2">
                                  <div className="flex items-center gap-2 justify-end flex-wrap">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        handleStartService(session.id);
                                        setToastMessage(`تم بدء الزيارة للمريض: ${session.name}`);
                                        setTimeout(() => setToastMessage(null), 3000);
                                      }}
                                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-bold text-white transition-all bg-emerald-600 hover:bg-emerald-700 shadow px-4 cursor-pointer border-0"
                                    >
                                      ابدأ الزيارة
                                    </button>
                                    {session.isHomeVisit && (
                                      <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("موقع مريض " + session.name)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex h-9 items-center justify-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 px-3.5 rounded-xl text-xs font-bold border border-emerald-200 transition cursor-pointer"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <span>فتح الخريطة 🗺️</span>
                                      </a>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                          ) : (
                            /* صفوف الجلسات الأصلية للأرطوفونيين والنفسانيين */
                            dynamicSessions.map((session) => (
                              <tr
                                key={session.id}
                                className="group hover:bg-slate-50/50 transition"
                              >
                                <td className="py-4 pr-2 font-black text-slate-900 text-base">
                                  <div className="flex items-center gap-2">
                                    <span>{session.name}</span>
                                    {session.isHomeVisit && (
                                      <a
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("موقع مريض " + session.name)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 px-2 py-1 rounded-lg text-xs font-bold border border-emerald-200 transition"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <span>فتح الخريطة 🗺️</span>
                                      </a>
                                    )}
                                  </div>
                                </td>
                                <td className="py-4 text-slate-600 font-bold text-sm">
                                  {session.type}
                                </td>
                                <td className="py-4 text-slate-600 font-medium text-sm">
                                  <span className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-700 px-3 py-1.5 rounded-xl border border-slate-100 text-xs font-bold">
                                    {session.time}
                                  </span>
                                </td>
                                <td className="py-4 text-sm font-bold">
                                  {session.status === "قادمة" && (
                                    <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                                      قادمة
                                    </span>
                                  )}
                                  {session.status === "جارية" && (
                                    <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                                      جارية
                                    </span>
                                  )}
                                  {session.status === "مكتملة" && (
                                    <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-slate-800 text-xs font-bold">
                                      مكتملة
                                    </span>
                                  )}
                                </td>
                                <td className="py-4 text-left pl-2">
                                  <div className="flex items-center gap-2 justify-end">
                                    {session.status === "قادمة" && (
                                      <>
                                        <button
                                          onClick={() => handleStartService(session.id)}
                                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-[11px] font-black text-white transition-all bg-emerald-600 hover:bg-emerald-700 shadow px-3 cursor-pointer border-0"
                                        >
                                          🩺 تنفيذ الخدمة (بدء)
                                        </button>
                                        <Link
                                          to="/video-call"
                                          search={{ specialist: selectedSpecialist }}
                                          className="inline-flex h-9 items-center justify-center gap-1 bg-[#0284C7] hover:bg-[#0274b0] text-[11px] font-black text-white rounded-xl px-3 shadow-sm"
                                        >
                                          اتصال 📹
                                        </Link>
                                      </>
                                    )}
                                    {session.status === "جارية" && (
                                      <button
                                        onClick={() => handleCompleteService(session.id)}
                                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-[11px] font-black text-white transition-all bg-sky-600 hover:bg-sky-700 shadow px-4 cursor-pointer border-0"
                                      >
                                        ✅ اكتمال الطلب (إنهاء)
                                      </button>
                                    )}
                                    {session.status === "مكتملة" && (
                                      <span className="text-emerald-700 text-xs font-black bg-emerald-50 border border-emerald-100 py-1.5 px-3 rounded-xl">
                                        ✨ تم اكتمال الطلب بنجاح
                                      </span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </main>

      {/* Rejection Reason Modal */}
      {isRejectModalOpen && (
        <div
          className="fixed inset-0 bg-black/55 z-55 flex items-center justify-center p-4 animate-fade-in"
          dir="rtl"
        >
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-6 animate-zoom-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-xl font-black text-slate-900">سبب الرفض</h3>
              <button
                onClick={() => {
                  setIsRejectModalOpen(false);
                  setRejectingBookingId(null);
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-700">
                يرجى تحديد سبب رفض الطلب:
              </label>

              <div className="space-y-2.5">
                {[
                  "الموعد غير متاح",
                  "خارج نطاق التغطية",
                  "الخدمة غير متوفرة",
                  "ضغط المواعيد",
                  "سبب آخر",
                ].map((reason) => (
                  <label
                    key={reason}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all duration-150 ${
                      rejectReason === reason
                        ? "bg-rose-50 border-rose-200 text-rose-900 font-bold"
                        : "bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="rejection-reason"
                      value={reason}
                      checked={rejectReason === reason}
                      onChange={() => setRejectReason(reason)}
                      className="accent-rose-600 h-4.5 w-4.5"
                    />
                    <span className="text-sm font-semibold">{reason}</span>
                  </label>
                ))}
              </div>

              {rejectReason === "سبب آخر" && (
                <div className="space-y-1.5 pt-2 animate-fade-in">
                  <label className="block text-xs font-bold text-slate-500">
                    اكتب سبب الرفض بالتفصيل:
                  </label>
                  <textarea
                    rows={3}
                    value={customReasonText}
                    onChange={(e) => setCustomReasonText(e.target.value)}
                    placeholder="اكتب سبب الرفض هنا..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 transition-all shadow-sm"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={confirmRejection}
                disabled={rejectReason === "سبب آخر" && !customReasonText.trim()}
                className="flex-1 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl transition cursor-pointer text-sm shadow-md"
              >
                تأكيد الرفض وإرسال الإشعار
              </button>
              <button
                onClick={() => {
                  setIsRejectModalOpen(false);
                  setRejectingBookingId(null);
                }}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 px-4 rounded-xl transition cursor-pointer text-sm border border-slate-200"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal إضافة نشاط جديد */}
      {isAddExerciseModalOpen && (
        <div
          className="fixed inset-0 bg-black/55 z-55 flex items-center justify-center p-4 animate-fade-in"
          dir="rtl"
        >
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-5 animate-zoom-in text-right">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                <span>➕</span>
                <span>إضافة نشاط جديد</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsAddExerciseModalOpen(false);
                  setExerciseFormError("");
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer p-1 rounded-lg hover:bg-slate-100 transition-colors"
                aria-label="إغلاق"
              >
                ✕
              </button>
            </div>

            {exerciseFormError && (
              <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-bold">
                {exerciseFormError}
              </div>
            )}

            <form onSubmit={handleSaveCustomExercise} className="space-y-4">
              {/* حقل اسم النشاط */}
              <div className="space-y-1.5">
                <label htmlFor="exerciseName" className="block text-xs font-black text-slate-700">
                  اسم النشاط
                </label>
                <input
                  id="exerciseName"
                  type="text"
                  required
                  value={exerciseName}
                  onChange={(e) => {
                    setExerciseName(e.target.value);
                    if (exerciseFormError) setExerciseFormError("");
                  }}
                  placeholder="أدخل اسم النشاط..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] transition-all"
                />
              </div>

              {/* حقل وصف النشاط */}
              <div className="space-y-1.5">
                <label
                  htmlFor="exerciseDescription"
                  className="block text-xs font-black text-slate-700"
                >
                  وصف النشاط
                </label>
                <textarea
                  id="exerciseDescription"
                  rows={3}
                  value={exerciseDescription}
                  onChange={(e) => setExerciseDescription(e.target.value)}
                  placeholder="أدخل وصف النشاط..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] transition-all resize-none"
                />
              </div>

              {/* قائمة النوع */}
              <div className="space-y-1.5">
                <label
                  htmlFor="exerciseCategory"
                  className="block text-xs font-black text-slate-700"
                >
                  النوع
                </label>
                <select
                  id="exerciseCategory"
                  value={exerciseCategory}
                  onChange={(e) => setExerciseCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] transition-all cursor-pointer"
                >
                  <option value="نطق">نطق</option>
                  <option value="لغة">لغة</option>
                  <option value="استرخاء">استرخاء</option>
                  <option value="تأمل">تأمل</option>
                  <option value="سلوكي">سلوكي</option>
                  <option value="أخرى">أخرى</option>
                </select>
              </div>

              {/* أزرار الإجراء */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddExerciseModalOpen(false);
                    setExerciseFormError("");
                  }}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs cursor-pointer transition-all"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0274b0] text-white font-black text-xs cursor-pointer shadow-sm hover:shadow transition-all border border-transparent"
                >
                  حفظ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal تأكيد حذف النشاط */}
      {exerciseToDelete && (
        <div
          className="fixed inset-0 bg-black/55 z-55 flex items-center justify-center p-4 animate-fade-in"
          dir="rtl"
        >
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full shadow-2xl border border-slate-100 space-y-5 animate-zoom-in text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl">
              <Trash2 className="w-7 h-7 text-rose-600" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-900 leading-snug">
                هل أنت متأكد من حذف هذا النشاط؟
              </h3>
              {exerciseToDelete.name && (
                <p className="text-xs font-semibold text-slate-500">«{exerciseToDelete.name}»</p>
              )}
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleConfirmDeleteExercise}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 px-4 rounded-xl transition cursor-pointer text-sm shadow-md"
              >
                نعم، احذف
              </button>
              <button
                type="button"
                onClick={() => setExerciseToDelete(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2.5 px-4 rounded-xl transition cursor-pointer text-sm border border-slate-200"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal تسجيل مداخلة طبية جديدة لمقدم الرعاية */}
      {isNewInterventionModalOpen && (
        <div
          className="fixed inset-0 bg-black/55 z-55 flex items-center justify-center p-4 animate-fade-in"
          dir="rtl"
        >
          <div className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-5 animate-zoom-in text-right">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                <span>➕</span>
                <span>تسجيل مداخلة جديدة</span>
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsNewInterventionModalOpen(false);
                  setInterventionFormError("");
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer p-1 rounded-lg hover:bg-slate-100 transition-colors"
                aria-label="إغلاق"
              >
                ✕
              </button>
            </div>

            {interventionFormError && (
              <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-xs font-bold">
                {interventionFormError}
              </div>
            )}

            <form onSubmit={handleSaveIntervention} className="space-y-4">
              {/* اسم المريض */}
              <div className="space-y-1.5">
                <label
                  htmlFor="interventionPatient"
                  className="block text-xs font-black text-slate-700"
                >
                  اسم المريض
                </label>
                <input
                  id="interventionPatient"
                  type="text"
                  value={interventionPatientName}
                  onChange={(e) => setInterventionPatientName(e.target.value)}
                  placeholder="مثال: فاطمة الزهراء"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] transition-all"
                />
              </div>

              {/* نوع التدخل */}
              <div className="space-y-1.5">
                <label
                  htmlFor="interventionType"
                  className="block text-xs font-black text-slate-700"
                >
                  نوع التدخل <span className="text-rose-500">*</span>
                </label>
                <input
                  id="interventionType"
                  type="text"
                  required
                  value={interventionType}
                  onChange={(e) => {
                    setInterventionType(e.target.value);
                    if (interventionFormError) setInterventionFormError("");
                  }}
                  placeholder="مثال: قياس المؤشرات الحيوية، تغيير ضمادات، حقن..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] transition-all"
                />
              </div>

              {/* الدواء */}
              <div className="space-y-1.5">
                <label
                  htmlFor="interventionMedication"
                  className="block text-xs font-black text-slate-700"
                >
                  الدواء
                </label>
                <input
                  id="interventionMedication"
                  type="text"
                  value={interventionMedication}
                  onChange={(e) => setInterventionMedication(e.target.value)}
                  placeholder="اسم الدواء أو الجرعة إن وُجدت..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] transition-all"
                />
              </div>

              {/* ملاحظات */}
              <div className="space-y-1.5">
                <label
                  htmlFor="interventionNotes"
                  className="block text-xs font-black text-slate-700"
                >
                  ملاحظات
                </label>
                <textarea
                  id="interventionNotes"
                  rows={3}
                  value={interventionNotes}
                  onChange={(e) => setInterventionNotes(e.target.value)}
                  placeholder="أدخل أي ملاحظات سريرية أو توجيهات..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0284C7] focus:ring-1 focus:ring-[#0284C7] transition-all resize-none"
                />
              </div>

              {/* أزرار الإجراء */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsNewInterventionModalOpen(false);
                    setInterventionFormError("");
                  }}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs cursor-pointer transition-all"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-7 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0274b0] text-white font-black text-xs cursor-pointer shadow-sm hover:shadow transition-all border border-transparent"
                >
                  حفظ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ScheduleManagementPanel({
  specialistId,
  specialistName,
}: {
  specialistId: number;
  specialistName: string;
}) {
  const [availableDays, setAvailableDays] = useState<string[]>([]);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const defaultDays = [
    "اليوم - 27 جوان",
    "غداً - 28 جوان",
    "الإثنين - 29 جوان",
    "الثلاثاء - 30 جوان",
    "الأربعاء - 01 جويلية",
    "الخميس - 02 جويلية",
    "الجمعة - 03 جويلية",
  ];

  const defaultTimes = [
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

  useEffect(() => {
    try {
      const stored = localStorage.getItem(`takafol_specialist_schedule_${specialistId}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        setAvailableDays(parsed.days || defaultDays);
        setAvailableTimes(parsed.times || defaultTimes);
      } else {
        setAvailableDays(defaultDays);
        setAvailableTimes(defaultTimes);
      }
    } catch (e) {
      console.error(e);
      setAvailableDays(defaultDays);
      setAvailableTimes(defaultTimes);
    }
    setSaveSuccess(false);
  }, [specialistId]);

  const handleToggleDay = (day: string) => {
    if (availableDays.includes(day)) {
      setAvailableDays(availableDays.filter((d) => d !== day));
    } else {
      setAvailableDays([...availableDays, day]);
    }
  };

  const handleToggleTime = (time: string) => {
    if (availableTimes.includes(time)) {
      setAvailableTimes(availableTimes.filter((t) => t !== time));
    } else {
      setAvailableTimes([...availableTimes, time]);
    }
  };

  const handleSave = () => {
    try {
      const schedule = { days: availableDays, times: availableTimes };
      localStorage.setItem(`takafol_specialist_schedule_${specialistId}`, JSON.stringify(schedule));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-right font-sans" dir="rtl">
      <div>
        <h1 className="text-3xl font-black text-slate-900 leading-tight">
          جدول التوفر الخاص بالمختص
        </h1>
        <p className="text-sm text-slate-500 mt-1 font-semibold">
          حدد الأيام والساعات المتاحة لتقديم الخدمات للمرضى (البيانات تُحفظ تلقائياً لكل مختص)
        </p>
      </div>

      {saveSuccess && (
        <div className="bg-emerald-50 border-2 border-emerald-200 text-emerald-800 p-4 rounded-2xl font-black text-sm flex items-center gap-2 animate-fade-in">
          <span>✅</span>
          <span>
            تم حفظ جدول التوفر للمختص "{specialistName}" بنجاح! سيتم تحديث المواعيد المعروضة للمرضى
            فوراً.
          </span>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Days card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
              <span>📅</span>
              <span>تحديد أيام التوفر</span>
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1">
              اختر الأيام التي يمكنك استقبال المرضى فيها:
            </p>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {defaultDays.map((d) => {
              const checked = availableDays.includes(d);
              return (
                <label
                  key={d}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border transition cursor-pointer select-none ${
                    checked
                      ? "bg-sky-50 border-sky-200 text-sky-900 font-bold"
                      : "bg-slate-50 border-slate-100 text-slate-500 font-medium"
                  }`}
                >
                  <span className="text-sm">{d}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleDay(d)}
                    className="h-5 w-5 rounded border-slate-300 text-[#0284C7] focus:ring-[#0284C7] cursor-pointer"
                  />
                </label>
              );
            })}
          </div>
        </div>

        {/* Times card */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
              <span>⏰</span>
              <span>تحديد ساعات التوفر</span>
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1">
              حدد الساعات المتاحة للخدمة في أيام التوفر:
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
            {defaultTimes.map((t) => {
              const checked = availableTimes.includes(t);
              return (
                <label
                  key={t}
                  className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer select-none ${
                    checked
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900 font-bold"
                      : "bg-slate-50 border-slate-100 text-slate-500 font-medium"
                  }`}
                >
                  <span className="text-xs">{t}</span>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleTime(t)}
                    className="h-4.5 w-4.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                </label>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <button
          onClick={() => {
            setAvailableDays(defaultDays);
            setAvailableTimes(defaultTimes);
          }}
          className="px-6 py-3 border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition cursor-pointer text-sm"
        >
          إعادة التعيين للافتراضي 🔄
        </button>
        <button
          onClick={handleSave}
          className="px-8 py-3 bg-[#0284C7] hover:bg-[#0274b0] text-white font-black rounded-2xl shadow transition cursor-pointer text-sm font-sans"
        >
          حفظ جدول التوفر 💾
        </button>
      </div>
    </div>
  );
}
