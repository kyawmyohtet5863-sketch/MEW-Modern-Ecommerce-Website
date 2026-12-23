/** The M has ears, the E is whiskers, and the W is the M turned over. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 108 36" className={className} role="img" aria-label="MEW" fill="none" stroke="currentColor" strokeWidth="6.5" strokeLinejoin="miter" strokeMiterlimit="6">
      <path d="M4 34V8l13 13L30 8v26" />
      <path d="M42 11.5h24M42 21h24M42 30.5h24" />
      <path d="M78 6v26l13-13 13 13V6" />
    </svg>
  );
}
