"use client";

import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { FileText, Loader2, Upload, X } from "lucide-react";
import { uploadApplicationDocument } from "@/actions";

type Uploaded = { url: string; name?: string };

/** Which CV goes with this application: the one on the profile, or a new upload. */
export function useCvChoice() {
  const [mode, setMode] = useState<"profile" | "custom">("profile");
  const [file, setFile] = useState<Uploaded | null>(null);
  const [uploading, setUploading] = useState(false);

  // Only sent when a different CV was chosen and uploaded; otherwise the
  // profile CV is used, exactly as before.
  const resumeUrl = mode === "custom" ? file?.url : undefined;
  const problem =
    mode === "custom" && !file
      ? uploading
        ? "Wait for your CV to finish uploading"
        : "Upload the CV you want to send, or choose the CV on your profile"
      : null;

  return { mode, setMode, file, setFile, uploading, setUploading, resumeUrl, problem };
}

export type CvChoiceState = ReturnType<typeof useCvChoice>;

/**
 * Always shown, always optional. By default the CV on the person's profile is
 * used; they can instead upload a different one for this role.
 */
export function CvChoice({ choice, className = "" }: { choice: CvChoiceState; className?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const { mode, setMode, file, setFile, uploading, setUploading } = choice;

  const pick = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      toast.error("That file is too big. Please use a CV under 5 MB.");
      return;
    }
    setUploading(true);
    try {
      const res = await uploadApplicationDocument({ file: f });
      const data = res?.data as { url?: string; name?: string } | undefined;
      if (data?.url) {
        setFile({ url: data.url, name: data.name ?? f.name });
      } else {
        toast.error(res?.serverError ?? "Could not upload that file. Please try again.");
      }
    } catch {
      toast.error("Could not upload that file. Please try again.");
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <fieldset className={`rounded-lg border border-gray-200 p-3 text-sm ${className}`}>
      <legend className="px-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
        CV for this application (optional)
      </legend>
      <div className="space-y-2">
        <label className="flex cursor-pointer items-start gap-2">
          <input
            type="radio"
            name="cv-choice"
            className="mt-1"
            checked={mode === "profile"}
            onChange={() => setMode("profile")}
          />
          <span>
            <span className="font-medium text-gray-800">Use the CV on my profile</span>
            <span className="block text-xs text-gray-500">The CV you uploaded to your profile will be sent.</span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-2">
          <input
            type="radio"
            name="cv-choice"
            className="mt-1"
            checked={mode === "custom"}
            onChange={() => setMode("custom")}
          />
          <span>
            <span className="font-medium text-gray-800">Upload a different CV for this role</span>
            <span className="block text-xs text-gray-500">
              Handy when you tailor your CV to the job. It is used for this application only and does not
              change your profile.
            </span>
          </span>
        </label>

        {mode === "custom" && (
          <div className="ml-6">
            <input
              ref={input}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(e) => pick(e.target.files?.[0])}
            />
            {file ? (
              <div className="flex items-center justify-between gap-2 rounded-md bg-gray-50 px-3 py-2">
                <span className="flex min-w-0 items-center gap-2 text-gray-700">
                  <FileText size={16} className="shrink-0" />
                  <span className="truncate">{file.name ?? "Your CV"}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="shrink-0 text-gray-400 hover:text-gray-700"
                  aria-label="Remove this CV"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={uploading}
                onClick={() => input.current?.click()}
                className="flex items-center gap-2 rounded-md border border-dashed border-gray-300 px-3 py-2 text-gray-600 hover:bg-gray-50 disabled:opacity-60"
              >
                {uploading ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                {uploading ? "Uploading…" : "Choose a file (PDF or Word, up to 5 MB)"}
              </button>
            )}
          </div>
        )}
      </div>
    </fieldset>
  );
}
