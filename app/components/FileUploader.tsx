"use client";

import { useDropzone } from "react-dropzone";
import { formatSize } from "~/lib/utils";
import { MAX_FILE_SIZE } from "~/lib/resume-text";

interface FileUploaderProps {
  file: File | null;
  disabled: boolean;
  onFileSelect: (file: File | null) => void;
  onError: (message: string) => void;
}

export default function FileUploader({ file, disabled, onFileSelect, onError }: FileUploaderProps) {
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDropAccepted: (files) => onFileSelect(files[0]),
    onDropRejected: (files) => onError(files.some(({ errors }) => errors.some(({ code }) => code === "file-too-large"))
      ? "Please choose a file smaller than 20 MB."
      : "Please choose one PDF or plain text (.txt) resume."),
    multiple: false,
    accept: { "application/pdf": [".pdf"], "text/plain": [".txt"] },
    maxSize: MAX_FILE_SIZE,
    disabled,
  });

  return (
    <div>
      <div {...getRootProps({ className: `resume-dropzone ${isDragActive ? "drag-active" : ""}`, "aria-label": "Upload a PDF or text resume", "aria-disabled": disabled })}>
        <input {...getInputProps({ "aria-label": "Choose your resume" })} />
        <img src="/images/pdf.png" alt="" width={48} height={48} />
        <p className="text-lg font-semibold">{file ? file.name : isDragActive ? "Drop your resume here" : "Drop your resume here, or click to browse"}</p>
        <p className="text-sm text-gray-500">{file ? formatSize(file.size) : "PDF or TXT · up to 20 MB"}</p>
      </div>
      {file && (
        <div className="mt-3 flex justify-end gap-4">
          <button type="button" className="text-button" onClick={open} disabled={disabled}>Change file</button>
          <button type="button" className="text-button" onClick={() => onFileSelect(null)} disabled={disabled}>Remove file</button>
        </div>
      )}
    </div>
  );
}
