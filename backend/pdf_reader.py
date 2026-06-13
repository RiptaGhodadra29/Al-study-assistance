import pdfplumber
import PyPDF2
import io

def extract_text_pdfplumber(file_bytes: bytes) -> str:
    """Primary extractor using pdfplumber (better formatting)"""
    text = ""
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n\n"
    except Exception as e:
        print(f"pdfplumber error: {e}")
    return text.strip()

def extract_text_pypdf2(file_bytes: bytes) -> str:
    """Fallback extractor using PyPDF2"""
    text = ""
    try:
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n\n"
    except Exception as e:
        print(f"PyPDF2 error: {e}")
    return text.strip()

def extract_text(file_bytes: bytes) -> str:
    """Extract text from PDF bytes, tries pdfplumber first then PyPDF2"""
    text = extract_text_pdfplumber(file_bytes)
    if not text or len(text) < 50:
        text = extract_text_pypdf2(file_bytes)
    if not text:
        raise ValueError("Could not extract text from PDF. The PDF may be scanned/image-based.")
    return text

def truncate_content(content: str, max_chars: int = 8000) -> str:
    """Truncate content to avoid overwhelming the AI model"""
    if len(content) <= max_chars:
        return content
    return content[:max_chars] + "\n\n[...content truncated for processing...]"
