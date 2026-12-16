export default function SectionTitle({ children }: { children: string }) {
  return (
    <h2 className="section-title hand">
      {children}
      <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none">
        <path d="M3 8 C 50 1, 79 6, 120 5 S 180 4, 197 7" />
      </svg>
    </h2>
  );
}
