# extractor.py
# ============
# This file is responsible for:
#   1. Reading text OUT of PDF and DOCX files
#   2. Guessing the candidate's name from the text
#   3. Finding skills mentioned in the resume
#   4. Generating a short summary sentence

import re                    
# "re" stands for Regular Expressions
# It's a built-in Python library for finding patterns in text
# Example: find all words that look like email addresses
# We use it to find names and skill keywords

from pathlib import Path     
# Path is Python's smart way to handle file locations
# Instead of "uploads\\resume.pdf" (Windows only)
# Path("uploads") / "resume.pdf" works on ALL operating systems

# ── Try to import PDF reader ──────────────────────────────────────
try:
    import PyPDF2 # type: ignore
    _HAS_PYPDF2 = True
    # try: attempt to import PyPDF2
    # if it works, set _HAS_PYPDF2 = True (we can use it)
except ImportError:
    _HAS_PYPDF2 = False
    # if import fails (not installed), set flag to False
    # This prevents the whole app from crashing just because
    # one optional library is missing

# ── Try to import DOCX reader ─────────────────────────────────────
try:
    from docx import Document as DocxDocument
    # "from docx import Document" gets the Document class
    # "as DocxDocument" renames it to avoid confusion
    # (since "Document" is a very generic name)
    _HAS_DOCX = True
except ImportError:
    _HAS_DOCX = False


# ══════════════════════════════════════════════════════════════════
# SKILLS DATABASE
# ══════════════════════════════════════════════════════════════════
# This is our dictionary of known skills
# When we scan a resume, we look for these exact words
# The AI will find them and list them on the candidate card

SKILLS_DB = [
    # Programming Languages
    "Python", "Java", "JavaScript", "TypeScript", "C++", "C#",
    "Go", "Rust", "Ruby", "PHP", "Swift", "Kotlin", "Scala", "R",

    # Web / Frontend
    "React", "Next.js", "Vue", "Angular", "HTML", "CSS",
    "Tailwind", "Redux", "GraphQL", "REST",

    # Backend / Infrastructure  
    "Node.js", "Django", "Flask", "FastAPI", "Spring Boot",
    "Docker", "Kubernetes", "AWS", "Azure", "GCP",
    "CI/CD", "Linux", "Nginx",

    # Data / AI / ML
    "Machine Learning", "Deep Learning", "NLP", "Computer Vision",
    "TensorFlow", "PyTorch", "Keras", "scikit-learn", "Pandas",
    "NumPy", "Hugging Face", "LangChain", "OpenAI", "LLM",

    # Databases
    "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis",
    "Elasticsearch", "DynamoDB",

    # Other
    "Git", "Agile", "Scrum", "Figma", "Tableau", "Power BI",
    "Data Analysis", "Statistics", "Microservices", "API Design",
    "System Design", "Leadership", "Problem Solving",
]

# Build a lookup dictionary: lowercase → proper case
# Example: "python" → "Python", "react" → "React"
# We do this so matching is case-insensitive
# (resume might say "python" or "PYTHON" or "Python")
_SKILL_MAP = {skill.lower(): skill for skill in SKILLS_DB}
# This is a "dictionary comprehension" — a shortcut to build a dict
# It loops through SKILLS_DB and creates:
# { "python": "Python", "java": "Java", "react": "React", ... }


# ══════════════════════════════════════════════════════════════════
# FUNCTION 1: extract_text()
# PURPOSE: Open a PDF or DOCX file and return all the text inside
# ══════════════════════════════════════════════════════════════════

def extract_text(file_path) -> str:
    # def = define a function
    # file_path = the input (path to the file)
    # -> str = this function returns a string (the text)

    path = Path(file_path)
    # Convert whatever was passed in to a proper Path object
    # Works whether file_path is a string or already a Path

    suffix = path.suffix.lower()
    # .suffix gets the file extension: ".pdf", ".docx", ".doc"
    # .lower() converts to lowercase so ".PDF" and ".pdf" both work

    if suffix == ".pdf":
        return _extract_pdf(path)
        # If it's a PDF, use our PDF extraction function
    elif suffix in (".docx", ".doc"):
        return _extract_docx(path)
        # If it's a Word doc, use our DOCX extraction function
    else:
        raise ValueError(f"Unsupported file type: {suffix}")
        # raise = throw an error
        # ValueError = the value passed in is wrong/unsupported
        # f"..." = f-string: lets us put variables inside strings
        # This stops execution and tells the caller what went wrong


def _extract_pdf(path: Path) -> str:
    # The underscore _ at the start means "private function"
    # Convention: this function is only meant to be used inside this file
    # Other files should call extract_text(), not _extract_pdf() directly

    if not _HAS_PYPDF2:
        raise RuntimeError("PyPDF2 is not installed.")
        # If PyPDF2 wasn't imported successfully, stop and explain why

    text_parts = []
    # An empty list to collect text from each page
    # We'll join them all together at the end

    with open(path, "rb") as fh:
        # open() opens a file
        # "rb" = "read binary" — PDFs are binary files, not plain text
        # "as fh" = name the file handle "fh" (file handle)
        # "with" = automatically closes the file when we're done
        #          even if an error happens (very important!)

        reader = PyPDF2.PdfReader(fh)
        # Create a PDF reader object from the open file
        # This parses the PDF structure

        for page in reader.pages:
            # Loop through every page in the PDF
            # reader.pages is a list of page objects

            page_text = page.extract_text()
            # extract_text() reads the text content of this page
            # Returns a string or None if the page has no text

            if page_text:
                # Only add if there's actual text (not None or empty)
                text_parts.append(page_text)
                # .append() adds an item to the end of a list

    return "\n".join(text_parts)
    # "\n".join() combines all page texts into one big string
    # with a newline character between each page
    # Example: "Page 1 text\nPage 2 text\nPage 3 text"


def _extract_docx(path: Path) -> str:
    if not _HAS_DOCX:
        raise RuntimeError("python-docx is not installed.")

    doc = DocxDocument(str(path))
    # Open the Word document
    # str(path) converts Path object to a string because
    # DocxDocument expects a string, not a Path object

    return "\n".join(
        paragraph.text                    # get text of each paragraph
        for paragraph in doc.paragraphs   # loop through all paragraphs
        if paragraph.text.strip()         # only include non-empty paragraphs
        # .strip() removes whitespace from both ends
        # "  hello  ".strip() → "hello"
        # "   ".strip() → "" which is falsy, so we skip it
    )
    # This is a "generator expression" — like a list comprehension
    # but more memory efficient. It builds the joined string
    # without creating a temporary list in memory.


# ══════════════════════════════════════════════════════════════════
# FUNCTION 2: extract_name()
# PURPOSE: Guess the candidate's full name from the resume text
# ══════════════════════════════════════════════════════════════════

# These are words that often appear at the top of resumes
# but are NOT names — we want to skip them
_SECTION_HEADINGS = re.compile(
    r"^(resume|curriculum vitae|cv|summary|objective|profile|"
    r"contact|education|experience|skills|references|projects|"
    r"certifications|awards|languages|hobbies|interests)[\s:]*$",
    re.IGNORECASE
    # re.IGNORECASE = match regardless of uppercase/lowercase
    # So "SKILLS", "Skills", "skills" all get caught
)
# re.compile() "compiles" a pattern so it runs faster
# when used many times (we check many lines)

# Pattern that matches a human name:
# 2 to 4 words, each starting with a capital letter
_NAME_PATTERN = re.compile(
    r"^([A-Z][a-z]+(?:[-'\s][A-Z][a-z]+){1,3})$"
    # Let's break this regex down:
    # ^                = start of line
    # [A-Z]            = one uppercase letter
    # [a-z]+           = one or more lowercase letters
    # (?:...){1,3}     = repeat this group 1 to 3 more times
    # [-'\s]           = separator: hyphen, apostrophe, or space
    # [A-Z][a-z]+      = another capitalized word
    # $                = end of line
    # So it matches: "John Doe", "Mary Jane Watson", "O'Brien James"
    # But NOT: "JOHN DOE", "john doe", "Python Developer"
)


def extract_name(text: str) -> str:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    # text.splitlines() = split the big text string into a list of lines
    # line.strip() = remove leading/trailing whitespace from each line
    # if line.strip() = only keep non-empty lines
    # This is a "list comprehension" — Python shortcut for building lists

    candidates = lines[:15]
    # Only look at the first 15 lines
    # Names are almost always at the very top of a resume
    # No need to scan the whole document

    for line in candidates:
        # Skip section headings like "SKILLS", "EXPERIENCE"
        if _SECTION_HEADINGS.match(line):
            continue
            # continue = skip this iteration, go to next line

        # Skip lines with special characters that names don't have
        if any(ch in line for ch in ["@", "http", "/", "|", "•", "·"]):
            continue
            # any() returns True if ANY item in the list is True
            # "ch in line" checks if character ch appears in the line
            # Email addresses, URLs, bullet points → not names

        # Skip lines containing numbers (phone numbers, years, etc.)
        if any(ch.isdigit() for ch in line):
            continue
            # .isdigit() returns True if character is 0-9

        # Skip very long lines (names are short)
        if len(line) > 50:
            continue

        # Try to match the name pattern
        match = _NAME_PATTERN.match(line)
        if match:
            return match.group(1)
            # match.group(1) = return the first captured group
            # The (  ) in our regex = capturing group
            # group(0) = entire match, group(1) = first (...)

    # If no name found, return the first line (best guess)
    return candidates[0][:40] if candidates else "Unknown"
    # [:40] = only first 40 characters (in case it's very long)
    # "if candidates else 'Unknown'" = if list is empty, return "Unknown"
    # This is a "ternary expression": value_if_true if condition else value_if_false


# ══════════════════════════════════════════════════════════════════
# FUNCTION 3: extract_skills()
# PURPOSE: Find all known skills mentioned in the resume
# ══════════════════════════════════════════════════════════════════

def extract_skills(text: str, top_n: int = 10) -> list:
    # top_n: int = 10 means "return at most 10 skills by default"
    # The caller can pass top_n=5 to get only 5, for example

    text_lower = text.lower()
    # Convert entire resume text to lowercase once
    # Then all our comparisons are lowercase vs lowercase
    # Much faster than converting inside the loop every time

    found = []     # skills we found, in order of appearance
    seen  = set()  # skills already added (prevents duplicates)
    # set() is like a list but:
    #   - No duplicates allowed
    #   - Checking "is X in set?" is much faster than checking a list

    for skill_lower, skill_canonical in _SKILL_MAP.items():
        # Loop through our skill dictionary
        # skill_lower = "python", skill_canonical = "Python"
        # .items() gives us both key and value at once

        pattern = r'\b' + re.escape(skill_lower) + r'\b'
        # \b = word boundary — matches the edge between a word and non-word
        # This prevents "C" matching inside "CI/CD" or "CSS"
        # re.escape() escapes special characters in the skill name
        # Example: "C++" becomes "C\+\+" so the + signs aren't misread

        if re.search(pattern, text_lower) and skill_canonical not in seen:
            # re.search() looks for the pattern ANYWHERE in the text
            # Returns a match object if found, None if not found
            # "and skill_canonical not in seen" = don't add duplicates

            found.append(skill_canonical)  # add proper-cased skill name
            seen.add(skill_canonical)       # mark as seen

    # Sort by where the skill FIRST appears in the resume
    # Skills mentioned earlier are probably more relevant
    def first_position(skill):
        match = re.search(r'\b' + re.escape(skill.lower()) + r'\b', text_lower)
        return match.start() if match else len(text_lower)
        # .start() = position (character index) where match begins
        # If somehow not found, put it at the very end

    found.sort(key=first_position)
    # .sort() sorts the list IN PLACE (modifies the original list)
    # key= tells Python what value to sort by
    # key=first_position means "sort by the result of first_position(skill)"

    return found[:top_n]
    # Return only the first top_n skills
    # [:top_n] = slice from start to top_n index


# ══════════════════════════════════════════════════════════════════
# FUNCTION 4: generate_summary()
# PURPOSE: Create a 1-2 sentence human-readable summary
# ══════════════════════════════════════════════════════════════════

def generate_summary(text: str, skills: list, score: float) -> str:

    text_lower = text.lower()

    # ── Detect what DOMAIN this person works in ───────────────────
    # We check how many "signal words" from each domain appear in the resume
    # The domain with the most matches wins

    domain_signals = {
        "Machine Learning / AI":  ["machine learning", "deep learning", "nlp", "pytorch", "tensorflow", "llm"],
        "Data Science":           ["data science", "data analyst", "pandas", "statistics", "tableau"],
        "Backend Engineering":    ["backend", "api", "microservices", "django", "flask", "fastapi"],
        "Frontend Engineering":   ["frontend", "react", "vue", "angular", "css", "next.js"],
        "Full-Stack Development": ["full stack", "fullstack", "full-stack"],
        "DevOps / Cloud":         ["devops", "docker", "kubernetes", "aws", "ci/cd"],
        "Mobile Development":     ["android", "ios", "flutter", "react native", "swift"],
        "Data Engineering":       ["data engineer", "etl", "spark", "airflow", "kafka"],
    }

    detected_domain = "Software Engineering"  # default if nothing matches
    best_count = 0

    for domain, signals in domain_signals.items():
        # Count how many signal words from this domain appear in the text
        count = sum(1 for signal in signals if signal in text_lower)
        # sum(1 for ...) = count how many times the condition is True
        # "if signal in text_lower" = check if this word appears

        if count > best_count:
            best_count = count
            detected_domain = domain
            # Update our best match if this domain has more signals

    # ── Find years of experience ──────────────────────────────────
    yoe_match = re.search(
        r'(\d+)\+?\s*years?\s*(of\s*)?(experience|exp)',
        text_lower
    )
    # \d+   = one or more digits (the number of years)
    # \+?   = optional plus sign (e.g., "5+ years")
    # \s*   = zero or more spaces
    # years? = "year" or "years" (s is optional)
    # This matches: "5 years experience", "3+ years of exp", "10 years"

    yoe_str = f" with {yoe_match.group(1)}+ years of experience" if yoe_match else ""
    # If we found a years match, build the string
    # .group(1) = the captured digits (the number)
    # If no match found, use empty string ""

    # ── Build skills mention ──────────────────────────────────────
    top_skills = skills[:3]  # only mention top 3 skills in summary
    skills_str = f" Key technologies: {', '.join(top_skills)}." if top_skills else ""
    # ', '.join(top_skills) = "Python, Flask, SQL"
    # Combines list items with ", " between them

    # ── Score qualifier ───────────────────────────────────────────
    if score >= 75:
        fit = "Excellent"
    elif score >= 55:
        fit = "Good"
    elif score >= 35:
        fit = "Moderate"
    else:
        fit = "Low"

    # ── Combine everything into final summary ─────────────────────
    return f"{fit} match. {detected_domain} professional{yoe_str}.{skills_str}"
    # Example output:
    # "Excellent match. Machine Learning / AI professional with 5+ years of experience. Key technologies: Python, TensorFlow, PyTorch."