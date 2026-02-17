# Duplicate check utilities
import hashlib

def generate_file_hash(file):
    file.seek(0)
    file_bytes = file.read()
    file_hash = hashlib.sha256(file_bytes).hexdigest()
    file.seek(0)
    return file_hash
