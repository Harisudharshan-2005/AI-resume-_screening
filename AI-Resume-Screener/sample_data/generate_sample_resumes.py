"""
Run this script to generate sample DOCX resumes for testing.
Usage: python generate_sample_resumes.py
Requires: pip install python-docx
"""
from docx import Document
import os

resumes = [
    {
        "filename": "alice_resume.docx",
        "content": """Alice Johnson
Email: alice@example.com | Phone: 555-0101

SUMMARY
Experienced Python developer with 5 years in machine learning and NLP.

SKILLS
Python, scikit-learn, TensorFlow, NLP, REST API, Flask, FastAPI, MongoDB, PostgreSQL, Docker, AWS, pandas, numpy, Git

EXPERIENCE
Senior ML Engineer - TechCorp (2020-Present)
- Built NLP pipelines using spaCy and TF-IDF for text classification
- Developed REST APIs with FastAPI deployed on AWS
- Worked with MongoDB and PostgreSQL databases

EDUCATION
B.Sc. Computer Science - State University (2019)
"""
    },
    {
        "filename": "bob_resume.docx",
        "content": """Bob Smith
Email: bob@example.com | Phone: 555-0102

SUMMARY
Full-stack developer with React and Node.js experience.

SKILLS
JavaScript, React, Node.js, HTML, CSS, MySQL, Git, REST API

EXPERIENCE
Frontend Developer - WebAgency (2021-Present)
- Built responsive UIs with React and Tailwind CSS
- Integrated REST APIs using Axios

EDUCATION
B.Sc. Information Technology - City College (2020)
"""
    },
    {
        "filename": "carol_resume.docx",
        "content": """Carol Davis
Email: carol@example.com | Phone: 555-0103

SUMMARY
Data scientist with strong Python and ML background.

SKILLS
Python, scikit-learn, pandas, numpy, machine learning, data visualization, SQL, MongoDB, Docker, Git, PyTorch

EXPERIENCE
Data Scientist - DataInsights (2019-Present)
- Developed predictive models using scikit-learn and PyTorch
- Processed large datasets with pandas and numpy
- Created dashboards for data visualization

EDUCATION
M.Sc. Data Science - Tech University (2019)
"""
    },
    {
        "filename": "david_resume.docx",
        "content": """David Lee
Email: david@example.com | Phone: 555-0104

SUMMARY
Junior developer with basic Python knowledge.

SKILLS
Python, HTML, CSS, JavaScript, Git

EXPERIENCE
Intern Developer - StartupXYZ (2023)
- Assisted in building web pages
- Wrote basic Python scripts

EDUCATION
B.Sc. Computer Science - Community College (2023)
"""
    },
]

os.makedirs("generated_resumes", exist_ok=True)

for r in resumes:
    doc = Document()
    for line in r["content"].strip().split("\n"):
        doc.add_paragraph(line)
    path = os.path.join("generated_resumes", r["filename"])
    doc.save(path)
    print(f"Created: {path}")

print("\nDone! Upload these files via the Candidate Portal for testing.")
