import "server-only";
import fs from "node:fs";
import path from "node:path";

const CV_FILE = "Simone-Cerri-CV.pdf";

/** Public URL of the CV, or null when the PDF is not in public/cv/ (the button is then hidden). */
export function cvUrl(): string | null {
  const file = path.join(process.cwd(), "public", "cv", CV_FILE);
  return fs.existsSync(file) ? `/cv/${CV_FILE}` : null;
}
