"""Generate the text-selectable portfolio resume (requires reportlab)."""
from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen.canvas import Canvas

OUTPUT = Path(__file__).resolve().parents[1] / "public/assets/Esakki_Raja_Resume.pdf"
PAGE_W, PAGE_H = A4
MARGIN = 43
WIDTH = PAGE_W - MARGIN * 2
INK = colors.HexColor("#171b23")
ACCENT = colors.HexColor("#163a5b")
MUTED = colors.HexColor("#444c57")
RULE = colors.HexColor("#bdc7d1")

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
pdf = Canvas(str(OUTPUT), pagesize=A4, pageCompression=1)
pdf.setTitle("Esakki Raja I - Resume")
pdf.setAuthor("Esakki Raja I")
pdf.setSubject("Full Stack Development, Computer Vision and Data Science")

y = PAGE_H - 43


def line(text, font="Helvetica", size=10.5, color=INK, leading=14):
    global y
    pdf.setFont(font, size)
    pdf.setFillColor(color)
    pdf.drawString(MARGIN, y, text)
    y -= leading


def paragraph(text, size=11, indent=0, leading=15.3):
    global y
    pdf.setFont("Helvetica", size)
    pdf.setFillColor(INK)
    for part in simpleSplit(text, "Helvetica", size, WIDTH - indent):
        pdf.drawString(MARGIN + indent, y, part)
        y -= leading


def heading(title):
    global y
    y -= 10
    pdf.setFillColor(ACCENT)
    pdf.setFont("Helvetica-Bold", 12)
    pdf.drawString(MARGIN, y, title)
    pdf.setStrokeColor(RULE)
    pdf.setLineWidth(0.55)
    pdf.line(MARGIN, y - 4, PAGE_W - MARGIN, y - 4)
    y -= 20


def entry(title, detail):
    global y
    line(title, "Helvetica-Bold", 11, INK, 15)
    paragraph(detail)
    y -= 4


def link_row(links):
    global y
    pdf.setFont("Helvetica", 9.6)
    pdf.setFillColor(ACCENT)
    x = MARGIN
    for idx, (text, uri) in enumerate(links):
        if idx:
            sep = "  |  "
            pdf.setFillColor(MUTED)
            pdf.drawString(x, y, sep)
            x += pdf.stringWidth(sep, "Helvetica", 9.6)
            pdf.setFillColor(ACCENT)
        width = pdf.stringWidth(text, "Helvetica", 9.6)
        assert x + width <= PAGE_W - MARGIN, "Contact line exceeds page width"
        pdf.drawString(x, y, text)
        pdf.linkURL(uri, (x, y - 2, x + width, y + 10), relative=0, thickness=0)
        x += width
    y -= 15


line("ESAKKI RAJA I", "Helvetica-Bold", 23, INK, 25)
line("FULL STACK DEVELOPER | JAVA, REACT | APPLIED AI", "Helvetica-Bold", 11.2, ACCENT, 16)
line("Thoothukudi, Tamil Nadu, India", "Helvetica", 10.2, MUTED, 14)
link_row([
    ("Esakkiraja-28@outlook.com", "mailto:Esakkiraja-28@outlook.com"),
    ("github.com/Esakkiraja-28", "https://github.com/Esakkiraja-28"),
])
link_row([("rajaportfolio1.vercel.app", "https://rajaportfolio1.vercel.app/")])

heading("PROFESSIONAL SUMMARY")
paragraph("Final-year B.Sc. Information Technology student with hands-on experience in full stack web development, Java-backed applications, React interfaces and computer vision. Interested in building useful software and applying machine learning to real problems.")

heading("TECHNICAL SKILLS")
paragraph("Languages: Java, Python, JavaScript, SQL")
paragraph("Frontend: React, HTML, CSS, Tailwind CSS, Bootstrap, Three.js")
paragraph("Backend & databases: Spring Boot, JDBC, Servlets, JSP, Node.js, MySQL, TiDB")
paragraph("Applied AI & tools: OpenCV, YuNet, SFace, pandas, NumPy, scikit-learn, Git, GitHub, Vercel, Render")

heading("EXPERIENCE")
entry("Data Science & Machine Learning Intern | TechVolt Software Pvt. Ltd., Coimbatore",
      "One-month offline internship, ongoing (Dec 2026). Practising Python data preparation, visualisation, statistics and supervised learning.")
entry("Full Stack Development Intern | TechVolt Software Pvt. Ltd., Coimbatore",
      "1-30 Jun 2026. Completed one-month internship and training covering Java-based web development, JDBC, Servlets and MySQL.")
entry("MERN Stack, React and UI/UX Internships | Novitech R&D Pvt. Ltd.",
      "Feb-May 2026. Completed online internships in MERN stack development, React-based full stack development and UI/UX design.")

heading("PROJECTS")
entry("Smart Lab Attendance System (SLAS) | React, Spring Boot, Python, OpenCV",
      "Built timetable-based lab attendance with YuNet detection, SFace recognition, enrolment sync and a dashboard. Hosted frontend on Vercel and backend on Render, backed by TiDB Cloud.")
entry("Event Registration Management System | Java, Servlets, JSP, MySQL",
      "Built event registration workflows, data validation, administrative management and reporting.")
entry("Digital Portfolio | React, Three.js, Tailwind CSS",
      "Designed and deployed an interactive, responsive portfolio with 3D visuals and a certificate gallery.")

heading("EDUCATION")
line("B.Sc. Information Technology | Pope's College (Autonomous), Sawyerpuram", "Helvetica-Bold", 11, INK, 15)
paragraph("Manonmaniam Sundaranar University | 2024-2027 (expected)")

heading("AWARDS & CERTIFICATIONS")
paragraph("First Prize - Digital Portfolio Development Competition, Pope's College, 15 July 2026.")
paragraph("Advanced Diploma in Python Programming (ADPP), CSC Computer Education, 2024.")
assert y >= 39, f"Resume overflows page: {y}"
pdf.showPage()
pdf.save()
print(f"Generated: {OUTPUT.name}; final text baseline {y:.1f} pt")