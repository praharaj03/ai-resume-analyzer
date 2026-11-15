export const MAX_FILE_SIZE = 20 * 1024 * 1024;
export const MAX_TEXT_LENGTH = 60_000;

export async function readResume(file: File): Promise<string> {
  if (file.size === 0) throw new Error("This file is empty. Please choose your resume.");
  if (file.size > MAX_FILE_SIZE) throw new Error("Please choose a file smaller than 20 MB.");

  let text: string;
  if (/\.txt$/i.test(file.name)) {
    text = await file.text();
  } else if (/\.pdf$/i.test(file.name)) {
    const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist");
    GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    const task = getDocument({ data: await file.arrayBuffer(), isEvalSupported: false });
    try {
      const pdf = await task.promise;
      if (pdf.numPages > 20) throw new Error("Please use a resume with 20 pages or fewer.");
      const pages: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        pages.push(content.items.map((item) =>
          "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "",
        ).join(""));
        page.cleanup();
      }
      text = pages.join("\n\n");
    } catch (error) {
      if (error instanceof Error && error.name === "PasswordException") {
        throw new Error("This PDF is password protected. Please upload an unlocked copy.");
      }
      throw error;
    } finally {
      await task.destroy();
    }
  } else {
    throw new Error("Please upload a PDF or plain text (.txt) resume.");
  }

  text = text.replace(/\r\n?/g, "\n").trim();
  if (text.replace(/\s/g, "").length < 100) {
    throw new Error("We couldn't read enough resume text. For scanned PDFs, export a searchable PDF or upload a text file.");
  }
  if (text.length > MAX_TEXT_LENGTH) {
    throw new Error("This resume contains too much text. Please use a shorter file (up to 60,000 characters).");
  }
  return text;
}
