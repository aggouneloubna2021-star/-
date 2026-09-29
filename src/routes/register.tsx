import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { useState } from "react";
import {
  User,
  Mail,
  Lock,
  LockKeyhole,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  Briefcase,
} from "lucide-react";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "إنشاء حساب جديد — تكفل" }] }),
  component: RegisterPage,
});

type Role = "specialist" | "beneficiary";

interface StoredUser {
  email: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  specialty?: string;
}

function RegisterPage() {
  const navigate = useNavigate();

  // Selected Tab/Role style: defaults to beneficiary
  const [role, setRole] = useState<Role>("beneficiary");

  // Form fields
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [specialty, setSpecialty] = useState("أرطوفونيا");

  // UX & Feedback
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!firstName.trim() || !lastName.trim()) {
      setError("الرجاء إدخال الاسم واللقب.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      setError("الرجاء إدخال بريد إلكتروني صحيح.");
      return;
    }

    if (password !== confirmPassword) {
      setError("كلمتا المرور غير متطابقتين");
      return;
    }

    // Read users from localStorage
    let users: StoredUser[] = [];
    try {
      const stored = localStorage.getItem("users");
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          users = parsed as StoredUser[];
        }
      }
    } catch {
      users = [];
    }

    // Check if email already registered
    const normalizedEmail = email.trim().toLowerCase();
    const isExisting = users.some(
      (u) => u?.email && u.email.trim().toLowerCase() === normalizedEmail,
    );

    if (isExisting) {
      setError("هذا البريد مسجل مسبقاً");
      return;
    }

    // Prepare new user object
    const newUser: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      role: Role;
      specialty?: string;
    } = {
      email: email.trim(),
      password,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      role,
    };

    if (role === "specialist") {
      newUser.specialty = specialty;
    }

    users.push(newUser);

    try {
      localStorage.setItem("users", JSON.stringify(users));
    } catch (err) {
      console.error("Failed to save user in localStorage", err);
    }

    setSuccess(true);
    navigate({ to: "/login" });
  };

  return (
    <PageShell>
      <div
        dir="rtl"
        className="relative min-h-[85vh] bg-white px-4 py-12 md:py-20 flex flex-col justify-center items-center overflow-hidden font-sans"
      >
        {/* Subtle top decoration (light blue gradient) */}
        <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-[#E0F2FE]/60 via-[#F0F9FF]/20 to-transparent pointer-events-none" />

        {/* Decorative background shapes */}
        <div className="absolute top-1/4 -right-24 w-80 h-80 rounded-full bg-sky-200/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 -left-24 w-80 h-80 rounded-full bg-teal-200/10 blur-3xl pointer-events-none" />

        <div className="w-full max-w-xl relative z-10">
          {/* Header text */}
          <div className="text-center mb-8 space-y-3">
            <h1 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight leading-tight">
              انضم إلى أسرة <span className="text-[#0284C7]">تكفل</span>
            </h1>
            <p className="text-sm md:text-base text-slate-500 font-medium">
              الخطوة الأولى نحو رعاية أسهل وأقرب
            </p>
          </div>

          {/* Form and Tabs Card */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl shadow-slate-100/50 p-6 md:p-8 space-y-6">
            {/* 1. Tabs at the top */}
            <div className="grid grid-cols-2 p-1.5 bg-slate-100/80 rounded-2xl gap-1">
              <button
                type="button"
                onClick={() => {
                  setRole("specialist");
                  setError("");
                }}
                className={`py-3.5 px-4 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                  role === "specialist"
                    ? "bg-[#0284C7] text-white shadow-sm"
                    : "bg-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                <span>🧑‍⚕️</span>
                <span>حساب مختص</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRole("beneficiary");
                  setError("");
                }}
                className={`py-3.5 px-4 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                  role === "beneficiary"
                    ? "bg-[#0284C7] text-white shadow-sm"
                    : "bg-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                <span>👤</span>
                <span>حساب مستفيد</span>
              </button>
            </div>

            {/* Error and Success states */}
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2.5 text-rose-800 text-xs md:text-sm font-bold animate-fade-in">
                <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {success && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-2.5 text-emerald-800 text-xs md:text-sm font-bold animate-fade-in">
                <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                <span className="leading-relaxed">تم إنشاء حسابك بنجاح! جاري تحويلك الآن...</span>
              </div>
            )}

            {/* 2. Registration Form based on active tab */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name fields: First Name and Last Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="firstName"
                    className="block text-xs font-black text-slate-600 text-right"
                  >
                    الاسم
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                      <User className="h-5 w-5" />
                    </div>
                    <input
                      id="firstName"
                      name="firstName"
                      required
                      type="text"
                      className="w-full pr-11 pl-4 py-3.5 bg-slate-50 border border-slate-150 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white text-sm font-bold text-slate-800 transition-all placeholder:text-slate-400 text-right"
                      placeholder="الاسم الأول"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="lastName"
                    className="block text-xs font-black text-slate-600 text-right"
                  >
                    اللقب
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                      <User className="h-5 w-5" />
                    </div>
                    <input
                      id="lastName"
                      name="lastName"
                      required
                      type="text"
                      className="w-full pr-11 pl-4 py-3.5 bg-slate-50 border border-slate-150 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white text-sm font-bold text-slate-800 transition-all placeholder:text-slate-400 text-right"
                      placeholder="اللقب"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Email field */}
              <div className="space-y-2">
                <label className="block text-xs font-black text-slate-600 text-right">
                  البريد الإلكتروني
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                    <Mail className="h-5 w-5" />
                  </div>
                  <input
                    required
                    type="email"
                    className="w-full pr-11 pl-4 py-3.5 bg-slate-50 border border-slate-150 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white text-sm font-bold text-slate-800 transition-all placeholder:text-slate-400 text-right"
                    placeholder="username@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Specialist Extra Field (التخصص) only for specialist tab */}
              {role === "specialist" && (
                <div className="space-y-2 animate-fade-in duration-300">
                  <label className="block text-xs font-black text-slate-600 text-right">
                    التخصص
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <select
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      className="w-full pr-11 pl-4 py-3.5 bg-slate-50 border border-slate-150 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white text-sm font-bold text-slate-800 transition-all cursor-pointer text-right appearance-none"
                    >
                      <option value="أرطوفونيا">أرطوفونيا</option>
                      <option value="دعم نفسي">دعم نفسي</option>
                      <option value="تمريض ومرافقة">تمريض ومرافقة</option>
                    </select>
                    {/* Select arrow decoration */}
                    <div className="absolute inset-y-0 left-0 pl-11 flex items-center pointer-events-none text-slate-400 font-bold">
                      ▾
                    </div>
                  </div>
                </div>
              )}

              {/* Password field */}
              <div className="space-y-2">
                <label className="block text-xs font-black text-slate-600 text-right font-sans">
                  كلمة المرور
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                    <Lock className="h-5 w-5" />
                  </div>
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    className="w-full pr-11 pl-12 py-3.5 bg-slate-50 border border-slate-150 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white text-sm font-bold text-slate-800 transition-all placeholder:text-slate-400 text-left font-sans"
                    dir="ltr"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password field */}
              <div className="space-y-2">
                <label className="block text-xs font-black text-slate-600 text-right font-sans">
                  تأكيد كلمة المرور
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-slate-400">
                    <LockKeyhole className="h-5 w-5" />
                  </div>
                  <input
                    required
                    type={showConfirmPassword ? "text" : "password"}
                    className="w-full pr-11 pl-12 py-3.5 bg-slate-50 border border-slate-150 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white text-sm font-bold text-slate-800 transition-all placeholder:text-slate-400 text-left font-sans"
                    dir="ltr"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 left-0 pl-4 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Create Account Button */}
              <button
                type="submit"
                disabled={success}
                className="w-full h-14 mt-4 bg-[#0284C7] hover:bg-[#0369a1] text-white rounded-2xl text-base font-black shadow-lg shadow-[#0284C7]/20 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] cursor-pointer flex items-center justify-center gap-2"
              >
                <span>إنشاء حساب</span>
              </button>
            </form>

            {/* Footer switcher to login */}
            <div className="pt-6 border-t border-slate-100 text-center text-sm">
              <span className="text-slate-400 font-bold">لديك حساب بالفعل؟ </span>
              <Link
                to="/login"
                className="text-[#0284C7] hover:text-[#0369a1] font-black transition-colors underline decoration-2 underline-offset-4"
              >
                تسجيل الدخول
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
