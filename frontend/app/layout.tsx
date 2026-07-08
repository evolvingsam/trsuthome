import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "./theme-provider";

export const metadata: Metadata = {
  title: "TrustHome — Know Before You Move · Lagos Rental Intelligence",
  description:
    "Power reliability, flood risk, true move-in costs, and landlord conduct — verified by real tenants before you sign.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Prevent flash of wrong theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var t = localStorage.getItem('trusthome-theme');
                  if (t === 'light' || t === 'dark') {
                    document.documentElement.setAttribute('data-theme', t);
                  }
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          {/* ─── Header ─── */}
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 50,
              height: "var(--header-height)",
              background: "var(--header-bg)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
              borderBottom: "1px solid var(--border-subtle)",
            }}
          >
            <div
              className="container"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                height: "100%",
              }}
            >
              {/* Logo */}
              <a
                href="/"
                id="logo_nav"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontWeight: 700,
                  fontSize: 18,
                  letterSpacing: "-0.3px",
                }}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
                TrustHome
              </a>

              {/* Nav */}
              <nav
                className="hide-mobile"
                style={{ display: "flex", alignItems: "center", gap: 32 }}
              >
                {[
                  { href: "/properties", label: "Browse" },
                  { href: "/submit-review", label: "Write Review" },
                  { href: "/verify", label: "Verify" },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    style={{
                      fontSize: 14,
                      fontWeight: 500,
                      color: "var(--text-secondary)",
                      transition: "color 0.15s",
                      padding: "6px 0",
                    }}
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              {/* Right side: toggle + CTA */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <ThemeToggle />
                <a
                  href="/verify"
                  className="btn btn-primary btn-sm"
                  id="login_btn"
                >
                  Get Started
                </a>
              </div>
            </div>
          </header>

          {/* ─── Main ─── */}
          {children}

          {/* ─── Footer ─── */}
          <footer
            style={{
              marginTop: 120,
              borderTop: "1px solid var(--border-subtle)",
              padding: "48px 0",
            }}
          >
            <div
              className="container"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 24,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: 14,
                    color: "var(--text-secondary)",
                  }}
                >
                  TrustHome
                </span>
                <span style={{ fontSize: 13, color: "var(--text-tertiary)" }}>
                  Rental transparency for Lagos tenants.
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 32,
                  fontSize: 13,
                  color: "var(--text-tertiary)",
                }}
              >
                <a href="#" style={{ transition: "color 0.15s" }}>
                  Privacy
                </a>
                <a href="#" style={{ transition: "color 0.15s" }}>
                  Terms
                </a>
                <a href="#" style={{ transition: "color 0.15s" }}>
                  Moderation
                </a>
              </div>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}

/* ── Theme toggle button (client component inlined) ── */
function ThemeToggle() {
  return <ThemeToggleClient />;
}

import dynamic from "next/dynamic";
const ThemeToggleClient = dynamic(() => import("./theme-toggle"), {
  ssr: false,
});
