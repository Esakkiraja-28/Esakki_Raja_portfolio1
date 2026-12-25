import { useState, useRef, useCallback, useEffect } from "react";

const techStack = [
  { name: "Java", icon: "https://cdn.simpleicons.org/openjdk/E76F00", color: "#E76F00" },
  { name: "HTML5", icon: "https://cdn.simpleicons.org/html5/E34F26", color: "#E34F26" },
  { name: "CSS3", icon: "https://cdn.simpleicons.org/css/1572B6", color: "#1572B6" },
  { name: "JavaScript", icon: "https://cdn.simpleicons.org/javascript/F7DF1E", color: "#F7DF1E" },
  { name: "React", icon: "https://cdn.simpleicons.org/react/61DAFB", color: "#61DAFB" },
  { name: "Node.js", icon: "https://cdn.simpleicons.org/nodedotjs/339933", color: "#339933" },
  { name: "MySQL", icon: "https://cdn.simpleicons.org/mysql/4479A1", color: "#4479A1" },
  { name: "Bootstrap", icon: "https://cdn.simpleicons.org/bootstrap/7952B3", color: "#7952B3" },
  { name: "Tailwind", icon: "https://cdn.simpleicons.org/tailwindcss/06B6D4", color: "#06B6D4" },
  { name: "Three.js", icon: "https://cdn.simpleicons.org/threedotjs/FFFFFF", color: "#FFFFFF" },
  { name: "Figma", icon: "https://cdn.simpleicons.org/figma/F24E1E", color: "#F24E1E" },
  { name: "Git", icon: "https://cdn.simpleicons.org/git/F05032", color: "#F05032" },
  { name: "GitHub", icon: "https://cdn.simpleicons.org/github/FFFFFF", color: "#FFFFFF" },
  { name: "Vercel", icon: "https://cdn.simpleicons.org/vercel/FFFFFF", color: "#FFFFFF" },
  { name: "Netlify", icon: "https://cdn.simpleicons.org/netlify/00C7B7", color: "#00C7B7" },
];

const projects = [
  {
    tech: "Java + Spring/Servlet + MySQL",
    thumbnail: "/assets/project-event.png",
    github: "https://eventregistrationsystem-h7sl.onrender.com/",
  },
  {
    tech: "React + Three.js + Tailwind",
    thumbnail: "/assets/project-portfolio.png",
    github: "https://rajaportfolio1.vercel.app/",
  },
  {
    title: "Smart Lab Attendance System",
    tech: "Python + OpenCV + YuNet + SFace",
    thumbnail: "/assets/project-slas.svg",
    demo: "https://smart-lab-attendance-system.vercel.app/",
  },
];

type CertificateCategory = "internships" | "training" | "awards" | "industrial-visits";
type CertificateFilter = "all" | CertificateCategory;
type Certificate = {
  title: string;
  tech: string;
  thumbnail: string;
  category: CertificateCategory;
};

const certificates: Certificate[] = [
  { title: "Advanced Diploma in Python Programming — CSC Computer Education", tech: "Jan – May 2024", thumbnail: "/assets/certificates/ADPP.jpeg", category: "training" },
  { title: "Full Stack Web Development (React) — Online Course, Novitech R&D", tech: "Jul – Aug 2025", thumbnail: "/assets/certificates/FSD_2.jpeg", category: "training" },
  { title: "Machine Learning — One Day Masterclass, Pantech E-Learning", tech: "Sep 2025", thumbnail: "/assets/certificates/ML_3.jpeg", category: "training" },
  { title: "Full Stack Development — 30 Days Masterclass, Novitech R&D", tech: "Feb – Mar 2026", thumbnail: "/assets/certificates/MC_4.jpg", category: "training" },
  { title: "Full Stack Development (React) — Internship, Novitech R&D", tech: "Feb – Mar 2026", thumbnail: "/assets/certificates/IN_5.jpg", category: "internships" },
  { title: "UI/UX Design — Internship, Novitech R&D", tech: "Feb – Mar 2026", thumbnail: "/assets/certificates/UI_6.jpg", category: "internships" },
  { title: "MERN Stack Development — 3 Month Internship, Novitech R&D", tech: "Feb – May 2026", thumbnail: "/assets/certificates/MS_7.jpg", category: "internships" },
  { title: "Full Stack Development — One-Month Internship, TechVolt Software", tech: "1–30 Jun 2026", thumbnail: "/assets/certificates/IN_8.jpeg", category: "internships" },
  { title: "Full Stack Development — One-Month Training, TechVolt Software", tech: "1–30 Jun 2026", thumbnail: "/assets/certificates/TR_9.jpeg", category: "training" },
  { title: "First Prize — Digital Portfolio Development Competition, Pope’s College", tech: "15 Jul 2026", thumbnail: "/assets/certificates/pope-college-portfolio-first-prize-2026.jpg", category: "awards" },
  { title: "Industrial Visit — Azentra Global (AK Info Park, Nagercoil)", tech: "10 Sep 2026 · One Day", thumbnail: "/assets/certificates/azentra-global-industrial-visit-2026.jpg", category: "industrial-visits" },
  { title: "Industrial Visit — Digisailor, Thoothukudi", tech: "13 Oct 2026 · One Day", thumbnail: "/assets/certificates/digisailor-industrial-visit-2026.jpg", category: "industrial-visits" },
];

const certificateFilters: { id: CertificateFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "internships", label: "Internships" },
  { id: "training", label: "Training & Courses" },
  { id: "awards", label: "Awards" },
  { id: "industrial-visits", label: "Industrial Visits" },
];

const GithubIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const DownloadIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 16l4-5h-3V4h-2v7H8l4 5zm-8 4h16v-2H4v2z" />
  </svg>
);

const Spinner = () => (
  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
    <path
      d="M12 2v4m0 12v4m10-10h-4M6 12H2"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

function ProjectCard({ item }: { item: typeof projects[0] }) {
  return (
    <div
      className="group relative rounded-2xl border border-white/15 overflow-hidden bg-white/[0.06] 
      hover:border-white/25 transition-all duration-500 
      hover:-translate-y-2 hover:shadow-2xl hover:shadow-white/10 backdrop-blur-md"
      style={{ backdropFilter: "blur(20px)" }}
    >
      <div className="relative h-48 overflow-hidden bg-white/5">
        <img
          src={item.thumbnail}
          alt={item.title ?? item.tech}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute inset-0 bg-white/0 group-hover:bg-white/5 transition-colors duration-300" />
      </div>
      <div className="p-5 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.25em] text-white/40 font-mono">
          {item.tech}
        </span>
        <a
          href={item.demo ?? item.github}
          aria-label={item.title ? `Open ${item.title} live demo` : undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center w-8 h-8 rounded-full 
          bg-white/5 border border-white/15 text-white/60 
          hover:bg-white/10 hover:text-white hover:border-white/30 
          transition-all duration-200 active:scale-95"
        >
          <GithubIcon />
        </a>
      </div>
    </div>
  );
}

function CertCard({ item, onPreview }: { item: Certificate; onPreview: (button: HTMLButtonElement) => void }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setDownloading(true);
    try {
      const response = await fetch(item.thumbnail, { mode: "cors" });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${item.title}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed:", err);
    }
    setTimeout(() => setDownloading(false), 500);
  };

  return (
    <div
      className="group relative rounded-2xl border border-white/15 overflow-hidden bg-white/[0.06]
      hover:border-white/25 transition-all duration-500 cursor-pointer
      hover:-translate-y-2 hover:shadow-2xl hover:shadow-white/10 backdrop-blur-md"
      style={{ backdropFilter: "blur(20px)" }}
    >
      <button
        type="button"
        aria-label={"Preview " + item.title}
        aria-haspopup="dialog"
        onClick={(event) => onPreview(event.currentTarget)}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
      />
      <div className="relative h-48 overflow-hidden bg-white/5">
        <img
          src={item.thumbnail}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 bg-black/30">
          <span className="flex items-center gap-2 text-white text-xs font-semibold tracking-wide border border-white/40 rounded-full px-4 py-2 bg-black/40">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
            </svg>
            Preview
          </span>
        </div>
        <div className="absolute bottom-4 left-4 right-4">
          <p className="text-white font-semibold text-sm leading-snug line-clamp-2">{item.title}</p>
        </div>
      </div>
      <div className="px-5 py-4 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.25em] text-white/40 font-mono">
          {item.tech}
        </span>
        <button
          type="button"
          aria-label={"Download " + item.title}
          onClick={handleDownload}
          disabled={downloading}
          className="relative z-20 flex items-center justify-center w-8 h-8 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-50
          bg-white/5 border border-white/15 text-white/60 
          hover:bg-white/10 hover:text-white hover:border-white/30 
          transition-all duration-200 active:scale-95"
        >
          {downloading ? <Spinner /> : <DownloadIcon />}
        </button>
      </div>
    </div>
  );
}

// ─── Certificate Lightbox ──────────────────────────────────────────────────
function CertLightbox({
  item,
  items,
  opener,
  onNavigate,
  onClose,
}: {
  item: Certificate;
  items: Certificate[];
  opener: HTMLButtonElement | null;
  onNavigate: (item: Certificate) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const index = items.findIndex((entry) => entry.thumbnail === item.thumbnail);
  const hasMultiple = items.length > 1 && index >= 0;

  // Native modal stays open across image changes, makes the page inert,
  // and contains sequential keyboard focus.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [opener]);

  const navigate = (direction: -1 | 1) => {
    if (hasMultiple) {
      onNavigate(items[(index + direction + items.length) % items.length]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="certificate-preview-title"
      aria-describedby="certificate-preview-status"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          navigate(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 m-0 h-full w-full max-h-none max-w-none border-0 bg-black/85 p-4 pt-16 text-white backdrop:bg-black/70 sm:p-8 sm:pt-16 open:flex open:items-center open:justify-center"
      style={{ backdropFilter: "blur(8px)", animation: "fadeSlideUp 0.25s ease forwards" }}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="absolute top-3 right-3 sm:top-5 sm:right-5 flex items-center justify-center w-11 h-11 rounded-full
        bg-white/10 border border-white/20 text-white hover:bg-white/20 hover:border-white/40
        transition-all duration-200 active:scale-95 z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
          <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
        </svg>
      </button>

      <div className="relative max-w-4xl w-full max-h-full overflow-y-auto flex flex-col items-center gap-3 pb-2">
        <img
          src={item.thumbnail}
          alt={item.title}
          className="max-w-full max-h-[62vh] object-contain rounded-xl border border-white/15 shadow-2xl shadow-black/60 bg-white/5"
        />
        <div className="text-center px-4" aria-live="polite" aria-atomic="true">
          <p id="certificate-preview-title" className="text-white font-semibold text-sm sm:text-base">{item.title}</p>
          <p className="text-white/60 text-[10px] sm:text-xs uppercase tracking-[0.25em] font-mono mt-1">
            {item.tech}
          </p>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            aria-label="Previous certificate"
            onClick={() => navigate(-1)}
            disabled={!hasMultiple}
            className="w-11 h-11 rounded-full border border-white/20 bg-white/10 flex items-center justify-center hover:bg-white/20 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <p id="certificate-preview-status" role="status" className="text-xs sm:text-sm text-white/70">
            Certificate {index + 1} of {items.length}
          </p>
          <button
            type="button"
            aria-label="Next certificate"
            onClick={() => navigate(1)}
            disabled={!hasMultiple}
            className="w-11 h-11 rounded-full border border-white/20 bg-white/10 flex items-center justify-center hover:bg-white/20 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
        {hasMultiple && <p className="hidden sm:block text-[11px] text-white/60">Use Left and Right arrow keys to browse, Escape to close.</p>}
      </div>
    </dialog>
  );
}

// ─── 3D Dome Sphere Tech Stack ────────────────────────────────────────────────
const ORBIT_TRACKS = [
  { rx: 222, ry: 96, tilt: -28, phase: 0.24, speed: 0.85 },
  { rx: 222, ry: 96, tilt: 28, phase: 0.40, speed: -0.65 },
  { rx: 244, ry: 157, tilt: 0, phase: 0.32, speed: 0.50 },
];

function orbitPosition(index: number, rotation: number) {
  const track = ORBIT_TRACKS[Math.floor(index / 5)];
  const tilt = track.tilt * Math.PI / 180;
  const angle = track.phase + (index % 5) * 2 * Math.PI / 5 + rotation * track.speed;
  const x = track.rx * Math.cos(angle);
  const y = track.ry * Math.sin(angle);
  const depth = (Math.sin(angle) + 1) / 2;
  return {
    left: (320 + x * Math.cos(tilt) - y * Math.sin(tilt)) / 640 * 100 + "%",
    top: (214 + x * Math.sin(tilt) + y * Math.cos(tilt)) / 440 * 100 + "%",
    opacity: 0.72 + depth * 0.28,
    transform: "translate(-50%, -50%) scale(" + (0.83 + depth * 0.17) + ")",
    zIndex: Math.round(depth * 10) + 2,
  };
}

function TechGrid() {
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const rotation = useRef(0);
  const pointer = useRef<{ id: number; x: number } | null>(null);
  const [playing, setPlaying] = useState(() =>
    typeof window !== "undefined" && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );

  const paint = useCallback(() => {
    nodes.current.forEach((node, index) => {
      if (!node) return;
      const position = orbitPosition(index, rotation.current);
      Object.assign(node.style, position, { zIndex: String(position.zIndex) });
    });
  }, []);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!media) return;
    const motionChanged = () => { if (media.matches) setPlaying(false); };
    media.addEventListener("change", motionChanged);
    return () => media.removeEventListener("change", motionChanged);
  }, []);

  useEffect(() => {
    paint();
    if (!playing) return;
    let frame = 0;
    let lastTime: number | undefined;
    const animate = (time: number) => {
      if (lastTime !== undefined && !pointer.current) {
        rotation.current += Math.min(time - lastTime, 50) * 0.00017;
        paint();
      }
      lastTime = time;
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [playing, paint]);

  const rotate = (direction: number) => {
    rotation.current += direction * 0.35;
    paint();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-center gap-3 text-white/50">
        <div className="h-px w-10 bg-gradient-to-r from-transparent to-white/30" />
        <span className="text-[10px] uppercase tracking-[0.35em] font-mono">
          {techStack.length} technologies | Orbital skill globe
        </span>
        <div className="h-px w-10 bg-gradient-to-l from-transparent to-white/30" />
      </div>

      <div className="relative mx-auto w-full max-w-[720px]">
        <div
          aria-hidden="true"
          className="relative w-full aspect-[640/440] select-none cursor-grab active:cursor-grabbing"
          style={{ touchAction: "pan-y", containerType: "inline-size" }}
          onPointerDown={(event) => {
            if (event.button !== 0 || !event.isPrimary) return;
            pointer.current = { id: event.pointerId, x: event.clientX };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (pointer.current?.id !== event.pointerId) return;
            rotation.current += (event.clientX - pointer.current.x) * 0.012;
            pointer.current.x = event.clientX;
            paint();
          }}
          onPointerUp={() => { pointer.current = null; }}
          onPointerCancel={() => { pointer.current = null; }}
          onLostPointerCapture={() => { pointer.current = null; }}
          onTouchStart={(event) => event.stopPropagation()}
          onTouchEnd={(event) => event.stopPropagation()}
        >
          <svg viewBox="0 0 640 440" className="absolute inset-0 h-full w-full pointer-events-none" fill="none">
            <defs>
              <radialGradient id="skillGlobeFill" cx="0.35" cy="0.27" r="0.78">
                <stop offset="0" stopColor="#293347" stopOpacity="0.88" />
                <stop offset="0.58" stopColor="#10151f" />
                <stop offset="1" stopColor="#05070c" />
              </radialGradient>
              <radialGradient id="skillGlobeHalo">
                <stop offset="0" stopColor="#8daac8" stopOpacity="0.19" />
                <stop offset="0.6" stopColor="#8daac8" stopOpacity="0.06" />
                <stop offset="1" stopColor="#8daac8" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="skillOrbitLine" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="#6694b8" stopOpacity="0.22" />
                <stop offset="0.48" stopColor="#e2e8f0" stopOpacity="0.73" />
                <stop offset="1" stopColor="#7ea6c8" stopOpacity="0.22" />
              </linearGradient>
              <clipPath id="skillSphereClip"><circle cx="320" cy="214" r="118" /></clipPath>
            </defs>
            <circle cx="320" cy="214" r="208" fill="url(#skillGlobeHalo)" />
            {ORBIT_TRACKS.map((ring) => (
              <g key={ring.tilt} transform={"rotate(" + ring.tilt + " 320 214)"}>
                <ellipse cx="320" cy="214" rx={ring.rx} ry={ring.ry} stroke="#99c3e5" strokeOpacity="0.08" strokeWidth="5" />
                <ellipse cx="320" cy="214" rx={ring.rx} ry={ring.ry} stroke="url(#skillOrbitLine)" strokeWidth="1.25" />
              </g>
            ))}
            <circle cx="320" cy="214" r="126" stroke="#a7c5df" strokeOpacity="0.08" strokeWidth="5" />
            <circle cx="320" cy="214" r="118" fill="url(#skillGlobeFill)" stroke="#b8d0e7" strokeOpacity="0.48" strokeWidth="1.3" />
            <g clipPath="url(#skillSphereClip)" stroke="#a8c6df" strokeOpacity="0.19" strokeWidth="1">
              <ellipse cx="320" cy="214" rx="94" ry="118" />
              <ellipse cx="320" cy="214" rx="51" ry="118" />
              <path d="M320 96V332M202 214H438" />
              <ellipse cx="320" cy="170" rx="118" ry="28" />
              <ellipse cx="320" cy="258" rx="118" ry="28" />
              <ellipse cx="320" cy="128" rx="92" ry="15" />
              <ellipse cx="320" cy="300" rx="92" ry="15" />
            </g>
            {ORBIT_TRACKS.map((ring) => (
              <path
                key={ring.tilt}
                transform={"rotate(" + ring.tilt + " 320 214)"}
                d={"M " + (320 - ring.rx) + " 214 A " + ring.rx + " " + ring.ry + " 0 0 0 " + (320 + ring.rx) + " 214"}
                stroke="url(#skillOrbitLine)"
                strokeWidth="1.5"
              />
            ))}
            <text x="320" y="210" textAnchor="middle" fill="#dfe8f4" fontFamily="monospace" fontSize="15" fontWeight="600" letterSpacing="4">TECH STACK</text>
            <text x="320" y="231" textAnchor="middle" fill="#a8bad1" fontFamily="monospace" fontSize="9" letterSpacing="3">15 TECHNOLOGIES</text>
          </svg>

          {techStack.map((tech, i) => (
            <div
              key={tech.name}
              data-orbit-node={tech.name}
              ref={(el) => { nodes.current[i] = el; }}
              className="absolute flex flex-col items-center justify-center gap-1 rounded-xl border bg-black/90 px-1 py-1.5 pointer-events-none"
              style={{
                ...orbitPosition(i, 0),
                width: "clamp(43px, 10cqw, 68px)",
                minHeight: "clamp(41px, 9cqw, 62px)",
                borderColor: tech.color + "80",
                boxShadow: "0 0 14px -5px " + tech.color + "75, inset 0 0 10px -8px " + tech.color,
              }}
            >
              <img src={tech.icon} alt="" draggable={false} loading="lazy" className="h-[clamp(17px,4.5cqw,30px)] w-[clamp(17px,4.5cqw,30px)] object-contain" />
              <span className="font-mono leading-tight text-white/90 text-center text-[clamp(7px,1.45cqw,10px)]">{tech.name}</span>
            </div>
          ))}
        </div>

        <div role="group" aria-label="Skill globe controls" className="flex flex-wrap items-center justify-center gap-2">
          <button type="button" aria-label="Rotate skill globe left" onClick={() => rotate(-1)} className="w-11 h-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            <span aria-hidden="true" className="text-lg">&#8592;</span>
          </button>
          <button type="button" onClick={() => setPlaying((value) => !value)} className="min-h-11 rounded-full border border-white/20 bg-white/5 px-4 text-xs hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            {playing ? "Pause rotation" : "Play rotation"}
          </button>
          <button type="button" aria-label="Rotate skill globe right" onClick={() => rotate(1)} className="w-11 h-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
            <span aria-hidden="true" className="text-lg">&#8594;</span>
          </button>
        </div>
        <p className="text-center font-mono text-[10px] text-white/60 mt-3">Drag the globe or use the controls to rotate.</p>
      </div>

      <ul aria-label="Technologies" className="flex flex-wrap items-center justify-center gap-2 max-w-[720px] mx-auto">
        {techStack.map((tech) => (
          <li key={tech.name} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/80">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tech.color }} />
            {tech.name}
          </li>
        ))}
      </ul>
    </div>
  );
}

type TabId = "projects" | "certificates" | "tech";

const tabs: { id: TabId; label: string }[] = [
  { id: "projects", label: "Projects" },
  { id: "certificates", label: "Certificates" },
  { id: "tech", label: "Tech Stack" },
];

export default function ShowcaseSection() {
  const [active, setActive] = useState<TabId>("projects");
  const [animKey, setAnimKey] = useState(0);
  const [certificateFilter, setCertificateFilter] = useState<CertificateFilter>("all");
  const visibleCertificates = certificates.filter(
    (item) => certificateFilter === "all" || item.category === certificateFilter
  );
  const [lightboxItem, setLightboxItem] = useState<Certificate | null>(null);
  const lightboxOpener = useRef<HTMLButtonElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const switchTab = useCallback(
    (id: TabId) => {
      if (id === active) return;
      setActive(id);
      setAnimKey((k) => k + 1);
    },
    [active]
  );

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) < 50) return;
    const order = tabs.map((t) => t.id);
    const idx = order.indexOf(active);
    if (dx < 0 && idx < order.length - 1) switchTab(order[idx + 1]);
    if (dx > 0 && idx > 0) switchTab(order[idx - 1]);
    touchStartX.current = null;
  };

  const activePillLeft =
    active === "projects"
      ? "8px"
      : active === "certificates"
      ? "calc(33.333% + 4px)"
      : "calc(66.666% + 0px)";

  return (
    <section className="relative w-full min-h-[85vh] md:min-h-screen bg-black overflow-hidden text-white px-4 sm:px-8 md:px-16 lg:px-24 py-0 md:py-12 -mt-16 sm:mt-0 md:mt-12">
      <div className="relative z-10 flex flex-col items-center max-w-6xl mx-auto">
        {/* Label */}
        <div className="relative flex items-center justify-center gap-4 mb-5 opacity-0 animate-[fadeSlideDown_0.8s_ease_forwards]">
          <div className="relative overflow-hidden">
            <div className="w-10 h-px bg-white/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[lineMove_2s_linear_infinite]" />
          </div>
          <span className="text-[10px] uppercase tracking-[0.45em] text-white/35 font-mono">
            Showcase
          </span>
          <div className="relative overflow-hidden">
            <div className="w-10 h-px bg-white/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[lineMove_2s_linear_infinite]" />
          </div>
        </div>

        {/* Heading */}
        <div className="relative overflow-hidden mb-12">
          <h1
            className="text-center font-black tracking-tight leading-none drop-shadow-[0_0_25px_rgba(255,255,255,0.15)] text-white opacity-0 whitespace-nowrap animate-[headingReveal_1s_cubic-bezier(0.22,1,0.36,1)_0.15s_forwards]"
            style={{ fontSize: "clamp(32px,6vw,80px)" }}
          >
            <span className="inline-block bg-gradient-to-b from-white via-white to-white/45 bg-clip-text text-transparent">
              Portfolio Showcase
            </span>
          </h1>
        </div>

        {/* Tab Switcher */}
        <div
          className="relative flex items-center p-1.5 rounded-full border border-white/20 bg-white/[0.08] mb-14 w-full max-w-md opacity-0 animate-[fadeSlideUp_0.6s_ease_0.3s_forwards] shadow-2xl shadow-black/40"
          style={{ backdropFilter: "blur(30px)" }}
        >
          <div
            className="absolute top-1.5 bottom-1.5 rounded-full bg-white/20 border border-white/40 transition-[left] duration-300 ease-out shadow-xl shadow-white/10"
            style={{
              width: "calc(33.333% - 4px)",
              left: activePillLeft,
              backdropFilter: "blur(15px)",
            }}
          />
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => switchTab(tab.id)}
              className="relative z-10 flex-1 h-12 rounded-full text-xs font-medium tracking-wide transition-colors duration-200"
            >
              <span
                className={
                  active === tab.id
                    ? "text-white font-semibold"
                    : "text-white/35 hover:text-white/60"
                }
              >
                {tab.label}
              </span>
            </button>
          ))}
        </div>

        {/* Content area with swipe */}
        <div
          key={animKey}
          className="w-full opacity-0 animate-[contentIn_0.5s_cubic-bezier(0.22,1,0.36,1)_forwards]"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {active === "projects" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {projects.map((item, i) => (
                <div
                  key={i}
                  className="opacity-0"
                  style={{ animation: `fadeSlideUp 0.5s ease ${i * 0.08}s forwards` }}
                >
                  <ProjectCard item={item} />
                </div>
              ))}
            </div>
          )}

          {active === "certificates" && (
            <div>
              <div role="group" aria-label="Filter certificates" className="flex flex-wrap items-center justify-center gap-2 mb-4">
                {certificateFilters.map(({ id, label }) => {
                  const selected = certificateFilter === id;
                  const count = certificates.filter((item) => id === "all" || item.category === id).length;
                  return (
                    <button
                      type="button"
                      key={id}
                      aria-pressed={selected}
                      aria-controls="certificate-grid"
                      onClick={() => setCertificateFilter(id)}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                        selected
                          ? "bg-white/20 border-white/50 text-white"
                          : "bg-white/5 border-white/15 text-white/70 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {label}
                      <span aria-hidden="true" className="text-[10px] font-mono text-white/60">{count}</span>
                    </button>
                  );
                })}
              </div>
              <p role="status" className="text-center mb-6 text-xs text-white/60">
                Showing {visibleCertificates.length} of {certificates.length} certificates
              </p>
              <div id="certificate-grid" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {visibleCertificates.map((item, i) => (
                  <div
                    key={item.thumbnail}
                    className="opacity-0"
                    style={{ animation: `fadeSlideUp 0.5s ease ${i * 0.08}s forwards` }}
                  >
                    <CertCard
                      item={item}
                      onPreview={(button) => {
                        lightboxOpener.current = button;
                        setLightboxItem(item);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {active === "tech" && (
            <div
              className="opacity-0"
              style={{ animation: "fadeSlideUp 0.5s ease forwards" }}
            >
              <TechGrid />
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes contentIn {
          from { opacity: 0; transform: translateY(32px) scale(0.98); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes headingReveal {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes lineMove {
          from { transform: translateX(-100%); }
          to   { transform: translateX(100%); }
        }
      `}</style>

      {lightboxItem && (
        <CertLightbox
          item={lightboxItem}
          items={visibleCertificates}
          opener={lightboxOpener.current}
          onNavigate={setLightboxItem}
          onClose={() => setLightboxItem(null)}
        />
      )}
    </section>
  );
}
