import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Mic, MicOff, Video, VideoOff, PhoneOff, MessageSquare } from "lucide-react";
import { useState } from "react";
import { LOCAL_SPECIALISTS } from "./search";
import { specialists } from "../data/mock";

export const Route = createFileRoute("/video-call")({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      specialist: (search.specialist as string) || undefined,
    };
  },
  head: () => ({ meta: [{ title: "مكالمة فيديو — تكفل" }] }),
  component: VideoCallPage,
});

function VideoCallPage() {
  const { specialist } = Route.useSearch();
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const nav = useNavigate();

  // فك ترميز اسم المختص
  const decodedSpecialist = specialist ? decodeURIComponent(specialist) : "";

  // دالة لتنظيف الأسماء من الألقاب للمطابقة المرنة
  const cleanName = (name: string) => {
    return name.replace(/^(أ\.|د\.)\s*/, "").trim();
  };

  const localSpec = LOCAL_SPECIALISTS.find(
    (s) => cleanName(s.name) === cleanName(decodedSpecialist),
  );

  const mockSpec = specialists.find((s) => cleanName(s.name) === cleanName(decodedSpecialist));

  // تحديد اسم العرض والتخصص والصورة ديناميكياً
  const displayName = decodedSpecialist || localSpec?.name || mockSpec?.name || "د. سارة بن عيسى";
  const specialtyText = localSpec?.specialty || mockSpec?.title || "";

  const defaultAvatar = "https://i.pravatar.cc/300?img=47";
  let avatarImg = defaultAvatar;
  if (mockSpec?.img) {
    avatarImg = mockSpec.img;
  } else if (localSpec?.id) {
    avatarImg = `https://i.pravatar.cc/300?img=${localSpec.id % 70 || 1}`;
  }

  // استخدام نسخة عالية الدقة من الصورة الشخصية للخلفية
  const bgImg = avatarImg.replace("200?", "800?").replace("300?", "800?");

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-black">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-black">
        <img src={bgImg} alt="" className="h-full w-full object-cover opacity-40" />
      </div>

      <div className="absolute right-4 top-4 z-10 rounded-2xl bg-black/40 px-4 py-2 text-sm font-bold text-white backdrop-blur">
        {displayName} {specialtyText ? `(${specialtyText})` : ""} · 04:23
      </div>

      <div className="absolute left-4 top-4 z-10 h-32 w-44 overflow-hidden rounded-2xl border-2 border-white/30 bg-slate-700 shadow-2xl sm:h-40 sm:w-56">
        {camOff ? (
          <div className="flex h-full w-full items-center justify-center text-xs font-bold text-white/60">
            الكاميرا مغلقة
          </div>
        ) : (
          <img
            src="https://i.pravatar.cc/300?img=12"
            alt=""
            className="h-full w-full object-cover"
          />
        )}
      </div>

      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2">
        <div className="flex items-center gap-3 rounded-full bg-black/60 p-3 backdrop-blur-xl">
          <CtrlBtn active={!muted} onClick={() => setMuted(!muted)}>
            {muted ? <MicOff /> : <Mic />}
          </CtrlBtn>
          <CtrlBtn active={!camOff} onClick={() => setCamOff(!camOff)}>
            {camOff ? <VideoOff /> : <Video />}
          </CtrlBtn>
          <CtrlBtn active>
            <MessageSquare />
          </CtrlBtn>
          <button
            onClick={() => {
              if (specialist) {
                nav({ to: "/dashboard", search: { specialist } });
              } else {
                nav({ to: "/dashboard" });
              }
            }}
            className="flex h-14 w-14 items-center justify-center rounded-full bg-destructive text-white shadow-xl transition hover:scale-105"
          >
            <PhoneOff />
          </button>
        </div>
      </div>
    </div>
  );
}

function CtrlBtn({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex h-14 w-14 items-center justify-center rounded-full transition ${active ? "bg-white/20 text-white hover:bg-white/30" : "bg-white text-slate-900"}`}
    >
      {children}
    </button>
  );
}
