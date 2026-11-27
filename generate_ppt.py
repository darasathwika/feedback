"""
FeedPulse - Feedback Management System
Python Script to generate 15-Slide Professional PPTX Presentation
Prerequisites: pip install python-pptx
Run: python generate_ppt.py
Output: FeedPulse_Final_Project_Review.pptx
"""

import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

# Initialize Presentation
prs = Presentation()

# Set 16:9 Widescreen slide dimensions
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)

# Color Palette (Blue, White, Light Purple Theme)
C_NAVY = RGBColor(11, 19, 43)        # #0B132B
C_DARK_PURPLE = RGBColor(30, 27, 75) # #1E1B4B
C_BLUE = RGBColor(37, 99, 235)       # #2563EB
C_LIGHT_BLUE = RGBColor(219, 234, 254) # #DBEAFE
C_PURPLE = RGBColor(124, 58, 237)    # #7C3AED
C_LIGHT_PURPLE = RGBColor(243, 232, 255) # #F3E8FF
C_WHITE = RGBColor(255, 255, 255)
C_SLATE_DARK = RGBColor(15, 23, 42)  # #0F172A
C_SLATE_TEXT = RGBColor(51, 65, 85)  # #334155
C_SLATE_MUTED = RGBColor(100, 116, 139) # #64748B
C_BG_CARD = RGBColor(248, 250, 252)  # #F8FAFC
C_BORDER = RGBColor(226, 232, 240)   # #E2E8F0
C_GREEN = RGBColor(16, 185, 129)     # #10B981
C_RED = RGBColor(239, 68, 68)        # #EF4444

blank_slide_layout = prs.slide_layouts[6]

def set_slide_background(slide, color):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color

def add_header(slide, tag_text, title_text, subtitle_text):
    # Category Tag Pill
    tag_box = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(0.45), Inches(2.2), Inches(0.35))
    tag_box.fill.solid()
    tag_box.fill.fore_color.rgb = C_LIGHT_PURPLE
    tag_box.line.color.rgb = C_PURPLE
    tag_box.line.width = Pt(1)
    tf = tag_box.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = tag_text.upper()
    p.font.name = "Arial"
    p.font.size = Pt(10)
    p.font.bold = True
    p.font.color.rgb = C_PURPLE
    p.alignment = PP_ALIGN.CENTER

    # Title
    t_box = slide.shapes.add_textbox(Inches(0.8), Inches(0.9), Inches(11.5), Inches(0.6))
    p_title = t_box.text_frame.paragraphs[0]
    p_title.text = title_text
    p_title.font.name = "Arial"
    p_title.font.size = Pt(24)
    p_title.font.bold = True
    p_title.font.color.rgb = C_SLATE_DARK

    # Subtitle
    s_box = slide.shapes.add_textbox(Inches(0.8), Inches(1.45), Inches(11.5), Inches(0.4))
    p_sub = s_box.text_frame.paragraphs[0]
    p_sub.text = subtitle_text
    p_sub.font.name = "Arial"
    p_sub.font.size = Pt(13)
    p_sub.font.color.rgb = C_SLATE_MUTED

    # Footer
    line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.8), Inches(6.8), Inches(11.7), Inches(0.02))
    line.fill.solid()
    line.fill.fore_color.rgb = C_BORDER
    line.line.fill.background()

    f_box = slide.shapes.add_textbox(Inches(0.8), Inches(6.85), Inches(6.0), Inches(0.3))
    f_p = f_box.text_frame.paragraphs[0]
    f_p.text = "FeedPulse — Modern Feedback Management System"
    f_p.font.size = Pt(9)
    f_p.font.color.rgb = C_SLATE_MUTED

    f_box2 = slide.shapes.add_textbox(Inches(7.5), Inches(6.85), Inches(5.0), Inches(0.3))
    f_p2 = f_box2.text_frame.paragraphs[0]
    f_p2.text = "Final Academic Project Review"
    f_p2.font.size = Pt(9)
    f_p2.font.color.rgb = C_SLATE_MUTED
    f_p2.alignment = PP_ALIGN.RIGHT

# ==============================================================================
# SLIDE 1: Title Slide (Dark Navy Background)
# ==============================================================================
slide1 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide1, C_NAVY)

# Card Container
card1 = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(1.0), Inches(11.333), Inches(5.5))
card1.fill.solid()
card1.fill.fore_color.rgb = C_DARK_PURPLE
card1.line.color.rgb = C_BLUE
card1.line.width = Pt(1.5)

# Badge Pill
pill = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(4.4), Inches(1.4), Inches(4.5), Inches(0.4))
pill.fill.solid()
pill.fill.fore_color.rgb = RGBColor(46, 16, 101)
pill.line.color.rgb = C_PURPLE
pill_p = pill.text_frame.paragraphs[0]
pill_p.text = "FINAL YEAR CAPSTONE PROJECT DEFENSE"
pill_p.font.size = Pt(10)
pill_p.font.bold = True
pill_p.font.color.rgb = RGBColor(192, 132, 252)
pill_p.alignment = PP_ALIGN.CENTER

# Main Title
title_box = slide1.shapes.add_textbox(Inches(1.5), Inches(2.0), Inches(10.3), Inches(1.0))
t_p = title_box.text_frame.paragraphs[0]
t_p.text = "FeedPulse"
t_p.font.size = Pt(48)
t_p.font.bold = True
t_p.font.color.rgb = C_WHITE
t_p.alignment = PP_ALIGN.CENTER

# Subtitle
sub_box = slide1.shapes.add_textbox(Inches(1.5), Inches(3.0), Inches(10.3), Inches(0.7))
s_p = sub_box.text_frame.paragraphs[0]
s_p.text = "A Modern, Responsive Feedback Management System & Real-Time Sentiment Analytics Platform"
s_p.font.size = Pt(16)
s_p.font.color.rgb = RGBColor(147, 197, 253)
s_p.alignment = PP_ALIGN.CENTER

# 3 Meta Boxes
meta_data = [
    ("PROJECT TYPE", "Full-Stack Web System", Inches(2.2)),
    ("DEPARTMENT", "Computer Science & Engineering", Inches(5.2)),
    ("EVALUATION YEAR", "Academic Session 2026-2027", Inches(8.2))
]
for tag, desc, x_pos in meta_data:
    b = slide1.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(4.3), Inches(2.8), Inches(1.1))
    b.fill.solid()
    b.fill.fore_color.rgb = RGBColor(17, 28, 68)
    b.line.color.rgb = RGBColor(51, 65, 85)
    tf = b.text_frame
    p1 = tf.paragraphs[0]
    p1.text = tag
    p1.font.size = Pt(9)
    p1.font.bold = True
    p1.font.color.rgb = C_SLATE_MUTED
    p1.alignment = PP_ALIGN.CENTER
    p2 = tf.add_paragraph()
    p2.text = desc
    p2.font.size = Pt(11)
    p2.font.bold = True
    p2.font.color.rgb = C_WHITE
    p2.alignment = PP_ALIGN.CENTER

# ==============================================================================
# SLIDE 2: Introduction & Background
# ==============================================================================
slide2 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide2, C_WHITE)
add_header(slide2, "1. Introduction", "Introduction & Background", "Why structured customer feedback is critical for modern organizational growth")

cards2 = [
    ("Voice of Customer (VoC)", "Direct customer reviews provide genuine insights on usability, product stability, and customer satisfaction bottlenecks.", Inches(0.8), C_LIGHT_BLUE, C_BLUE),
    ("Real-Time Sentiment", "Delayed feedback analysis leads to high customer churn. Instant aggregation allows immediate operational correction.", Inches(4.8), C_LIGHT_PURPLE, C_PURPLE),
    ("Targeted Accountability", "Categorizing feedback across 8 departments pinpoints exact bottlenecks (Product, Support, Delivery, Website).", Inches(8.8), RGBColor(209, 250, 229), C_GREEN)
]
for title, desc, x_pos, bg_c, b_c in cards2:
    card = slide2.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(2.2), Inches(3.7), Inches(4.2))
    card.fill.solid()
    card.fill.fore_color.rgb = C_BG_CARD
    card.line.color.rgb = b_c
    card.line.width = Pt(1.5)
    tf = card.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_SLATE_DARK
    p2 = tf.add_paragraph()
    p2.text = "\n" + desc
    p2.font.size = Pt(13)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 3: Problem Statement
# ==============================================================================
slide3 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide3, C_WHITE)
add_header(slide3, "2. Challenges", "Problem Statement", "Key limitations and challenges found in conventional feedback systems")

problems = [
    ("Scattered & Fragmented Channels", "Feedback is lost across disparate emails, social channels, and physical forms without central aggregation.", Inches(0.8), Inches(2.2)),
    ("Lack of Real-Time Analytics", "Standard survey forms dump raw rows. Management lacks dynamic monthly trendlines and star breakdowns.", Inches(6.8), Inches(2.2)),
    ("High Submission Friction", "Overly long, static forms discourage users from responding. Absence of interactive star ratings leads to high drop-offs.", Inches(0.8), Inches(4.4)),
    ("Zero Administrative Governance", "Inability to search keywords, filter by ratings, edit entries, delete outdated logs, or export to CSV.", Inches(6.8), Inches(4.4))
]
for title, desc, x_pos, y_pos in problems:
    b = slide3.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, y_pos, Inches(5.7), Inches(1.9))
    b.fill.solid()
    b.fill.fore_color.rgb = RGBColor(254, 242, 242)
    b.line.color.rgb = RGBColor(252, 165, 165)
    tf = b.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_RED
    p2 = tf.add_paragraph()
    p2.text = desc
    p2.font.size = Pt(12)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 4: Project Objectives
# ==============================================================================
slide4 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide4, C_WHITE)
add_header(slide4, "3. Scope", "Project Objectives & Scope", "Core functional deliverables engineered in FeedPulse")

objs = [
    ("01", "Frictionless Star Rating Submission", "Interactive 1-to-5 star rating selector with dynamic hover labels and 8 specialized service categories.", Inches(0.8), Inches(2.2)),
    ("02", "Dynamic Real-Time Analytics", "Instant calculation of positive, negative, and average ratings with 4 Chart.js charts updating on the fly.", Inches(6.8), Inches(2.2)),
    ("03", "Full CRUD & Management Table", "Comprehensive data table with live keyword search, dual filtering (Category + Rating), sorting, and CSV export.", Inches(0.8), Inches(4.4)),
    ("04", "Role-Based Auth & Persistence", "Secure authentication workflows (Admin & User), session persistence, and zero-dependency LocalStorage storage.", Inches(6.8), Inches(4.4))
]
for num, title, desc, x_pos, y_pos in objs:
    b = slide4.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, y_pos, Inches(5.7), Inches(1.9))
    b.fill.solid()
    b.fill.fore_color.rgb = C_BG_CARD
    b.line.color.rgb = C_BORDER
    tf = b.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = f"[{num}] {title}"
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_SLATE_DARK
    p2 = tf.add_paragraph()
    p2.text = desc
    p2.font.size = Pt(12)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 5: System Architecture
# ==============================================================================
slide5 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide5, C_WHITE)
add_header(slide5, "4. Architecture", "3-Tier System Architecture", "Clean separation of Presentation, Business Logic, and Persistence")

tiers = [
    ("Presentation Layer", "HTML5 / CSS3 Modern", ["• Responsive Dashboard Layout", "• Custom Modal Dialogs", "• Interactive Star Animations", "• Toast Notification System"], Inches(0.8), C_BLUE),
    ("Application Logic", "Vanilla JavaScript (ES6+)", ["• Hash-Based Client Router", "• Regex Form Validation", "• Chart.js Analytics Engine", "• Full CRUD Operations State"], Inches(4.8), C_PURPLE),
    ("Persistence Layer", "HTML5 Web Storage", ["• LocalStorage Data Engine", "• 12 Pre-Seeded Sample Records", "• Session Persistence State", "• UTF-8 BOM CSV Exporter"], Inches(8.8), C_GREEN)
]
for title, tech, items, x_pos, color in tiers:
    card = slide5.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(2.2), Inches(3.7), Inches(4.2))
    card.fill.solid()
    card.fill.fore_color.rgb = C_BG_CARD
    card.line.color.rgb = color
    card.line.width = Pt(2)
    tf = card.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = color
    p.alignment = PP_ALIGN.CENTER
    p_tech = tf.add_paragraph()
    p_tech.text = tech
    p_tech.font.size = Pt(10)
    p_tech.font.bold = True
    p_tech.font.color.rgb = C_SLATE_MUTED
    p_tech.alignment = PP_ALIGN.CENTER
    for item in items:
        p_item = tf.add_paragraph()
        p_item.text = "\n" + item
        p_item.font.size = Pt(11)
        p_item.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 6: Functional Modules
# ==============================================================================
slide6 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide6, C_WHITE)
add_header(slide6, "5. Modules", "System Functional Modules", "6 core functional components engineered for complete feedback lifecycle")

modules = [
    ("Authentication Module", "Login & Signup with password eye toggle, Remember Me, and 1-Click Demo accounts.", Inches(0.8), Inches(2.2)),
    ("Feedback Submission", "1 to 5 star rating, category select, title, 500-char counter, and confetti Thank-You modal.", Inches(4.8), Inches(2.2)),
    ("Analytics Dashboard", "Real-time KPI metric cards, monthly trend line chart, rating distribution, and sentiment pie.", Inches(8.8), Inches(2.2)),
    ("Feedback Management", "Data table with live keyword search, dual category/rating filter, sort, edit modal, delete.", Inches(0.8), Inches(4.4)),
    ("Category Explorer", "Dedicated 8-category explorer with review counts, satisfaction rates, and filter shortcuts.", Inches(4.8), Inches(4.4)),
    ("Support & About Us", "Contact desk with interactive form, operational info cards, FAQ accordion, and project specs.", Inches(8.8), Inches(4.4))
]
for title, desc, x_pos, y_pos in modules:
    b = slide6.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, y_pos, Inches(3.7), Inches(1.9))
    b.fill.solid()
    b.fill.fore_color.rgb = C_BG_CARD
    b.line.color.rgb = C_BORDER
    tf = b.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(13)
    p.font.bold = True
    p.font.color.rgb = C_SLATE_DARK
    p2 = tf.add_paragraph()
    p2.text = desc
    p2.font.size = Pt(11)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 7: UI & UX Design Philosophy
# ==============================================================================
slide7 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide7, C_WHITE)
add_header(slide7, "6. Design", "UI & UX Design Philosophy", "Clean, modern SaaS aesthetic crafted for professional evaluation")

design_points = [
    ("Blue, White & Light Purple", "Combines Primary Blue (#2563EB) for corporate trust with Light Purple (#7C3AED, #F3E8FF) for modern SaaS feel.", Inches(0.8)),
    ("Responsive Sidebar Navigation", "Desktop fixed sidebar that collapses into an animated mobile drawer with backdrop blur on smaller viewports.", Inches(4.8)),
    ("Micro-Interactions & Delight", "Interactive star bounce, celebratory canvas confetti on submit, animated modal entries, and toast notifications.", Inches(8.8))
]
for title, desc, x_pos in design_points:
    card = slide7.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(2.2), Inches(3.7), Inches(4.2))
    card.fill.solid()
    card.fill.fore_color.rgb = C_BG_CARD
    card.line.color.rgb = C_BORDER
    tf = card.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_SLATE_DARK
    p2 = tf.add_paragraph()
    p2.text = "\n" + desc
    p2.font.size = Pt(13)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 8: 8 Feedback Categories
# ==============================================================================
slide8 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide8, C_WHITE)
add_header(slide8, "7. Categorization", "8 Specialized Service Categories", "Enforcing departmental accountability across all operational touchpoints")

cats = [
    ("Product", "Hardware/software quality, features, speed & durability"),
    ("Service", "Speed of fulfillment, professionalism & SLA agreements"),
    ("Website", "Site navigation, usability, page speed & responsive design"),
    ("Customer Support", "Help desk responsiveness, empathy & resolution speed"),
    ("Delivery", "Shipping punctuality, parcel packaging safety & tracking"),
    ("Application", "Mobile app crash stability, biometric login & offline UX"),
    ("Overall Experience", "General brand sentiment, Net Promoter Score (NPS) index"),
    ("Other", "General recommendations, ideas & miscellaneous feedback")
]
for idx, (name, desc) in enumerate(cats):
    col = idx % 4
    row = idx // 4
    x = Inches(0.8 + (col * 3.0))
    y = Inches(2.2 + (row * 2.1))
    b = slide8.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x, y, Inches(2.8), Inches(1.9))
    b.fill.solid()
    b.fill.fore_color.rgb = C_BG_CARD
    b.line.color.rgb = C_BORDER
    tf = b.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = name
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_PURPLE
    p2 = tf.add_paragraph()
    p2.text = desc
    p2.font.size = Pt(11)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 9: Data Storage & Seeding
# ==============================================================================
slide9 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide9, C_WHITE)
add_header(slide9, "8. Data Layer", "Data Storage & Seeding Strategy", "Reliable client-side persistence using HTML5 Web Storage")

# Left: Code Box
left_card = slide9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.8), Inches(2.2), Inches(5.7), Inches(4.2))
left_card.fill.solid()
left_card.fill.fore_color.rgb = C_SLATE_DARK
left_card.line.color.rgb = RGBColor(51, 65, 85)
tf_l = left_card.text_frame
tf_l.word_wrap = True
p_l1 = tf_l.paragraphs[0]
p_l1.text = "Feedback Record Schema (JSON)\n"
p_l1.font.size = Pt(13)
p_l1.font.bold = True
p_l1.font.color.rgb = RGBColor(147, 197, 253)

code_snippet = """{
  "id": "fb-101",
  "name": "Eleanor Vance",
  "email": "eleanor.v@gmail.com",
  "category": "Product",
  "title": "Incredible build quality",
  "description": "Exceeded expectations...",
  "rating": 5,
  "createdAt": "2026-11-08T10:30:00.000Z"
}"""
p_code = tf_l.add_paragraph()
p_code.text = code_snippet
p_code.font.name = "Courier New"
p_code.font.size = Pt(11)
p_code.font.color.rgb = RGBColor(203, 213, 225)

# Right: Seeding Box
right_card = slide9.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(6.8), Inches(2.2), Inches(5.7), Inches(4.2))
right_card.fill.solid()
right_card.fill.fore_color.rgb = C_BG_CARD
right_card.line.color.rgb = C_BORDER
tf_r = right_card.text_frame
tf_r.word_wrap = True
p_r1 = tf_r.paragraphs[0]
p_r1.text = "Pre-Seeded Dataset & Resilience\n"
p_r1.font.size = Pt(15)
p_r1.font.bold = True
p_r1.font.color.rgb = C_SLATE_DARK

seed_text = """• 12 Diverse Seed Reviews: Spans all 8 categories and past 6 months to showcase charts immediately.
• Default Admin Account: admin@fms.com / admin123 (full management privileges).
• Default User Account: john.doe@gmail.com / user123 (standard review submission).
• Automatic Fallback: In case LocalStorage is cleared, system auto-seeds without crashes.
• Zero Server Dependency: Instant demonstration on any computer without software installation."""
p_r2 = tf_r.add_paragraph()
p_r2.text = seed_text
p_r2.font.size = Pt(12)
p_r2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 10: Tech Stack Matrix
# ==============================================================================
slide10 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide10, C_WHITE)
add_header(slide10, "9. Technology", "Technology Stack Matrix", "Standard, modern web technologies ensuring zero build dependencies")

rows = [
    ("Layer", "Technology", "Purpose & Architectural Benefit"),
    ("Frontend Markup", "HTML5 Semantic", "Accessible landmarks, ARIA tags, modal dialogs, and responsive layouts."),
    ("Styling", "CSS3 Modern", "CSS custom variables, Flexbox, CSS Grid, smooth transitions & media queries."),
    ("Application Logic", "Vanilla JS (ES6+)", "Custom SPA hash router, validation engine, Chart.js lifecycle management."),
    ("Data Visualization", "Chart.js 4.4.1", "Interactive canvas charting for Monthly Trend, Category Donut & Sentiment."),
    ("Persistence", "HTML5 LocalStorage", "Fast client-side CRUD persistence with zero server setup required."),
    ("Icons & Effects", "FontAwesome 6 / Confetti", "Enterprise vector icons and celebratory confetti feedback.")
]

table_shape = slide10.shapes.add_table(len(rows), 3, Inches(0.8), Inches(2.2), Inches(11.7), Inches(4.2))
table = table_shape.table
table.columns[0].width = Inches(2.2)
table.columns[1].width = Inches(2.5)
table.columns[2].width = Inches(7.0)

for r_idx, (c1, c2, c3) in enumerate(rows):
    cell1 = table.cell(r_idx, 0)
    cell2 = table.cell(r_idx, 1)
    cell3 = table.cell(r_idx, 2)
    cell1.text = c1
    cell2.text = c2
    cell3.text = c3
    for cell in (cell1, cell2, cell3):
        p = cell.text_frame.paragraphs[0]
        p.font.size = Pt(11)
        if r_idx == 0:
            p.font.bold = True
            p.font.color.rgb = C_SLATE_DARK
            cell.fill.solid()
            cell.fill.fore_color.rgb = RGBColor(241, 245, 249)
        else:
            p.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 11: Validation & Quality Assurance
# ==============================================================================
slide11 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide11, C_WHITE)
add_header(slide11, "10. Security", "Validation & Quality Assurance", "Strict client-side safeguards ensuring data integrity and sanitization")

security_cards = [
    ("Regex Input Validation", "Enforces RFC-compliant email formats and strict 7-to-15 digit phone number verification before submission.", Inches(0.8)),
    ("Password Match Check", "Real-time visual matching indicator comparing Password and Confirm Password fields before signup execution.", Inches(4.8)),
    ("XSS Injection Prevention", "Custom escapeHTML() routine encodes <, >, &, and quotes before rendering any user string into table rows.", Inches(8.8))
]
for title, desc, x_pos in security_cards:
    card = slide11.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(2.2), Inches(3.7), Inches(4.2))
    card.fill.solid()
    card.fill.fore_color.rgb = C_BG_CARD
    card.line.color.rgb = C_BORDER
    tf = card.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_SLATE_DARK
    p2 = tf.add_paragraph()
    p2.text = "\n" + desc
    p2.font.size = Pt(13)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 12: Feedback Management & CSV Export
# ==============================================================================
slide12 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide12, C_WHITE)
add_header(slide12, "11. Operations", "Feedback Management & CSV Export", "Complete administrative controls over the customer feedback lifecycle")

ops_cards = [
    ("Real-Time Search & Multi-Filters", """• Live search across user name, email, feedback title, and message snippet.
• Multi-level category dropdown filter (All + 8 individual categories).
• Star rating filter (5★, 4★, 3★, 2★, 1★, Positive 4-5★, Negative 1-2★).
• Sorting by Date (Newest/Oldest), Rating (High/Low), and Name (A-Z).""", Inches(0.8)),
    ("One-Click CSV Export Feature", """• Generates downloadable .csv spreadsheet formatted with UTF-8 BOM.
• Seamless compatibility with Microsoft Excel, Google Sheets, and BI tools.
• Includes ID, Customer Name, Email, Category, Rating, Title & Timestamp.
• Facilitates offline executive auditing and compliance reporting.""", Inches(6.8))
]
for title, text_content, x_pos in ops_cards:
    card = slide12.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(2.2), Inches(5.7), Inches(4.2))
    card.fill.solid()
    card.fill.fore_color.rgb = C_BG_CARD
    card.line.color.rgb = C_BORDER
    tf = card.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_SLATE_DARK
    p2 = tf.add_paragraph()
    p2.text = "\n" + text_content
    p2.font.size = Pt(12)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 13: Business Impact & Advantages
# ==============================================================================
slide13 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide13, C_WHITE)
add_header(slide13, "12. Impact", "Business Impact & Organizational Value", "Transforming customer opinions into continuous operational improvement")

impacts = [
    ("Customer Churn Prevention", "Detecting 1-star and 2-star reviews in real time empowers support teams to resolve issues before users abandon the platform.", Inches(0.8)),
    ("Zero Latency Analytics", "Immediate KPI recalculation and chart updates eliminate the delay of batch processing and external report generation.", Inches(4.8)),
    ("Empirical Product Roadmaps", "Engineering and product managers allocate resources based on empirical customer satisfaction data rather than guesswork.", Inches(8.8))
]
for title, desc, x_pos in impacts:
    card = slide13.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, Inches(2.2), Inches(3.7), Inches(4.2))
    card.fill.solid()
    card.fill.fore_color.rgb = C_BG_CARD
    card.line.color.rgb = C_BORDER
    tf = card.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(16)
    p.font.bold = True
    p.font.color.rgb = C_SLATE_DARK
    p2 = tf.add_paragraph()
    p2.text = "\n" + desc
    p2.font.size = Pt(13)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 14: Future Scope & Roadmap
# ==============================================================================
slide14 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide14, C_WHITE)
add_header(slide14, "13. Roadmap", "Future Scope & Enhancements", "Planned architectural roadmap for enterprise-grade scalability")

roadmap = [
    ("AI Sentiment Analysis (NLP)", "Integrate the Gemini API to automatically detect emotional tone, urgency levels, and extract root complaint keywords.", Inches(0.8), Inches(2.2)),
    ("Cloud Backend Migration", "Connect to a Node.js / Express backend with PostgreSQL / MongoDB for synchronized multi-device enterprise deployment.", Inches(6.8), Inches(2.2)),
    ("Automated Escalation Triggers", "Dispatch automated Slack or email alerts to designated department heads when reviews lower than 2 stars are submitted.", Inches(0.8), Inches(4.4)),
    ("Multi-Tenant SaaS Support", "Enable multiple organizations or college branches to run isolated feedback portals on a single unified instance.", Inches(6.8), Inches(4.4))
]
for title, desc, x_pos, y_pos in roadmap:
    b = slide14.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, x_pos, y_pos, Inches(5.7), Inches(1.9))
    b.fill.solid()
    b.fill.fore_color.rgb = C_BG_CARD
    b.line.color.rgb = C_BORDER
    tf = b.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title
    p.font.size = Pt(14)
    p.font.bold = True
    p.font.color.rgb = C_PURPLE
    p2 = tf.add_paragraph()
    p2.text = desc
    p2.font.size = Pt(12)
    p2.font.color.rgb = C_SLATE_TEXT

# ==============================================================================
# SLIDE 15: Conclusion & Q&A
# ==============================================================================
slide15 = prs.slides.add_slide(blank_slide_layout)
set_slide_background(slide15, C_NAVY)

card15 = slide15.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(1.0), Inches(1.0), Inches(11.333), Inches(5.5))
card15.fill.solid()
card15.fill.fore_color.rgb = C_DARK_PURPLE
card15.line.color.rgb = C_BLUE
card15.line.width = Pt(1.5)

pill15 = slide15.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(4.65), Inches(1.5), Inches(4.0), Inches(0.4))
pill15.fill.solid()
pill15.fill.fore_color.rgb = RGBColor(46, 16, 101)
pill15.line.color.rgb = C_PURPLE
pill15_p = pill15.text_frame.paragraphs[0]
pill15_p.text = "PROJECT REVIEW COMPLETE"
pill15_p.font.size = Pt(10)
pill15_p.font.bold = True
pill15_p.font.color.rgb = RGBColor(192, 132, 252)
pill15_p.alignment = PP_ALIGN.CENTER

t15 = slide15.shapes.add_textbox(Inches(1.5), Inches(2.2), Inches(10.3), Inches(1.0))
t15_p = t15.text_frame.paragraphs[0]
t15_p.text = "Thank You!"
t15_p.font.size = Pt(46)
t15_p.font.bold = True
t15_p.font.color.rgb = C_WHITE
t15_p.alignment = PP_ALIGN.CENTER

s15 = slide15.shapes.add_textbox(Inches(2.0), Inches(3.3), Inches(9.3), Inches(0.6))
s15_p = s15.text_frame.paragraphs[0]
s15_p.text = "FeedPulse is ready for evaluation and live interactive demonstration."
s15_p.font.size = Pt(16)
s15_p.font.color.rgb = RGBColor(147, 197, 253)
s15_p.alignment = PP_ALIGN.CENTER

q15 = slide15.shapes.add_textbox(Inches(2.0), Inches(4.3), Inches(9.3), Inches(0.5))
q15_p = q15.text_frame.paragraphs[0]
q15_p.text = "Questions & Viva Discussion Open for Faculty Review Panel"
q15_p.font.size = Pt(13)
q15_p.font.bold = True
q15_p.font.color.rgb = RGBColor(203, 213, 225)
q15_p.alignment = PP_ALIGN.CENTER

# Save file
output_file = "FeedPulse_Final_Project_Review.pptx"
prs.save(output_file)
print(f"SUCCESS: Generated PowerPoint presentation file at: {os.path.abspath(output_file)}")
