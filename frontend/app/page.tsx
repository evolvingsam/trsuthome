"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/* ── Animated counter hook ── */
function useCounter(target: number, duration = 1400) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const start = performance.now();
          const step = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setValue(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);
  return { value, ref };
}

const POPULAR = ["Lekki Phase 1", "Yaba", "Ikeja GRA", "Victoria Island", "Surulere", "Ajah"];

export default function Home() {
  const [search, setSearch] = useState("");
  const [focused, setFocused] = useState(false);
  const router = useRouter();

  const c1 = useCounter(5200);
  const c2 = useCounter(1400);
  const c3 = useCounter(94);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/properties?search=${encodeURIComponent(search)}`);
  };

  return (
    <main>
      {/* ════════ HERO ════════ */}
      <section className="container" style={{ paddingTop: 80, paddingBottom: 64 }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 64,
            alignItems: "center",
          }}
        >
          {/* ── Left column ── */}
          <div
            className="fade-up"
            style={{ maxWidth: 600 }}
          >
            {/* Overline */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 24,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "var(--accent)",
                  display: "inline-block",
                }}
              />
              <span className="text-overline text-muted">
                Lagos rental intelligence
              </span>
            </div>

            {/* Headline */}
            <h1 className="text-hero" style={{ marginBottom: 24 }}>
              Know before
              <br />
              <span style={{ color: "var(--text-secondary)", fontWeight: 600 }}>
                you move.
              </span>
            </h1>

            <p
              className="text-body"
              style={{
                color: "var(--text-secondary)",
                maxWidth: 440,
                marginBottom: 40,
                fontSize: 17,
                lineHeight: 1.6,
              }}
            >
              Power reliability, flood risk, true move-in costs, and landlord
              conduct — verified by real tenants before you sign a lease.
            </p>

            {/* Search */}
            <form onSubmit={submit}>
              <div
                style={{
                  position: "relative",
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 18,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-tertiary)",
                    display: "flex",
                  }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </div>
                <input
                  type="text"
                  id="main_search_input"
                  className="input-field"
                  placeholder="Search by address, estate, or area..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  style={{
                    width: "100%",
                    height: 56,
                    paddingLeft: 48,
                    paddingRight: 140,
                    fontSize: 15,
                    borderColor: focused
                      ? "var(--accent)"
                      : "var(--border-default)",
                    boxShadow: focused
                      ? "0 0 0 3px var(--accent-muted)"
                      : "none",
                  }}
                />
                <button
                  type="submit"
                  id="search_btn"
                  className="btn btn-primary"
                  style={{
                    position: "absolute",
                    right: 6,
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                >
                  Search
                </button>
              </div>
            </form>

            {/* Popular searches */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                flexWrap: "wrap",
              }}
            >
              <span
                className="text-caption text-faint"
                style={{ marginRight: 4 }}
              >
                Popular:
              </span>
              {POPULAR.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setSearch(p);
                    router.push(
                      `/properties?search=${encodeURIComponent(p)}`
                    );
                  }}
                  style={{
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border-default)",
                    color: "var(--text-secondary)",
                    padding: "5px 14px",
                    borderRadius: "var(--radius-md)",
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.15s",
                    fontFamily: "inherit",
                  }}
                  onMouseEnter={(e) => {
                    (e.target as HTMLElement).style.background =
                      "var(--bg-tertiary)";
                    (e.target as HTMLElement).style.color =
                      "var(--text-primary)";
                  }}
                  onMouseLeave={(e) => {
                    (e.target as HTMLElement).style.background =
                      "var(--bg-secondary)";
                    (e.target as HTMLElement).style.color =
                      "var(--text-secondary)";
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* ── Right column — floating composition ── */}
          <div
            className="fade-up fade-up-delay-1 hide-mobile"
            style={{
              position: "relative",
              height: 400,
              marginLeft: "auto",
              width: "100%",
              maxWidth: 480,
            }}
          >
            {/* Property preview card */}
            <div
              style={{
                position: "absolute",
                top: 0,
                right: 0,
                width: 320,
                background: "var(--bg-secondary)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: 24,
                boxShadow: "var(--shadow-lg)",
                animation: "float 6s ease-in-out infinite alternate",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 16,
                }}
              >
                <div>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 15,
                      marginBottom: 4,
                    }}
                  >
                    Admiralty Rd, Lekki Phase 1
                  </div>
                  <div className="text-caption text-muted">
                    Lagos, Nigeria
                  </div>
                </div>
                <div
                  style={{
                    background: "var(--accent)",
                    color: "#fff",
                    padding: "6px 12px",
                    borderRadius: "var(--radius-md)",
                    fontWeight: 800,
                    fontSize: 16,
                  }}
                >
                  4.2
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  fontSize: 13,
                  color: "var(--text-secondary)",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                  Band A
                </span>
                <span className="badge badge-verified" style={{ fontSize: 11 }}>
                  No flood risk
                </span>
                <span>20 hrs/day</span>
              </div>
            </div>

            {/* Floating review snippet */}
            <div
              style={{
                position: "absolute",
                bottom: 40,
                left: 0,
                width: 300,
                background: "var(--bg-secondary)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: 20,
                boxShadow: "var(--shadow-md)",
                transform: "rotate(-2deg)",
                animation:
                  "float 6s ease-in-out infinite alternate-reverse",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: "var(--accent)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  AT
                </div>
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    Verified Tenant
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "var(--success)",
                      }}
                    />
                  </div>
                  <div className="text-caption text-faint">Jun 2026</div>
                </div>
              </div>
              <p
                style={{
                  fontSize: 13,
                  color: "var(--text-secondary)",
                  lineHeight: 1.5,
                  marginBottom: 8,
                }}
              >
                &ldquo;Very clean and has solid Band A power. Management is
                responsive but charges extra for repairs.&rdquo;
              </p>
              <div className="stars">★★★★☆</div>
            </div>

            {/* Stats pill */}
            <div
              style={{
                position: "absolute",
                top: 160,
                left: 60,
                background: "var(--bg-secondary)",
                border: "1px solid var(--border-subtle)",
                borderRadius: 100,
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 8,
                boxShadow: "var(--shadow-sm)",
                animation: "float 5s ease-in-out infinite alternate",
                animationDelay: "1s",
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "var(--success)",
                }}
              />
              5,200+ verified reviews
            </div>
          </div>
        </div>

        {/* ── Desktop two-col override ── */}
        <style jsx>{`
          @media (min-width: 769px) {
            section > div:first-child {
              grid-template-columns: 55% 45% !important;
            }
          }
          @keyframes float {
            from { transform: translateY(0px); }
            to { transform: translateY(-6px); }
          }
        `}</style>
      </section>

      {/* ════════ TRUST BAR ════════ */}
      <section
        style={{
          borderTop: "1px solid var(--border-subtle)",
          borderBottom: "1px solid var(--border-subtle)",
          padding: "48px 0",
        }}
      >
        <div
          className="container"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 32,
            textAlign: "center",
          }}
        >
          {[
            { ref: c1.ref, val: c1.value, suffix: "+", label: "Verified Reviews" },
            { ref: c2.ref, val: c2.value, suffix: "+", label: "Lagos Properties" },
            { ref: c3.ref, val: c3.value, suffix: "%", label: "Dedup Accuracy" },
            { ref: null, val: "2 min", suffix: "", label: "Avg Review Time" },
          ].map((s, i) => (
            <div key={i} ref={s.ref as React.Ref<HTMLDivElement>}>
              <div
                style={{
                  fontSize: 36,
                  fontWeight: 800,
                  letterSpacing: "-1px",
                  marginBottom: 4,
                }}
              >
                {typeof s.val === "number"
                  ? s.val.toLocaleString() + s.suffix
                  : s.val}
              </div>
              <div className="text-overline text-faint">{s.label}</div>
            </div>
          ))}
        </div>
        <style jsx>{`
          @media (max-width: 768px) {
            section > div {
              grid-template-columns: repeat(2, 1fr) !important;
            }
          }
        `}</style>
      </section>

      {/* ════════ HOW IT WORKS ════════ */}
      <section className="container" style={{ paddingTop: 120 }}>
        <div className="fade-up" style={{ marginBottom: 56 }}>
          <div
            className="text-overline text-faint"
            style={{ marginBottom: 12 }}
          >
            How it works
          </div>
          <h2 className="text-heading">
            Built for trust,
            <br />
            not for landlords.
          </h2>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 48,
          }}
        >
          {[
            {
              icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              ),
              title: "Deduplication Engine",
              desc: "Every property is geohashed to its precise location. Landlords cannot game the system by listing duplicate addresses.",
            },
            {
              icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              ),
              title: "Anonymous by Default",
              desc: "Your identity is never stored plaintext. Reviews appear under random aliases. Phone numbers are hashed on entry.",
            },
            {
              icon: (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              ),
              title: "Verified Tenant Badges",
              desc: "Upload a tenancy document for OCR matching. Files are processed then permanently deleted — no images persisted.",
            },
          ].map((f, i) => (
            <div
              key={i}
              className={`fade-up fade-up-delay-${i + 1}`}
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "var(--radius-md)",
                  background: "var(--accent-muted)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--accent)",
                }}
              >
                {f.icon}
              </div>
              <h3 className="text-subtitle">{f.title}</h3>
              <p className="text-body text-muted" style={{ lineHeight: 1.6 }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>

        <style jsx>{`
          @media (max-width: 768px) {
            section > div:last-child {
              grid-template-columns: 1fr !important;
              gap: 40px !important;
            }
          }
        `}</style>
      </section>

      {/* ════════ RECENT REVIEWS ════════ */}
      <section className="container" style={{ paddingTop: 120 }}>
        <div style={{ marginBottom: 48 }}>
          <div
            className="text-overline text-faint"
            style={{ marginBottom: 12 }}
          >
            From the community
          </div>
          <h2 className="text-heading">What tenants are saying</h2>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 0,
          }}
        >
          {/* Featured review — left */}
          <div
            style={{
              paddingRight: 48,
              borderRight: "1px solid var(--border-subtle)",
            }}
          >
            <ReviewCard
              initials="AO"
              color="#6366F1"
              alias="Verified Tenant"
              verified
              address="Admiralty Rd, Lekki Phase 1"
              stars={5}
              text="The property is great. Very clean and has solid Band A power. However during the heavy July rains the entrance gets flooded. Management is fairly responsive but charges extra for repairs."
              date="Jun 15, 2026"
              large
            />
          </div>

          {/* Stacked reviews — right */}
          <div style={{ paddingLeft: 48 }}>
            <ReviewCard
              initials="SE"
              color="#3B82F6"
              alias="SereneExplorer483"
              verified={false}
              address="Herbert Macaulay Way, Yaba"
              stars={4}
              text="Good flat, power is reliable but diesel generators add service charge costs. Moving in was expensive."
              date="May 10, 2026"
            />
            <div
              className="divider"
              style={{ margin: "24px 0" }}
            />
            <ReviewCard
              initials="CK"
              color="#22C55E"
              alias="Verified Tenant"
              verified
              address="Oba Akran Ave, Ikeja"
              stars={4}
              text="Decent area, Band B power but the flooding during rainy season is severe. Plan accordingly."
              date="Apr 22, 2026"
            />
          </div>
        </div>

        <style jsx>{`
          @media (max-width: 768px) {
            section > div:last-child {
              grid-template-columns: 1fr !important;
            }
            section > div:last-child > div:first-child {
              padding-right: 0 !important;
              border-right: none !important;
              padding-bottom: 32px !important;
              border-bottom: 1px solid var(--border-subtle) !important;
            }
            section > div:last-child > div:last-child {
              padding-left: 0 !important;
              padding-top: 32px !important;
            }
          }
        `}</style>
      </section>

      {/* ════════ CTA ════════ */}
      <section
        style={{
          marginTop: 120,
          background: "var(--bg-secondary)",
          padding: "80px 0",
        }}
      >
        <div
          className="container"
          style={{
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <h2 className="text-heading">Ready to share your experience?</h2>
          <p
            className="text-body text-muted"
            style={{ maxWidth: 420, marginBottom: 16 }}
          >
            Help fellow tenants make informed decisions. Your review is
            anonymous and protected.
          </p>
          <div style={{ display: "flex", gap: 12 }}>
            <a href="/submit-review" className="btn btn-primary btn-lg">
              Write a Review
            </a>
            <a href="/verify" className="btn btn-secondary btn-lg">
              Verify as Tenant
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

/* ── Review card sub-component ── */
function ReviewCard({
  initials,
  color,
  alias,
  verified,
  address,
  stars,
  text,
  date,
  large,
}: {
  initials: string;
  color: string;
  alias: string;
  verified: boolean;
  address: string;
  stars: number;
  text: string;
  date: string;
  large?: boolean;
}) {
  return (
    <div
      style={{
        padding: "4px 0",
        transition: "background 0.15s",
        cursor: "default",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div
          style={{
            width: large ? 40 : 36,
            height: large ? 40 : 36,
            borderRadius: "50%",
            background: color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontSize: large ? 14 : 12,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {initials}
        </div>
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {alias}
            {verified && (
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "var(--success)",
                  display: "inline-block",
                }}
              />
            )}
          </div>
          <div className="text-caption text-faint">{address}</div>
        </div>
      </div>
      <div className="stars" style={{ marginBottom: 8, fontSize: large ? 16 : 14 }}>
        {"★".repeat(stars)}
        {"★".repeat(5 - stars).replace(/★/g, "☆")}
      </div>
      <p
        className="text-body-sm"
        style={{
          color: "var(--text-secondary)",
          lineHeight: 1.6,
          fontSize: large ? 15 : 14,
        }}
      >
        {text}
      </p>
      <div
        className="text-caption text-faint"
        style={{ marginTop: 8 }}
      >
        {date}
      </div>
    </div>
  );
}
