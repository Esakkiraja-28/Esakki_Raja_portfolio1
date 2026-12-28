"""Generate two one-page, selectable-text interview case studies (requires reportlab)."""
from pathlib import Path
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen.canvas import Canvas

OUT = Path(__file__).resolve().parents[1] / "public/assets"
W, H = A4
M = 40
CW = W - 2 * M
DARK = HexColor("#170f32")
ACCENT = HexColor("#6342aa")
INK = HexColor("#1c2230")
MUTED = HexColor("#47536a")
PALE = HexColor("#f2effa")
RULE = HexColor("#dbd4e9")
PORTFOLIO = "https://rajaportfolio1.vercel.app/"
GITHUB = "https://github.com/Esakkiraja-28"

PROJECTS = [
    {
        "slug": "smart-lab-attendance-system",
        "filename": "SLAS_Case_Study.pdf",
        "title": "Smart Lab Attendance System",
        "theme": "COMPUTER VISION / JAVA FULL STACK",
        "summary": "A timetable-aware lab attendance workflow connecting local computer vision to a cloud management dashboard.",
        "problem": "Manual lab attendance consumes class time and makes academic schedules and recorded attendance harder to keep in sync.",
        "solution": "SLAS enables authorised staff to enrol students, recognise enrolled faces locally and submit attendance against an active class, then review records in reports.",
        "users": "College IT department, lab administrators and faculty",
        "nodes": [
            ("React dashboard", "Vercel / web UI"),
            ("Python camera", "Local PC / OpenCV"),
            ("Spring Boot", "Render / REST API"),
            ("TiDB Cloud", "Relational SQL data"),
        ],
        "flow": "Dashboard and local camera service independently use HTTPS APIs; the backend connects to the database.",
        "workflow": "Register and synchronise approved enrolment references; detect with YuNet and recognise with SFace; validate the active class; persist attendance and review reports.",
        "choices": [
            ("Local vision, cloud administration", "Separate camera processing from the dashboard and persistent state."),
            ("Timetable-aware attendance", "A recognised face alone is not enough; the API checks class context."),
            ("Relational storage", "Academic and attendance data remain available independently of the lab PC."),
        ],
        "stack": "React, JavaScript, Java 21, Spring Boot, Python, OpenCV, YuNet, SFace, TiDB Cloud, SQL, Vercel, Render.",
        "constraints": "A local camera service and authorised enrolments are required. Recognition without an active class does not create a class mark. No accuracy or adoption metrics are claimed.",
        "lesson": "Identity recognition is only one step: valid class context and application state also matter.",
        "links": [("Live website", "https://smart-lab-attendance-system.vercel.app/"), ("Online case study", PORTFOLIO + "projects/smart-lab-attendance-system"), ("GitHub repo (access required)", GITHUB + "/Smart-Lab-Attendance-System")],
    },
    {
        "slug": "event-registration-system",
        "filename": "Event_Registration_Case_Study.pdf",
        "title": "Event Registration Management System",
        "theme": "JAVA WEB DEVELOPMENT / RELATIONAL DATA",
        "summary": "A role-based Java web application for student event registrations and administrative event management.",
        "problem": "Separate lists and forms make college event details, student bookings and available places difficult to coordinate.",
        "solution": "A relational database-backed Java application lets students browse events and register or cancel, while administrators manage events through a separate dashboard.",
        "users": "Students and event administrators",
        "nodes": [
            ("Student browser", "Browse / register"),
            ("Admin browser", "Manage events"),
            ("Servlets + JSP", "Java / sessions"),
            ("MySQL", "JDBC / SQL"),
        ],
        "flow": "Student and admin browsers send HTTP requests to the Java application; JDBC connects it to MySQL.",
        "workflow": "Sign in to the relevant dashboard; browse available events; register, review or cancel bookings; manage event information through the admin workflow.",
        "choices": [
            ("Separate role workflows", "Keep student booking and event administration in distinct dashboard flows."),
            ("Server-side request handling", "Use JSP presentation and servlet logic rather than browser-only storage."),
            ("Registration consistency", "Account for capacity, repeated requests and cancellations in relational data."),
        ],
        "stack": "Java, Servlets, JSP, JDBC, MySQL, SQL, HTML, CSS, JavaScript, Apache Ant, NetBeans, Docker.",
        "constraints": "Requires a Java application server and configured relational database. This architecture summary does not verify current hosting availability; no performance or adoption metrics are claimed.",
        "lesson": "A full registration lifecycle depends on sessions, server-side request logic and consistent database records.",
        "links": [("Source repository", GITHUB + "/EventRegistrationSystem"), ("Online case study", PORTFOLIO + "projects/event-registration-system"), ("GitHub profile", GITHUB)],
    },
]


def make_pdf(project):
    pdf = Canvas(str(OUT / project["filename"]), pagesize=A4, pageCompression=1, invariant=1)
    pdf.setTitle(project["title"] + " | Esakki Raja I")
    pdf.setAuthor("Esakki Raja I")
    pdf.setSubject("Interview project case study")
    pdf.setFillColor(DARK)
    pdf.rect(0, H - 161, W, 161, fill=1, stroke=0)
    pdf.setFillColor(HexColor("#a890f2"))
    pdf.rect(M, H - 35, 28, 3, fill=1, stroke=0)
    pdf.setFont("Helvetica-Bold", 10)
    pdf.drawString(M + 38, H - 35, "PROJECT CASE STUDY  /  " + project["theme"])
    pdf.setFillColor(white)
    pdf.setFont("Helvetica-Bold", 25)
    title_y = H - 68
    for line in simpleSplit(project["title"], "Helvetica-Bold", 25, CW):
        pdf.drawString(M, title_y, line)
        title_y -= 28
    pdf.setFillColor(HexColor("#e3dafa"))
    pdf.setFont("Helvetica", 11.1)
    desc_y = title_y - 3
    for line in simpleSplit(project["summary"], "Helvetica", 11.1, CW):
        pdf.drawString(M, desc_y, line)
        desc_y -= 14
    pdf.setFillColor(HexColor("#b6a6d7"))
    pdf.setFont("Helvetica-Bold", 9)
    pdf.drawString(M, H - 147, "ESAKKI RAJA I  /  B.SC. INFORMATION TECHNOLOGY")
    y = H - 190

    def heading(title):
        nonlocal y
        pdf.setFillColor(ACCENT)
        pdf.setFont("Helvetica-Bold", 10.8)
        pdf.drawString(M, y, title.upper())
        pdf.setStrokeColor(RULE)
        pdf.setLineWidth(.65)
        pdf.line(M, y - 5, W - M, y - 5)
        y -= 22

    def paragraph(text, x=M, width=CW, size=11.2, leading=15.7, color=INK):
        nonlocal y
        pdf.setFillColor(color)
        pdf.setFont("Helvetica", size)
        for line in simpleSplit(text, "Helvetica", size, width):
            pdf.drawString(x, y, line)
            y -= leading

    heading("Problem & solution")
    paragraph("Problem: " + project["problem"])
    y -= 3
    paragraph("Solution: " + project["solution"])
    y -= 2
    paragraph("Designed for: " + project["users"], size=9.4, color=MUTED)
    y -= 12
    heading("Architecture & processing flow")
    gap = 8
    bw = (CW-gap*3)/4
    for i, (label, detail) in enumerate(project["nodes"]):
        x = M+i*(bw+gap)
        pdf.setFillColor(PALE)
        pdf.roundRect(x, y - 38, bw, 49, 6, fill=1, stroke=0)
        pdf.setFillColor(DARK)
        pdf.setFont("Helvetica-Bold", 9.7)
        pdf.drawString(x+9, y-6, label)
        pdf.setFillColor(MUTED)
        pdf.setFont("Helvetica", 8.5)
        pdf.drawString(x+9, y-20, detail)
    y -= 52
    paragraph(project["flow"], size=9.4, color=MUTED)
    y -= 3
    paragraph("Workflow: " + project["workflow"])
    y -= 13
    heading("Engineering decisions")
    for i, (title, detail) in enumerate(project["choices"], 1):
        pdf.setFillColor(ACCENT)
        pdf.setFont("Helvetica-Bold", 9.6)
        pdf.drawString(M, y, f"0{i}")
        pdf.setFillColor(INK)
        pdf.setFont("Helvetica-Bold", 10.2)
        pdf.drawString(M+21, y, title)
        y -= 15
        paragraph(detail, M+21, CW-21, size=10.5, leading=14.5)
        y -= 3
    y -= 2
    heading("Technology stack")
    paragraph(project["stack"], size=10.6, leading=15)
    y -= 10
    heading("Constraints & takeaway")
    paragraph(project["constraints"], size=10.6, leading=15)
    paragraph("What I learned: " + project["lesson"], size=10.6, leading=15)
    assert y > 62, f"Layout overflows: {project['filename']} {y}"

    pdf.setStrokeColor(RULE)
    pdf.line(M, 53, W-M, 53)
    pdf.setFont("Helvetica-Bold", 9.5)
    x = M
    for label, url in project["links"]:
        pdf.setFillColor(ACCENT)
        pdf.drawString(x, 35, label)
        width = pdf.stringWidth(label, "Helvetica-Bold", 9.5)
        pdf.linkURL(url, (x, 32, x+width, 45), relative=0, thickness=0)
        x += width + 24
    pdf.setFillColor(MUTED)
    pdf.setFont("Helvetica", 9)
    pdf.drawRightString(W-M, 35, "01 / 01")
    pdf.showPage()
    pdf.save()


if __name__ == "__main__":
    for item in PROJECTS:
        make_pdf(item)
