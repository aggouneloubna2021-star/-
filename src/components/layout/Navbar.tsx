import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import React, { useState } from "react";

const links = [
  { to: "/", text: "الرئيسية" },
  { to: "/services", text: "الخدمات" },
  { to: "/dashboard", text: "لوحة المختص" },
  { to: "/patient", text: "مساحة المريض" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav
      className="sticky top-0 z-50 bg-white shadow-md border-b border-gray-100 h-16 px-4 md:px-6 flex items-center justify-between"
      dir="rtl"
    >
      {/* الجانب الأيمن: الشعار والروابط المباشرة */}
      <div className="flex items-center">
        <div className="flex-shrink-0 flex items-center gap-2 mr-2">
          <img src="/logo.png" alt="شعار تكفل" className="h-10 w-auto" />
        </div>
        <div className="hidden md:flex flex-row items-center gap-4 mr-10">
          {links.map((link) => (
            <Link
              key={link.to + "-" + link.text}
              to={link.to}
              activeProps={{
                className:
                  "text-[#0D9488] inline-flex items-center gap-1.5 px-1 h-16 border-b-2 border-teal-500 text-sm font-semibold transition",
              }}
              inactiveProps={{
                className:
                  "text-[#1E3A5F] hover:text-[#0284C7] inline-flex items-center gap-1.5 px-1 h-16 border-b-2 border-transparent text-sm font-medium transition",
              }}
            >
              {link.icon && <link.icon className="w-4 h-4" />}
              <span>{link.text}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* الجانب الأيسر: زر الجوال */}
      <div className="flex items-center gap-4">
        <button
          className="md:hidden p-2 text-gray-600 hover:text-teal-600 cursor-pointer transition"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* القائمة المنسدلة للجوال */}
      {isOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white shadow-xl rounded-b-3xl p-4 flex flex-col gap-2 md:hidden z-50 border-t border-gray-50 animate-in slide-in-from-top duration-200">
          {links.map((link) => (
            <Link
              key={link.to + "-" + link.text}
              to={link.to}
              activeProps={{
                className:
                  "flex items-center gap-2 text-[#0D9488] bg-teal-50 px-4 py-3 rounded-2xl text-sm font-bold transition",
              }}
              inactiveProps={{
                className:
                  "flex items-center gap-2 text-[#1E3A5F] hover:text-[#0284C7] hover:bg-gray-50 px-4 py-3 rounded-2xl text-sm font-medium transition",
              }}
              onClick={() => setIsOpen(false)}
            >
              {link.icon && <link.icon className="w-4 h-4" />}
              <span>{link.text}</span>
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}

export function Footer() {
  return (
    <footer
      className="mt-24 border-t border-slate-100 bg-slate-50 py-10 text-center text-sm text-slate-500 font-sans hidden"
      dir="rtl"
    >
      <div className="mb-2 text-slate-400 hidden">
        <span className="font-bold text-[#0284C7]">العربية</span> | Français | English
      </div>
      <div>© {new Date().getFullYear()} تكفل — جميع الحقوق محفوظة. نموذج أولي للعرض.</div>
    </footer>
  );
}

export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  );
}
