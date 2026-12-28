import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Download, Database, Laptop, ScanFace, Server, Users } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

type ProjectId = "smart-lab-attendance-system" | "event-registration-system";

type ArchitectureNode = {
  title: string;
  layer: string;
  detail: string;
};

type CaseStudy = {
  title: string;
  kicker: string;
  subtitle: string;
  cover: string;
  pdf: string;
  problem: string;
  solution: string;
  users: string;
  workflow: { title: string; detail: string }[];
  clients: ArchitectureNode[];
  connection: string;
  server: ArchitectureNode;
  storageConnection: string;
  database: ArchitectureNode;
  architectureNote: string;
  decisions: { title: string; detail: string }[];
  stack: { label: string; items: string[] }[];
  takeaway: string;
  website?: string;
};

const caseStudies: Record<ProjectId, CaseStudy> = {
  "smart-lab-attendance-system": {
    title: "Smart Lab Attendance System",
    kicker: "Computer vision / Full stack",
    subtitle: "A timetable-aware lab attendance system that connects a local camera service to a cloud-hosted management dashboard.",
    cover: "/assets/project-slas.svg",
    pdf: "/assets/SLAS_Case_Study.pdf",
    problem: "Conventional lab attendance takes class time, depends on manual entries, and makes it harder to keep the timetable and attendance records in sync.",
    solution: "I built SLAS to register students, recognise enrolled faces through a lab camera, and submit attendance against the active class. The web dashboard lets authorised staff manage academic data and review reports.",
    users: "College IT department / lab administrators and faculty",
    workflow: [
      { title: "Register and enrol", detail: "An authorised operator registers a student through the website. The local AI service synchronises the approved enrolment references." },
      { title: "Detect and recognise", detail: "The lab computer processes camera frames locally with OpenCV, YuNet face detection, and SFace recognition." },
      { title: "Check the active class", detail: "When an enrolled face is recognised, the attendance API checks the timetable and the relevant student/class information." },
      { title: "Record and review", detail: "Attendance is persisted in the database and shown through the dashboard and reports. Recognition without an active class does not create a class attendance mark." },
    ],
    clients: [
      { title: "React web dashboard", layer: "Frontend / Vercel", detail: "Student management, timetable setup, attendance review and reports" },
      { title: "Python camera service", layer: "Local lab PC", detail: "OpenCV, YuNet and SFace; synchronises authorised enrolments and submits attendance" },
    ],
    connection: "HTTPS / enrolment and attendance API requests",
    server: { title: "Spring Boot backend", layer: "Java / Render", detail: "API endpoints, authentication, timetable and attendance business logic" },
    storageConnection: "Relational database connection",
    database: { title: "TiDB Cloud", layer: "MySQL-compatible database", detail: "Student, academic timetable and attendance records" },
    architectureNote: "Camera processing runs on the lab computer, while the management interface and backend run in the cloud. The diagram describes system components only; it contains no biometric samples or student records.",
    decisions: [
      { title: "Separate local vision from the cloud", detail: "The local Python service owns the camera workflow. The React and Spring Boot applications handle the administrative workflow and persistent state." },
      { title: "Tie attendance to the timetable", detail: "Recognition and marking attendance are distinct steps. The backend checks the class context rather than treating every recognised face as a valid attendance event." },
      { title: "Use relational data for reporting", detail: "The cloud database keeps academic and attendance records available to the web application independently of the lab PC." },
    ],
    stack: [
      { label: "Interface", items: ["React", "JavaScript", "Vercel"] },
      { label: "Backend", items: ["Java 21", "Spring Boot", "REST API", "Render"] },
      { label: "Computer vision", items: ["Python", "OpenCV", "YuNet", "SFace"] },
      { label: "Storage", items: ["TiDB Cloud", "SQL"] },
    ],
    takeaway: "This project brought computer vision, a Java backend, relational data and a browser dashboard together in one practical workflow. It taught me to think beyond recognition accuracy and account for class context and real application state.",
    website: "https://smart-lab-attendance-system.vercel.app/",
  },
  "event-registration-system": {
    title: "Event Registration Management System",
    kicker: "Java web development / Relational database",
    subtitle: "A role-based web application for students to discover events and manage registrations, with an administrative event management workflow.",
    cover: "/assets/project-event.png",
    pdf: "/assets/Event_Registration_Case_Study.pdf",
    problem: "Managing college events with separate lists and forms can make event details, student bookings and available places difficult to coordinate.",
    solution: "I built a Java web application with separate student and admin workflows, connected to a relational database. Students can browse events, register or cancel, while administrators manage events through their dashboard.",
    users: "Students and event administrators",
    workflow: [
      { title: "Sign in", detail: "Students and administrators enter the appropriate authenticated part of the application." },
      { title: "Browse events", detail: "The student dashboard shows available events and their details so a student can decide which event to join." },
      { title: "Manage registration", detail: "A registration request goes through the Java servlet and database layer. Students can view or cancel their existing bookings." },
      { title: "Manage events", detail: "Administrators use the admin dashboard to create, edit or delete event entries and manage event information." },
    ],
    clients: [
      { title: "Student browser", layer: "Student workflow", detail: "Sign in, browse events, register and cancel" },
      { title: "Admin browser", layer: "Admin workflow", detail: "Manage events and review the registration workflow" },
    ],
    connection: "HTTP requests and responses",
    server: { title: "Java Servlets + JSP", layer: "Application / presentation", detail: "Request routing, application logic, sessions and rendered web pages" },
    storageConnection: "JDBC / SQL",
    database: { title: "MySQL", layer: "Relational database", detail: "Event, user and registration data" },
    architectureNote: "The diagram describes the application's Java/JSP and database architecture. It is explanatory, not a screenshot or a claim about current hosting availability.",
    decisions: [
      { title: "Separate student and admin workflows", detail: "Different dashboard flows keep event administration apart from the student booking experience." },
      { title: "Connect pages to server-side logic", detail: "JSP renders the interface and Java Servlets handle application requests, rather than relying on browser-only storage." },
      { title: "Think about booking consistency", detail: "The registration workflow needs to account for event capacity, repeated requests and cancellations. Relational storage supports a consistent view of registrations." },
    ],
    stack: [
      { label: "Interface", items: ["JSP", "HTML", "CSS", "JavaScript"] },
      { label: "Backend", items: ["Java", "Servlets", "JDBC"] },
      { label: "Database", items: ["MySQL", "SQL"] },
      { label: "Build / tools", items: ["Apache Ant", "NetBeans", "Docker"] },
    ],
    takeaway: "This project helped me understand the complete request-to-database flow in Java web development, including page rendering, session-based access and a registration lifecycle.",
  },
};

function NodeCard({ node, icon: Icon }: { node: ArchitectureNode; icon: typeof Laptop }) {
  return (
    <div className="min-w-0 rounded-2xl border border-white/15 bg-white/[0.06] p-4 sm:p-5">
      <div className="mb-2 flex items-center gap-2 text-xs font-mono text-white/65 uppercase tracking-wide">
        <Icon size={18} aria-hidden="true" className="shrink-0" />
        {node.layer}
      </div>
      <p className="font-semibold text-white">{node.title}</p>
      <p className="text-sm leading-relaxed text-white/70 mt-1">{node.detail}</p>
    </div>
  );
}

function Connector({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 py-2">
      <ArrowDown size={22} aria-hidden="true" className="text-white/55" />
      <span className="text-center font-mono text-[11px] leading-relaxed text-white/65">{label}</span>
    </div>
  );
}

const panel = "rounded-3xl border border-white/12 bg-white/[0.045] p-5 sm:p-7";
const sectionTitle = "text-2xl sm:text-3xl font-bold tracking-tight text-white";
const action = "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default function ProjectCaseStudy({ id }: { id: ProjectId }) {
  const project = caseStudies[id];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const otherId: ProjectId = id === "smart-lab-attendance-system" ? "event-registration-system" : "smart-lab-attendance-system";

  useEffect(() => {
    const previousTitle = document.title;
    document.title = project.title + " | Esakki Raja Portfolio";
    window.scrollTo({ top: 0, behavior: "instant" });
    headingRef.current?.focus({ preventScroll: true });
    return () => { document.title = previousTitle; };
  }, [project.title]);

  return (
    <main className="relative min-h-screen bg-black text-white px-4 sm:px-8 lg:px-14 py-7 sm:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-white/8 to-transparent" />
      <div className="relative mx-auto max-w-5xl space-y-9 sm:space-y-12">
        <nav aria-label="Case study navigation" className="flex flex-wrap justify-between items-center gap-3">
          <Link to="/#showcase" className={action}><ArrowLeft size={17} aria-hidden="true" /> Back to showcase</Link>
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-white/55">Esakki Raja / Projects</span>
        </nav>

        <header className="grid items-center gap-7 md:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="uppercase text-[11px] font-mono tracking-[0.28em] text-white/65 mb-3">Project case study</p>
            <p className="text-sm text-white/70 mb-2">{project.kicker}</p>
            <h1 ref={headingRef} tabIndex={-1} className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] focus:outline-none">{project.title}</h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-white/75">{project.subtitle}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/75">Built by Esakki Raja</span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white/75">Full stack project</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {project.website && (
                <a className={action} href={project.website} target="_blank" rel="noopener noreferrer">
                  Open project website <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
              <a className={action} href={project.pdf} download>
                <Download size={17} aria-hidden="true" /> Download case study (PDF)
              </a>
            </div>
          </div>
          <figure className="rounded-3xl border border-white/15 overflow-hidden bg-white/5">
            <img src={project.cover} alt={project.title + " cover artwork"} className="w-full h-auto" width="900" height="560" />
            <figcaption className="px-4 py-3 text-xs text-white/65 border-t border-white/10">Project cover artwork (not a live system screenshot)</figcaption>
          </figure>
        </header>

        <section aria-labelledby="case-overview-title" className={panel}>
          <h2 id="case-overview-title" className={sectionTitle}>Problem &amp; solution</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <div className="border-l-2 border-white/30 pl-4">
              <h3 className="text-sm font-mono uppercase tracking-widest text-white/80 mb-2">The problem</h3>
              <p className="text-white/70 leading-relaxed">{project.problem}</p>
            </div>
            <div className="border-l-2 border-white/30 pl-4">
              <h3 className="text-sm font-mono uppercase tracking-widest text-white/80 mb-2">What I built</h3>
              <p className="text-white/70 leading-relaxed">{project.solution}</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-white/70"><strong className="text-white">Designed for:</strong> {project.users}</p>
        </section>

        <section aria-labelledby="case-workflow-title">
          <h2 id="case-workflow-title" className={sectionTitle}>How it works</h2>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {project.workflow.map((step, i) => (
              <li key={step.title} className="rounded-2xl border border-white/12 bg-white/[0.045] p-4 sm:p-5">
                <span aria-hidden="true" className="font-mono text-sm text-white/60">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="font-semibold text-white mt-3 mb-2">{step.title}</h3>
                <p className="text-sm leading-relaxed text-white/70">{step.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="case-architecture-title" className={panel}>
          <h2 id="case-architecture-title" className={sectionTitle}>System architecture</h2>
          <figure className="mt-5 mx-auto max-w-3xl" aria-labelledby="case-architecture-caption">
            <figcaption id="case-architecture-caption" className="mb-4 text-sm font-mono text-white/65">Architecture diagram / explanatory illustration</figcaption>
            <div className="grid gap-3 sm:grid-cols-2">
              <NodeCard node={project.clients[0]} icon={Laptop} />
              <NodeCard node={project.clients[1]} icon={id === "smart-lab-attendance-system" ? ScanFace : Users} />
            </div>
            <Connector label={project.connection} />
            <div className="max-w-md mx-auto"><NodeCard node={project.server} icon={Server} /></div>
            <Connector label={project.storageConnection} />
            <div className="max-w-md mx-auto"><NodeCard node={project.database} icon={Database} /></div>
          </figure>
          <p className="mt-5 text-sm leading-relaxed text-white/65">{project.architectureNote}</p>
        </section>

        <section aria-labelledby="case-engineering-title">
          <h2 id="case-engineering-title" className={sectionTitle}>Engineering choices</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-3">
            {project.decisions.map((decision) => (
              <article key={decision.title} className="rounded-2xl border border-white/12 bg-white/[0.045] p-5">
                <h3 className="text-white font-semibold mb-2">{decision.title}</h3>
                <p className="text-white/70 leading-relaxed text-sm">{decision.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="case-stack-title" className={panel}>
          <h2 id="case-stack-title" className={sectionTitle}>Technology stack</h2>
          <div className="mt-5 grid sm:grid-cols-2 gap-5">
            {project.stack.map((group) => (
              <div key={group.label}>
                <h3 className="text-[11px] font-mono uppercase tracking-widest text-white/65 mb-2">{group.label}</h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((tech) => <li key={tech} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white/80">{tech}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="case-takeaway-title" className={panel}>
          <h2 id="case-takeaway-title" className={sectionTitle}>What I learned</h2>
          <p className="mt-4 text-white/75 leading-relaxed">{project.takeaway}</p>
        </section>

        <nav aria-label="More projects" className="flex flex-wrap justify-between items-center gap-3 pt-2 pb-5">
          <Link to="/#showcase" className={action}><ArrowLeft size={17} aria-hidden="true" /> All projects</Link>
          <Link to={"/projects/" + otherId} className={action}>Next case study <ArrowRight size={17} aria-hidden="true" /></Link>
        </nav>
      </div>
    </main>
  );
}