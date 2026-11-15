"use client";

import { useRef, useState } from "react";
import FileUploader from "./FileUploader";
import Summary from "./Summary";
import ATS from "./ATS";
import Details from "./Details";
import { readResume } from "~/lib/resume-text";
import { feedbackSchema } from "~/lib/feedback-schema";

type Result = { feedback: Feedback; mode: "checks" | "ai" };

export default function ResumeAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [fileName, setFileName] = useState("");
  const busy = useRef(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const processing = Boolean(status);

  function selectFile(next: File | null) {
    setFile(next);
    setError("");
    setResult(null);
  }

  async function analyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || busy.current) return;
    busy.current = true;
    setError("");
    setResult(null);
    try {
      setStatus("Reading your resume…");
      const text = await readResume(file);
      setStatus("Analysing your resume…");
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(55_000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Couldn't analyse your resume. Please try again.");
      const feedback = feedbackSchema.parse(data.feedback);
      if (data.mode !== "ai" && data.mode !== "checks") throw new Error("Unexpected analysis response. Please try again.");
      setFileName(file.name);
      setResult({ feedback, mode: data.mode });
      requestAnimationFrame(() => {
        resultHeading.current?.focus({ preventScroll: true });
        resultHeading.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } catch (cause) {
      setError(cause instanceof Error && cause.name === "TimeoutError"
        ? "Analysis took too long. Please try again."
        : cause instanceof Error ? cause.message : "Couldn't analyse this file. Please try another resume.");
    } finally {
      busy.current = false;
      setStatus("");
    }
  }

  return (
    <div className="analyzer-content">
      <form onSubmit={analyze} className="upload-panel" aria-busy={processing}>
        <div className="w-full">
          <h3 className="mb-4 text-xl font-semibold">Your resume</h3>
          <FileUploader file={file} disabled={processing} onFileSelect={selectFile} onError={setError} />
        </div>
        {error && <p role="alert" className="error-message">{error}</p>}
        <button className="primary-button analyze-button" type="submit" disabled={!file || processing}>
          {processing ? status : "Analyse resume"}
        </button>
        <p className="text-center text-sm text-gray-500 w-full" role="status" aria-live="polite">
          {processing ? status : "Your file is read in your browser. Extracted text is sent for analysis and is not saved by this app."}
        </p>
      </form>

      {result && (
        <section className="result-panel" aria-labelledby="feedback-heading">
          <div className="flex flex-wrap justify-between gap-4 items-center">
            <div className="min-w-0">
              <h2 id="feedback-heading" ref={resultHeading} tabIndex={-1} className="text-3xl font-semibold !text-black scroll-mt-6">Your feedback</h2>
              <p className="text-sm text-gray-500 break-all mt-2">{fileName}</p>
            </div>
            <button type="button" className="text-button" onClick={() => {
              selectFile(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}>Analyse another resume</button>
          </div>
          <p className="analysis-note">{result.mode === "ai"
            ? "AI feedback based on your resume text. Scores are guidance, not a prediction of hiring outcomes."
            : "Automated text checks: these scores reflect basic resume conventions, not an AI review or a prediction of hiring outcomes."}</p>
          <div className="results-grid">
            <Summary feedback={result.feedback} />
            <ATS score={result.feedback.ATS.score} suggestions={result.feedback.ATS.tips} />
          </div>
          <Details feedback={result.feedback} />
        </section>
      )}
    </div>
  );
}
