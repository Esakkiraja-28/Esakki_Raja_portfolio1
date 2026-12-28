import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, BookOpen, BriefcaseBusiness, Code2, Download, GraduationCap, MapPin, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

const strengths = [
  { label: "Frontend", technologies: ["React", "JavaScript", "HTML", "CSS", "Tailwind", "Three.js"] },
  { label: "Backend & DB", technologies: ["Java", "Spring Boot", "JDBC", "Servlets", "MySQL"] },
  { label: "Applied AI", technologies: ["Python", "OpenCV", "Machine Learning"] },
];

const panelClass = "min-w-0 rounded-2xl border border-white/10 bg-[#111216]/90 shadow-[0_14px_45px_rgba(0,0,0,0.3)]";
const labelClass = "text-[11px] font-mono uppercase tracking-[0.18em] text-[#e4a283]";
const focusClass = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

export default function About() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const initial = reduceMotion ? false : { opacity: 0, y: 14 };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#08090b] text-white">
      {/* Subtle ambient depth, matching the portfolio's dark glass aesthetic. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-white/[0.045] blur-[132px]" />
        <div className="absolute top-1/3 right-0 h-80 w-80 rounded-full bg-[#a5634422] blur-[145px]" />
        <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      </div>

      <div className="relative z-10 mx-auto max-w-[1180px] px-4 pt-5 pb-12 sm:px-8 sm:pt-8 lg:px-12">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-5">
          <button
            type="button"
            onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate("/")}
            className={`inline-flex min-h-10 items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 ${focusClass}`}
          >
            <ArrowLeft size={17} aria-hidden="true" /> Back
          </button>
          <span className="whitespace-nowrap text-[10px] font-mono tracking-[0.18em] text-white/45 sm:text-xs">ESAKKI RAJA / PORTFOLIO</span>
        </div>

        <motion.header initial={initial} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.45 }}
          className="mb-6 mt-7 flex flex-col gap-2 sm:mb-8 sm:mt-9 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className={labelClass}>Personal profile</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl lg:text-[58px] leading-[1.06]">About Myself<span className="text-[#e4a283]">.</span></h1>
          </div>
          <p className="text-xs text-white/50 sm:mb-1 sm:text-right">Software development · Creative design</p>
        </motion.header>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,290px)_minmax(0,1fr)] lg:gap-6">
          {/* Profile and primary recruiter action */}
          <motion.aside initial={initial} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.5 }}
            className={`${panelClass} overflow-hidden`} aria-label="Profile">
            <div className="relative overflow-hidden bg-black/65">
              <img
                src="/assets/esakki-photo.png"
                alt="Esakki Raja"
                width={1028}
                height={1506}
                className="mx-auto block h-auto w-full max-w-[250px] object-contain sm:max-w-[270px] lg:max-w-none"
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_-32px_38px_-30px_rgba(0,0,0,0.8)]" />
            </div>
            <div className="border-t border-white/10 p-5">
              <p className="text-lg font-bold leading-tight sm:text-xl">Esakki Raja I</p>
              <p className="mt-1 text-sm font-medium text-[#e4a283]">Full Stack Developer</p>
              <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-white/65">
                <MapPin size={14} className="mt-0.5 shrink-0 text-white/55" aria-hidden="true" />
                Thoothukudi, Tamil Nadu
              </p>
              <a
                href="/assets/Esakki_Raja_Resume.pdf"
                download="Esakki_Raja_Resume.pdf"
                aria-label="Download Resume (PDF)"
                className={`mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-sm font-semibold text-[#101014] transition-colors hover:bg-[#e4a283] ${focusClass}`}
              >
                <Download size={17} aria-hidden="true" /> Download Resume
              </a>
            </div>
          </motion.aside>

          {/* Compact sections; no nested scrolling or lengthy paragraphs. */}
          <motion.div initial={initial} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : 0.06 }}
            className="grid min-w-0 gap-4">
            <section aria-labelledby="intro-title" className={`${panelClass} relative overflow-hidden p-5 sm:p-6`}>
              <div aria-hidden="true" className="absolute right-0 top-0 h-48 w-48 rounded-full bg-[#e4a283]/[0.07] blur-3xl" />
              <p className={labelClass}>A little about me</p>
              <h2 id="intro-title" className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">I build across the full stack.</h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/70 sm:leading-6">
                I'm a final-year B.Sc. Information Technology student who enjoys building useful software,
                from responsive interfaces to Java-backed applications and applied AI.
              </p>
            </section>

            <div className="grid min-w-0 gap-4 md:grid-cols-2">
              <section aria-labelledby="education-title" className={`${panelClass} p-5`}>
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg border border-white/10 bg-white/[0.05] p-2 text-[#e4a283]"><GraduationCap size={18} aria-hidden="true" /></span>
                  <h2 id="education-title" className="text-base font-semibold">Education</h2>
                </div>
                <div className="mt-4 border-l border-[#e4a283]/50 pl-3">
                  <p className="text-sm font-semibold leading-snug">B.Sc. Information Technology</p>
                  <p className="mt-1 text-xs text-[#e4a283]">2024–2027 · Final year</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/65">Pope's College, Sawyerpuram · Affiliated to Manonmaniam Sundaranar University</p>
                </div>
                <div className="mt-4 flex items-start gap-2 border-t border-white/10 pt-3 text-xs leading-relaxed text-white/70">
                  <BookOpen size={14} className="mt-0.5 shrink-0 text-white/50" aria-hidden="true" />
                  <span>Advanced Diploma in Python Programming</span>
                </div>
              </section>
              <section aria-labelledby="experience-title" className={`${panelClass} p-5`}>
                <div className="flex items-center gap-2.5">
                  <span className="rounded-lg border border-white/10 bg-white/[0.05] p-2 text-[#e4a283]"><BriefcaseBusiness size={18} aria-hidden="true" /></span>
                  <h2 id="experience-title" className="text-base font-semibold">Experience</h2>
                </div>
                <ul className="mt-4 space-y-3 text-xs leading-relaxed text-white/65">
                  <li className="border-l border-[#e4a283]/50 pl-3">
                    <p className="font-semibold text-white/90">TechVolt Software · Coimbatore</p>
                    <p className="mt-0.5">Full Stack Java internship and training · Jun 2026</p>
                    <p className="mt-0.5">Data Science & Machine Learning internship · Dec 2026</p>
                  </li>
                  <li className="border-l border-white/20 pl-3">
                    <p className="font-semibold text-white/90">Novitech R&amp;D</p>
                    <p className="mt-0.5">MERN Stack, React and UI/UX internships · 2026</p>
                  </li>
                </ul>
              </section>
            </div>

            <section aria-labelledby="strengths-title" className={`${panelClass} p-5`}>
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg border border-white/10 bg-white/[0.05] p-2 text-[#e4a283]"><Code2 size={18} aria-hidden="true" /></span>
                <h2 id="strengths-title" className="text-base font-semibold">Technical strengths</h2>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {strengths.map(({ label, technologies }) => (
                  <div key={label} className="min-w-0">
                    <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide text-white/60">{label}</h3>
                    <ul className="flex flex-wrap gap-1.5">
                      {technologies.map((technology) => (
                        <li key={technology} className="rounded-md border border-white/10 bg-white/[0.045] px-2 py-1 text-[11px] leading-tight text-white/85">{technology}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section aria-labelledby="goals-title" className="flex flex-col gap-3 rounded-2xl border border-[#e4a283]/20 bg-[#e4a283]/[0.045] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Sparkles size={18} className="mt-0.5 shrink-0 text-[#e4a283]" aria-hidden="true" />
                <div>
                  <h2 id="goals-title" className="text-sm font-semibold">Curious. Creative. Always learning.</h2>
                  <p className="mt-1 text-xs leading-relaxed text-white/65">Clean code, thoughtful user experience and practical software.</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#e4a283] sm:max-w-[220px]">
                <ArrowUpRight size={14} aria-hidden="true" /> Open to internships, freelance &amp; collaborations
              </span>
            </section>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
