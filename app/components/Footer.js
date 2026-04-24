import Link from "next/link";

export default function Footer() {
  return (
    <footer
      className="px-10 py-8"
      style={{
        background: "var(--bg-secondary)",
        borderTop: "2px solid var(--border-color)",
      }}
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-[#e8b84b] font-black text-xl tracking-widest uppercase">
          Latina League{" "}
          <span style={{ color: "var(--text-primary)" }}>Baseball</span> of
          Colorado
        </div>

        <ul className="flex gap-6 list-none">
          {["Standings", "Schedule", "Teams"].map((item) => (
            <li key={item}>
              <Link
                href={`/${item.toLowerCase()}`}
                className="text-xs font-semibold tracking-widest uppercase hover:text-[#e8b84b] transition-colors"
                style={{ color: "var(--text-muted)" }}
              >
                {item}
              </Link>
            </li>
          ))}
        </ul>

        <div
          className="text-xs tracking-wide"
          style={{ color: "var(--text-muted)" }}
        >
          © 2025 Latina League Baseball of Colorado · All Rights Reserved
        </div>
      </div>
    </footer>
  );
}
