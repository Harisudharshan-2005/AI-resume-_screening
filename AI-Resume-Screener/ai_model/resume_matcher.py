import sys
import json
import re
import os

def extract_text(file_path):
    ext = os.path.splitext(file_path)[1].lower()
    text = ""
    try:
        if ext == ".pdf":
            import pdfplumber
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    page_text = page.extract_text()
                    if page_text:
                        text += page_text + " "
        elif ext == ".docx":
            from docx import Document
            doc = Document(file_path)
            text = " ".join([p.text for p in doc.paragraphs])
    except Exception as e:
        sys.stderr.write(f"Error reading {file_path}: {str(e)}\n")
    return text

def clean_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text

def get_words(text):
    return set(clean_text(text).split())

def keyword_score(job_text, resume_text):
    """Score based on word overlap between job and resume."""
    job_words = get_words(job_text)
    resume_words = get_words(resume_text)
    # Remove very short/common words
    stop = {"the","a","an","is","in","of","to","and","or","for","with","on","at","by","as","be","are","was","were","has","have","had","this","that","it","its","from","not","but","we","you","your","our","their","will","can","may","should","would","could","do","does","did","all","any","each","more","also","than","then","so","if","about","into","up","out","no","new","use","used","using","work","working","experience","years","year","strong","good","excellent","ability","skills","skill","knowledge","team","role","position","job","company","candidate","required","requirements","preferred","plus","etc","per","well","both","other","such","these","those","they","them","he","she","his","her","who","which","what","when","where","how","i","me","my","we","us"}
    job_words -= stop
    resume_words -= stop
    if not job_words:
        return 0
    overlap = job_words & resume_words
    return len(overlap) / len(job_words)

def tfidf_score(job_clean, resume_texts_clean):
    """TF-IDF cosine similarity — works correctly even with 1 resume."""
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        min_df=1,
        max_df=1.0  # Fixed: was 0.95 which filtered shared words with single resume
    )
    corpus = [job_clean] + resume_texts_clean
    tfidf_matrix = vectorizer.fit_transform(corpus)
    scores = cosine_similarity(tfidf_matrix[0], tfidf_matrix[1:])[0]
    return scores

def compute_scores(job_desc, resume_paths):
    job_clean = clean_text(job_desc)
    resume_texts = []

    for path in resume_paths:
        text = extract_text(path)
        if not text:
            sys.stderr.write(f"Warning: Failed to extract text from {path}\n")
        resume_texts.append(text)

    if not any(resume_texts):
        sys.stderr.write("Error: No resume text extracted from any files\n")
        return []

    resume_texts_clean = [clean_text(t) for t in resume_texts]

    # TF-IDF similarity (60% weight)
    tfidf_scores = tfidf_score(job_clean, resume_texts_clean)

    # Keyword overlap similarity (40% weight)
    kw_scores = [keyword_score(job_desc, t) for t in resume_texts]

    # Hybrid score scaled to 0-100
    final_scores = []
    for i in range(len(resume_paths)):
        score = (tfidf_scores[i] * 0.6 + kw_scores[i] * 0.4) * 100
        final_scores.append(round(float(score), 2))

    return final_scores

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps([]))
        sys.exit(0)

    job_description = sys.argv[1]
    resume_files = sys.argv[2:]

    try:
        scores = compute_scores(job_description, resume_files)
        print(json.dumps(scores))
    except Exception as e:
        sys.stderr.write(f"Fatal error: {str(e)}\n")
        print(json.dumps([]))
        sys.exit(1)
