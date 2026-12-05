/** Shown just above the Apply button, so people prepare before they apply. */
export function ApplyNotice({ className = "" }: { className?: string }) {
  return (
    <p
      className={`rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900 ${className}`}
    >
      <span className="font-semibold">Before you apply:</span> Remember to tailor your CV to this
      role and upload it to your profile before applying, and keep your profile updated.
    </p>
  );
}
