import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import {
  Search,
  Star,
  MapPin,
  Calendar,
  Navigation,
  User,
  AlertCircle,
  X,
  UserSquare,
  ArrowRight,
} from "lucide-react";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      service: (search.service as string) || undefined,
    };
  },
  head: () => ({ meta: [{ title: "ابحث عن مختص — تكفل" }] }),
  component: SearchPage,
});

export interface Specialist {
  id: number;
  name: string;
  service: "speech" | "psych" | "care";
  specialty: string;
  city: string;
  rating: number;
  distance: number;
  distanceText: string;
  nextAppointment: string;
  availabilityRank: number; // 0: اليوم, 1: غداً, 2: بعد غد/مستقبلاً
  gender?: "male" | "female";
}

export function getSpecialistServices(
  specialistId: number | string,
  serviceType: "speech" | "psych" | "care",
) {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(`takafol_specialist_services_${specialistId}`);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error("Error parsing specialist services", e);
      }
    }
  }

  const defaultServices = {
    speech: [
      { name: "تقييم اضطرابات النطق", duration: "⏱️ 45 دقيقة" },
      { name: "جلسة علاج نطق", duration: "⏱️ 30 دقيقة" },
      { name: "متابعة عن بعد", duration: "⏱️ 30 دقيقة" },
    ],
    psych: [
      { name: "تقييم نفسي أولي", duration: "⏱️ 60 دقيقة" },
      { name: "جلسة دعم نفسي", duration: "⏱️ 45 دقيقة" },
      { name: "استشارة عن بعد", duration: "⏱️ 30 دقيقة" },
    ],
    care: [
      { name: "حقن وإبر", duration: "⏱️ 15-30 دقيقة" },
      { name: "غيار على الجروح", duration: "⏱️ 30-45 دقيقة" },
      { name: "جليس مريض", duration: "⏱️ حسب الحاجة" },
      { name: "جليس مسن", duration: "⏱️ حسب الحاجة" },
      { name: "مرافقة للمستشفى", duration: "⏱️ حسب الحاجة" },
      { name: "مرافقة طفل", duration: "⏱️ حسب الحاجة" },
    ],
  };

  return defaultServices[serviceType] || [];
}

export const LOCAL_SPECIALISTS: Specialist[] = [
  // الأرطوفونيا (10 مختصين)
  {
    id: 101,
    name: "أ. أمينة بوقرة",
    service: "speech",
    specialty: "أرطوفونيا",
    city: "سطيف المدينة",
    rating: 4.8,
    distance: 1.2,
    distanceText: "1.2 كم",
    nextAppointment: "غداً 10:00 ص",
    availabilityRank: 1,
  },
  {
    id: 2,
    name: "محمد زروق",
    service: "speech",
    specialty: "أخصائي أرطوفوني",
    city: "العلمة",
    rating: 4.6,
    distance: 3.8,
    distanceText: "3.8 كم",
    nextAppointment: "بعد غد 2:00 م",
    availabilityRank: 2,
  },
  {
    id: 3,
    name: "أ. سليمة عثماني",
    service: "speech",
    specialty: "أخصائية أرطوفونيا",
    city: "عين أرنات",
    rating: 4.9,
    distance: 5.1,
    distanceText: "5.1 كم",
    nextAppointment: "اليوم 4:00 م",
    availabilityRank: 0,
  },
  {
    id: 4,
    name: "أ. ياسين بودبزة",
    service: "speech",
    specialty: "أرطوفونيا",
    city: "قجال",
    rating: 4.7,
    distance: 8.3,
    distanceText: "8.3 كم",
    nextAppointment: "غداً 11:30 ص",
    availabilityRank: 1,
  },
  {
    id: 5,
    name: "أ. نورة شريفي",
    service: "speech",
    specialty: "أرطوفونيا",
    city: "صالح باي",
    rating: 4.5,
    distance: 6.0,
    distanceText: "6.0 كم",
    nextAppointment: "بعد غد 9:30 ص",
    availabilityRank: 2,
  },
  {
    id: 6,
    name: "أ. هاجر بوعكاز",
    service: "speech",
    specialty: "أرطوفونيا",
    city: "بوقاعة",
    rating: 4.8,
    distance: 4.2,
    distanceText: "4.2 كم",
    nextAppointment: "اليوم 2:00 م",
    availabilityRank: 0,
  },
  {
    id: 7,
    name: "أ. فريد زواوي",
    service: "speech",
    specialty: "أرطوفونيا",
    city: "عين آزال",
    rating: 4.3,
    distance: 9.1,
    distanceText: "9.1 كم",
    nextAppointment: "بعد غد 11:00 ص",
    availabilityRank: 2,
  },
  {
    id: 8,
    name: "أ. مريم جلابي",
    service: "speech",
    specialty: "أرطوفونيا",
    city: "سطيف المدينة",
    rating: 4.9,
    distance: 0.5,
    distanceText: "0.5 كم",
    nextAppointment: "غداً 1:30 م",
    availabilityRank: 1,
  },
  {
    id: 9,
    name: "أ. إلياس معمري",
    service: "speech",
    specialty: "أرطوفونيا",
    city: "العلمة",
    rating: 4.4,
    distance: 2.3,
    distanceText: "2.3 كم",
    nextAppointment: "اليوم 5:00 م",
    availabilityRank: 0,
  },
  {
    id: 10,
    name: "أ. إكرام بلغول",
    service: "speech",
    specialty: "أرطوفونيا",
    city: "عين أرنات",
    rating: 4.7,
    distance: 7.0,
    distanceText: "7.0 كم",
    nextAppointment: "بعد غد 4:00 م",
    availabilityRank: 2,
  },

  // الدعم النفسي (10 مختصين)
  {
    id: 102,
    name: "أ. كمال بوشارب",
    service: "psych",
    specialty: "دعم نفسي",
    city: "سطيف المدينة",
    rating: 4.7,
    distance: 0.8,
    distanceText: "0.8 كم",
    nextAppointment: "غداً 11:00 ص",
    availabilityRank: 1,
  },
  {
    id: 12,
    name: "أ. فاطمة لوصيف",
    service: "psych",
    specialty: "أخصائية نفسية",
    city: "بوقاعة",
    rating: 4.5,
    distance: 7.2,
    distanceText: "7.2 كم",
    nextAppointment: "الأسبوع القادم",
    availabilityRank: 2,
  },
  {
    id: 13,
    name: "مراد قادري",
    service: "psych",
    specialty: "معالج نفسي",
    city: "عين آزال",
    rating: 4.8,
    distance: 4.5,
    distanceText: "4.5 كم",
    nextAppointment: "بعد غد 9:00 ص",
    availabilityRank: 2,
  },
  {
    id: 14,
    name: "أ. نجاة بلغول",
    service: "psych",
    specialty: "دعم نفسي",
    city: "العلمة",
    rating: 4.9,
    distance: 2.1,
    distanceText: "2.1 كم",
    nextAppointment: "اليوم 1:00 م",
    availabilityRank: 0,
  },
  {
    id: 15,
    name: "أ. عبد الحق زواوي",
    service: "psych",
    specialty: "دعم نفسي",
    city: "قجال",
    rating: 4.6,
    distance: 9.0,
    distanceText: "9.0 كم",
    nextAppointment: "غداً 3:00 م",
    availabilityRank: 1,
  },
  {
    id: 16,
    name: "أ. وسيلة معمري",
    service: "psych",
    specialty: "دعم نفسي",
    city: "صالح باي",
    rating: 4.7,
    distance: 5.5,
    distanceText: "5.5 كم",
    nextAppointment: "بعد غد 10:30 ص",
    availabilityRank: 2,
  },
  {
    id: 17,
    name: "أ. سامي شريفي",
    service: "psych",
    specialty: "دعم نفسي",
    city: "سطيف المدينة",
    rating: 4.2,
    distance: 3.1,
    distanceText: "3.1 كم",
    nextAppointment: "اليوم 3:30 م",
    availabilityRank: 0,
  },
  {
    id: 18,
    name: "أ. هدى بوعيشة",
    service: "psych",
    specialty: "دعم نفسي",
    city: "العلمة",
    rating: 4.8,
    distance: 1.0,
    distanceText: "1.0 كم",
    nextAppointment: "غداً 9:00 ص",
    availabilityRank: 1,
  },
  {
    id: 19,
    name: "أ. رشيد حمداوي",
    service: "psych",
    specialty: "دعم نفسي",
    city: "عين أرنات",
    rating: 4.5,
    distance: 6.3,
    distanceText: "6.3 كم",
    nextAppointment: "بعد غد 12:00 م",
    availabilityRank: 2,
  },
  {
    id: 20,
    name: "أ. سارة بودبزة",
    service: "psych",
    specialty: "دعم نفسي",
    city: "بوقاعة",
    rating: 4.6,
    distance: 8.0,
    distanceText: "8.0 كم",
    nextAppointment: "غداً 2:00 م",
    availabilityRank: 1,
  },

  // التمريض والمرافقة (10 مقدمين)
  {
    id: 103,
    name: "أحمد جلابي",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "سطيف المدينة",
    rating: 4.9,
    distance: 1.5,
    distanceText: "1.5 كم",
    nextAppointment: "اليوم 6:00 م",
    availabilityRank: 0,
  },
  {
    id: 22,
    name: "سعاد بلقاسم",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "العلمة",
    rating: 4.7,
    distance: 3.2,
    distanceText: "3.2 كم",
    nextAppointment: "غداً 8:00 ص",
    availabilityRank: 1,
  },
  {
    id: 23,
    name: "ليلى معمري",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "عين أرنات",
    rating: 4.6,
    distance: 6.0,
    distanceText: "6.0 كم",
    nextAppointment: "بعد غد 1:00 م",
    availabilityRank: 2,
  },
  {
    id: 24,
    name: "كريم بوعيشة",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "بوقاعة",
    rating: 4.8,
    distance: 4.0,
    distanceText: "4.0 كم",
    nextAppointment: "اليوم 11:00 ص",
    availabilityRank: 0,
  },
  {
    id: 25,
    name: "نادية حمداوي",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "قجال",
    rating: 4.5,
    distance: 7.8,
    distanceText: "7.8 كم",
    nextAppointment: "غداً 4:30 م",
    availabilityRank: 1,
  },
  {
    id: 26,
    name: "إسماعيل شريط",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "صالح باي",
    rating: 4.7,
    distance: 5.3,
    distanceText: "5.3 كم",
    nextAppointment: "بعد غد 3:30 م",
    availabilityRank: 2,
  },
  {
    id: 27,
    name: "أ. نجيب زروق",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "عين آزال",
    rating: 4.3,
    distance: 9.5,
    distanceText: "9.5 كم",
    nextAppointment: "غداً 10:30 ص",
    availabilityRank: 1,
  },
  {
    id: 28,
    name: "أ. سامية بلغول",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "سطيف المدينة",
    rating: 4.9,
    distance: 0.7,
    distanceText: "0.7 كم",
    nextAppointment: "اليوم 9:00 ص",
    availabilityRank: 0,
  },
  {
    id: 29,
    name: "أ. فؤاد جلابي",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "العلمة",
    rating: 4.4,
    distance: 2.8,
    distanceText: "2.8 كم",
    nextAppointment: "بعد غد 12:30 م",
    availabilityRank: 2,
  },
  {
    id: 30,
    name: "أ. ملاك شريفي",
    service: "care",
    specialty: "تمريض ومرافقة",
    city: "عين أرنات",
    rating: 4.8,
    distance: 6.9,
    distanceText: "6.9 كم",
    nextAppointment: "غداً 5:00 م",
    availabilityRank: 1,
  },
];

// Helper to get specialist gender
export function getSpecialistGender(name: string): "male" | "female" {
  const femaleKeywords = [
    "أمينة",
    "سليمة",
    "نورة",
    "هاجر",
    "مريم",
    "إكرام",
    "فاطمة",
    "نجاة",
    "وسيلة",
    "هدى",
    "سارة",
    "سعاد",
    "ليلى",
    "نادية",
    "سامية",
    "ملاك",
  ];
  const isFemale =
    femaleKeywords.some((kw) => name.includes(kw)) ||
    name.includes("أخصائية") ||
    name.includes("مقدمة");
  return isFemale ? "female" : "male";
}

// Helper to get first letter of name while stripping common titles
const getFirstLetter = (name: string) => {
  const cleanName = name.replace(/^(أ\.?\s+|د\.?\s+)/, "");
  return cleanName.charAt(0) || name.charAt(0);
};

// Helper to get beautiful custom-themed color for each specialist stably
const AVATAR_COLORS = [
  "bg-[#3B82F6]", // أزرق
  "bg-[#10B981]", // أخضر
  "bg-[#8B5CF6]", // بنفسجي
  "bg-[#F59E0B]", // برتقالي
  "bg-[#EC4899]", // وردي
];

const getAvatarBgColor = (id: number) => {
  return AVATAR_COLORS[id % AVATAR_COLORS.length];
};

function SearchPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedService, setSelectedService] = useState("all");
  const [selectedCity, setSelectedCity] = useState("all");
  const [sortBy, setSortBy] = useState<"top-rated" | "closest" | "soonest">("top-rated");
  const [locationError, setLocationError] = useState<string | null>(null);
  const [filteredSpecialists, setFilteredSpecialists] = useState<Specialist[]>(LOCAL_SPECIALISTS);
  const [selectedServices, setSelectedServices] = useState<Record<number, string>>({});
  const [customServices, setCustomServices] = useState<Record<number, string>>({});

  const { service } = Route.useSearch();
  const [hasServiceFilter, setHasServiceFilter] = useState(false);

  // Read service parameter if initialized from external link
  useEffect(() => {
    let activeService: string | undefined = undefined;
    if (service && ["speech", "psych", "care"].includes(service)) {
      activeService = service;
    } else {
      const params = new URLSearchParams(window.location.search);
      const serviceParam = params.get("service") || params.get("type");
      if (serviceParam && ["speech", "psych", "care"].includes(serviceParam)) {
        activeService = serviceParam;
      }
    }

    if (activeService) {
      setSelectedService(activeService);
      setHasServiceFilter(true);
    } else {
      setHasServiceFilter(false);
    }
  }, [service]);

  const handleSortByClosest = () => {
    if (!navigator.geolocation) {
      setLocationError("المتصفح الخاص بك لا يدعم ميزة تحديد الموقع الجغرافي.");
      setSortBy("top-rated");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      () => {
        setLocationError(null);
        setSortBy("closest");
      },
      () => {
        setLocationError("يرجى تفعيل صلاحية الوصول للموقع الجغرافي لتحديد المختصين الأقرب إليك.");
        setSortBy("top-rated");
      },
    );
  };

  useEffect(() => {
    let result = [...LOCAL_SPECIALISTS];

    // Filter by service
    if (selectedService !== "all") {
      result = result.filter((sp) => sp.service === selectedService);
    }

    // Filter by city/region
    if (selectedCity !== "all") {
      result = result.filter((sp) => sp.city === selectedCity);
    }

    // Filter by name (search query)
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase();
      result = result.filter((sp) => sp.name.toLowerCase().includes(q));
    }

    // Sort appropriately
    if (sortBy === "top-rated") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "closest") {
      result.sort((a, b) => a.distance - b.distance);
    } else if (sortBy === "soonest") {
      result.sort((a, b) => a.availabilityRank - b.availabilityRank);
    }

    setFilteredSpecialists(result);
  }, [searchQuery, selectedService, selectedCity, sortBy]);

  return (
    <PageShell>
      <div className="mx-auto max-w-7xl px-4 py-12" dir="rtl">
        <Link
          to="/services"
          search={{
            service: selectedService !== "all" ? selectedService : undefined,
          }}
          className="inline-flex items-center gap-1.5 bg-transparent text-[#0284C7] rounded-lg px-3 py-1 hover:bg-sky-50 transition-all text-sm font-bold cursor-pointer mb-4"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة إلى الخدمات</span>
        </Link>

        {/* Section Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-foreground">ابحث عن مختص</h1>
          <p className="mt-2 text-sm text-slate-500">
            اعثر على المختص المناسب لك من بين المختصين الموثقين في ولاية سطيف.
          </p>
        </div>

        {/* أدوات البحث والتصفية */}
        <div
          className={`grid gap-4 ${hasServiceFilter ? "md:grid-cols-2" : "md:grid-cols-3"} mb-6`}
        >
          {/* حقل البحث بالاسم */}
          <div className="relative">
            <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم المختص..."
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white pr-11 pl-4 text-sm focus:ring-2 focus:ring-[#0284C7] focus:outline-none"
            />
          </div>

          {/* قائمة منسدلة اختر الخدمة */}
          {!hasServiceFilter && (
            <div className="relative">
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm focus:ring-2 focus:ring-[#0284C7] focus:outline-none appearance-none cursor-pointer"
              >
                <option value="all">كل الخدمات</option>
                <option value="speech">الأرطوفونيا</option>
                <option value="psych">الدعم النفسي</option>
                <option value="care">التمريض والمرافقة</option>
              </select>
              <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-slate-400" />
            </div>
          )}

          {/* قائمة منسدلة المنطقة */}
          <div className="relative">
            <MapPin className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="h-12 w-full rounded-2xl border border-slate-200 bg-white pr-11 pl-4 text-sm focus:ring-2 focus:ring-[#0284C7] focus:outline-none appearance-none cursor-pointer"
            >
              <option value="all">كل مناطق سطيف</option>
              <option value="سطيف المدينة">سطيف المدينة</option>
              <option value="العلمة">العلمة</option>
              <option value="عين أرنات">عين أرنات</option>
              <option value="بوقاعة">بوقاعة</option>
              <option value="عين آزال">عين آزال</option>
              <option value="قجال">قجال</option>
              <option value="صالح باي">صالح باي</option>
            </select>
            <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-slate-400" />
          </div>
        </div>

        {/* خيارات الترتيب */}
        <div className="flex flex-wrap gap-2.5 mb-2">
          {/* الأعلى تقييماً */}
          <button
            onClick={() => setSortBy("top-rated")}
            className={`inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              sortBy === "top-rated"
                ? "bg-[#0284C7] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Star className="h-4 w-4" />
            <span>الأعلى تقييماً</span>
          </button>

          {/* الأقرب إليّ */}
          <button
            onClick={handleSortByClosest}
            className={`inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              sortBy === "closest"
                ? "bg-[#0284C7] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Navigation className="h-4 w-4" />
            <span>الأقرب إليّ</span>
          </button>

          {/* المتاح قريباً */}
          <button
            onClick={() => setSortBy("soonest")}
            className={`inline-flex items-center gap-1.5 px-4.5 py-2.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              sortBy === "soonest"
                ? "bg-[#0284C7] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>المتاح قريباً</span>
          </button>
        </div>

        {/* تنبيه في حال رفض إذن الموقع */}
        {locationError && (
          <div className="mt-3 mb-6 flex items-center justify-between gap-3 rounded-xl bg-orange-50 border border-orange-100 p-3.5 text-sm text-orange-800 animate-fade-in">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500 shrink-0" />
              <span>{locationError}</span>
            </div>
            <button
              onClick={() => setLocationError(null)}
              className="text-orange-500 hover:text-orange-700 transition"
              aria-label="إغلاق التنبيه"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="h-6" />

        {/* قائمة المختصين */}
        {filteredSpecialists.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-slate-100 shadow-sm mt-4">
            <p className="text-slate-400 text-sm">لا يوجد مختصون يطابقون خيارات البحث.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4 mt-2">
            {filteredSpecialists.map((sp) => (
              <div
                key={sp.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white rounded-2xl border border-slate-100 shadow-md p-4 transition-all hover:shadow-lg hover:-translate-y-1"
              >
                {/* اليمين والمنتصف: معلومات المختص مع الصورة */}
                <div className="flex flex-col md:flex-row items-center md:items-start gap-4">
                  {/* الصورة الشخصية */}
                  <div
                    className={`w-14 h-14 rounded-full ${getAvatarBgColor(sp.id)} flex items-center justify-center text-white font-bold text-xl shrink-0 select-none shadow-sm`}
                  >
                    {getFirstLetter(sp.name)}
                  </div>

                  {/* معلومات المختص */}
                  <div className="space-y-1.5 w-full text-center md:text-right">
                    <h3 className="text-lg font-bold text-slate-800 leading-tight">{sp.name}</h3>

                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-0.5">
                      {/* التقييم */}
                      <div className="flex items-center gap-0.5 text-sm font-bold text-amber-500">
                        <Star className="h-4 w-4 fill-current" />
                        <span>{sp.rating}</span>
                      </div>

                      <span className="text-slate-350 hidden md:inline">•</span>

                      {/* المدينة */}
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>{sp.city}</span>
                      </div>

                      <span className="text-slate-350 hidden md:inline">•</span>

                      {/* المسافة */}
                      <span className="inline-flex items-center gap-1 bg-[#DCFCE7] text-[#166534] px-2 py-0.5 rounded-lg text-xs font-bold font-mono">
                        <Navigation className="h-3 w-3" />
                        <span>{sp.distanceText}</span>
                      </span>

                      <span className="text-slate-350 hidden md:inline">•</span>

                      {/* أقرب موعد */}
                      <span className="text-xs text-slate-500 font-medium">
                        أقرب موعد: {sp.nextAppointment}
                      </span>
                    </div>
                  </div>
                </div>

                {/* زر عرض الملف */}
                <div className="w-full md:w-auto flex items-center justify-center pt-2 md:pt-0">
                  <Link
                    to="/specialist-profile"
                    search={{
                      id: sp.id,
                      specialistId: sp.id,
                      service: sp.specialty,
                      selectedService:
                        selectedServices[sp.id] === "أخرى"
                          ? customServices[sp.id] || ""
                          : selectedServices[sp.id] || undefined,
                    }}
                    className="w-full md:w-auto text-center bg-[#0284C7] hover:bg-[#0274b0] text-white px-6 py-2.5 rounded-xl font-bold text-sm transition shadow-sm whitespace-nowrap cursor-pointer animate-fade-in"
                  >
                    عرض الملف
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
