import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/layout/Navbar";
import { Heart, Stethoscope, AlertCircle, ArrowRight } from "lucide-react";
import { useState, useRef, memo, useCallback } from "react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "تسجيل الدخول — تكفل" }] }),
  component: LoginPage,
});

interface StoredUser {
  email: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  specialty?: string;
}

const LoginFooter = memo(function LoginFooter() {
  return (
    <div className="mt-8 text-center text-sm text-slate-500">
      <span>ليس لديك حساب؟ </span>
      <Link
        to="/register"
        className="text-[#0284C7] hover:text-[#0369a1] font-bold underline underline-offset-4"
      >
        إنشاء حساب جديد
      </Link>
    </div>
  );
});

const RoleSelectionGrid = memo(function RoleSelectionGrid({
  onSelectRole,
}: {
  onSelectRole: (role: "beneficiary" | "specialist") => void;
}) {
  return (
    <>
      {/* Header Section */}
      <div className="text-center animate-fade-in duration-500">
        <h1 className="text-3xl font-black md:text-5xl text-neutral-900 leading-tight">من أنت؟</h1>
        <p className="mt-4 text-lg text-neutral-500">اختر طريقة الدخول لبدء استخدام المنصة</p>
      </div>

      <div className="mt-12 grid w-full gap-8 sm:grid-cols-2">
        {/* Card: Beneficiary (طالب خدمة) */}
        <div className="group flex flex-col justify-between rounded-3xl border-2 border-slate-100 bg-white p-8 text-center transition-all duration-300 hover:border-[#0284C7] hover:shadow-xl hover:shadow-[#0284C7]/5">
          <div className="flex flex-col items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-sky-50 text-[#0284C7] transition-all duration-300 group-hover:scale-110">
              <Heart className="h-10 w-10" fill="currentColor" />
            </div>
            <h2 className="mt-6 text-2xl font-black text-neutral-900">أنا طالب خدمة</h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-500 max-w-xs">
              مريض، ولي أمر، أو شخص بحاجة للرعاية.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectRole("beneficiary")}
            className="mt-8 flex h-12 w-full items-center justify-center rounded-3xl text-base font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #0284C7 0%, #0369a1 100%)",
              boxShadow: "0 10px 15px -3px rgba(2, 132, 199, 0.3)",
            }}
          >
            دخول المستفيدين
          </button>
        </div>

        {/* Card: Specialist (مختص) */}
        <div className="group flex flex-col justify-between rounded-3xl border-2 border-slate-100 bg-white p-8 text-center transition-all duration-300 hover:border-[#0284C7] hover:shadow-xl hover:shadow-[#0284C7]/5">
          <div className="flex flex-col items-center w-full">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-sky-50 text-[#0284C7] transition-all duration-300 group-hover:scale-110">
              <Stethoscope className="h-10 w-10" />
            </div>
            <h2 className="mt-6 text-2xl font-black text-neutral-900">أنا مختص</h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-500 max-w-xs">
              أخصائي، ممرض، أو مرافق.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSelectRole("specialist")}
            className="mt-8 flex h-12 w-full items-center justify-center rounded-3xl text-base font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #0284C7 0%, #0369a1 100%)",
              boxShadow: "0 10px 15px -3px rgba(2, 132, 199, 0.3)",
            }}
          >
            دخول المختصين
          </button>
        </div>
      </div>
    </>
  );
});

const IsolatedLoginInput = memo(function IsolatedLoginInput({
  id,
  name,
  type,
  ariaLabel,
  placeholder,
  className,
  dir,
  valueRef,
}: {
  id: string;
  name: string;
  type: "email" | "password";
  ariaLabel: string;
  placeholder: string;
  className: string;
  dir?: "ltr" | "rtl";
  valueRef: React.MutableRefObject<string>;
}) {
  const [value, setValue] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    valueRef.current = next;
    setValue(next);
  };

  return (
    <input
      id={id}
      name={name}
      type={type}
      required
      aria-label={ariaLabel}
      placeholder={placeholder}
      value={value}
      onChange={handleChange}
      className={className}
      dir={dir}
    />
  );
});

const LoginFormCard = memo(function LoginFormCard({
  activeRole,
  onBack,
}: {
  activeRole: "beneficiary" | "specialist";
  onBack: () => void;
}) {
  const nav = useNavigate();
  const emailRef = useRef("");
  const passwordRef = useRef("");
  const [error, setError] = useState("");

  const handleLogin = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");

      const email = emailRef.current;
      const password = passwordRef.current;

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

      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPassword = password.trim();
      const matchedUser = users.find(
        (u) =>
          u &&
          typeof u.email === "string" &&
          u.email.trim().toLowerCase() === normalizedEmail &&
          (u.password === password ||
            (typeof u.password === "string" && u.password.trim() === normalizedPassword)),
      );

      if (!matchedUser) {
        setError("البريد أو كلمة المرور غير صحيحة");
        return;
      }

      // Role check: must match activeRole
      if (matchedUser.role !== activeRole) {
        setError("البريد أو كلمة المرور غير صحيحة");
        return;
      }

      // Save session to currentUser in localStorage
      try {
        localStorage.setItem("currentUser", JSON.stringify(matchedUser));

        if (activeRole === "specialist") {
          localStorage.setItem("specialistLoggedIn", "true");
          const specialistName =
            `${matchedUser.firstName || ""} ${matchedUser.lastName || ""}`.trim() ||
            matchedUser.email;
          localStorage.setItem("currentSpecialistName", specialistName);
          const specialistObj = {
            id: 1,
            name: specialistName,
            specialty: matchedUser.specialty || "أرطوفونيا",
            email: matchedUser.email,
            ...matchedUser,
          };
          localStorage.setItem("currentSpecialist", JSON.stringify(specialistObj));
          localStorage.setItem("currentSpecialistId", "1");

          // اقرأ تخصص المختص من localStorage (مفتاح currentUser، الحقل specialty)
          let specialistSpecialty = "";
          try {
            const storedUser = localStorage.getItem("currentUser");
            if (storedUser) {
              const parsed = JSON.parse(storedUser);
              specialistSpecialty = parsed?.specialty || "";
            }
          } catch {
            specialistSpecialty = matchedUser.specialty || "";
          }

          if (specialistSpecialty === "تمريض ومرافقة") {
            nav({ to: "/dashboard", search: { specialty: "nursing" } });
          } else {
            nav({ to: "/dashboard" });
          }
        } else {
          const patientName =
            `${matchedUser.firstName || ""} ${matchedUser.lastName || ""}`.trim() ||
            matchedUser.email;
          localStorage.setItem("patientName", patientName);
          nav({ to: "/services" });
        }
      } catch (err) {
        console.error("Failed to save session", err);
      }
    },
    [activeRole, nav],
  );

  return (
    <div className="w-full max-w-md animate-fade-in">
      <div className="rounded-3xl border-2 border-slate-100 bg-white p-8 shadow-xl">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-[#0284C7] transition-colors cursor-pointer"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة لاختيار نوع الحساب</span>
        </button>

        <div className="text-center mb-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-[#0284C7] mb-4">
            {activeRole === "beneficiary" ? (
              <Heart className="h-8 w-8" fill="currentColor" />
            ) : (
              <Stethoscope className="h-8 w-8" />
            )}
          </div>
          <h2 className="text-2xl font-black text-neutral-900">
            {activeRole === "beneficiary" ? "دخول المستفيدين" : "دخول المختصين"}
          </h2>
          <p className="mt-2 text-sm text-neutral-500">أدخل بيانات حسابك للمتابعة</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-right">
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs font-bold text-slate-600 text-right">
              البريد الإلكتروني
            </label>
            <IsolatedLoginInput
              key={`email-${activeRole}`}
              id="email"
              name="email"
              type="email"
              ariaLabel="البريد الإلكتروني"
              placeholder="البريد الإلكتروني"
              valueRef={emailRef}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-800 text-sm font-semibold focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20 transition-colors text-right"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-xs font-bold text-slate-600 text-right">
              كلمة المرور
            </label>
            <IsolatedLoginInput
              key={`password-${activeRole}`}
              id="password"
              name="password"
              type="password"
              ariaLabel="كلمة المرور"
              placeholder="كلمة المرور"
              valueRef={passwordRef}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50 text-slate-800 text-sm font-semibold focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20 transition-colors text-left font-sans"
              dir="ltr"
            />
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-center justify-center gap-2 text-rose-700 text-xs font-bold">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            aria-label="دخول"
            className="mt-2 flex h-12 w-full items-center justify-center rounded-3xl text-base font-bold text-white shadow-lg transition-all duration-300 hover:scale-[1.02] cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #0284C7 0%, #0369a1 100%)",
              boxShadow: "0 10px 15px -3px rgba(2, 132, 199, 0.3)",
            }}
          >
            دخول
          </button>
        </form>
      </div>
    </div>
  );
});

function LoginPage() {
  const [activeRole, setActiveRole] = useState<"beneficiary" | "specialist" | null>(null);

  const handleBack = useCallback(() => {
    setActiveRole(null);
  }, []);

  return (
    <PageShell>
      <div
        className="mx-auto flex min-h-[75vh] max-w-4xl flex-col items-center justify-center px-4 py-12"
        dir="rtl"
      >
        {activeRole ? (
          <LoginFormCard key={activeRole} activeRole={activeRole} onBack={handleBack} />
        ) : (
          <RoleSelectionGrid onSelectRole={setActiveRole} />
        )}

        {/* Switcher to register */}
        <LoginFooter />
      </div>
    </PageShell>
  );
}
