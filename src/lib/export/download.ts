export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "cv"
  );
}

export function cvFileName(resume: { basics: { fullName: string }; name: string }, ext: string) {
  const base = slugify(
    [resume.basics.fullName || "cv", resume.name && resume.basics.fullName ? resume.name : resume.name]
      .filter(Boolean)
      .join("-")
  );
  return `${base}.${ext}`;
}
