"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

/* ── Types ── */
interface Review {
  id: string;
  reviewer_alias: string;
  is_verified: boolean;
  power_hours_reported: number | null;
  flood_tag_reported: string | null;
  rent_amount: number | null;
  agreement_fee_pct: number | null;
  commission_pct: number | null;
  service_charge_amount: number | null;
  conduct_rating: number;
  property_rating: number;
  free_text_review: string | null;
  created_at: string;
}

interface Property {
  id: string;
  raw_address: string;
  latitude: number;
  longitude: number;
  power_band: string;
  avg_power_hours: number | null;
  flood_risk_tag: string;
  aggregate_score: number | null;
  score_frozen: boolean;
  manager: {
    display_name: string;
    manager_type: string;
    aggregate_conduct_score: number | null;
  } | null;
}

/* ── Mock Data ── */
const MOCK_PROP: Property = {
  id: "1e124b86",
  raw_address: "Block 12 Flat 4, Admiralty Road, Lekki Phase 1, Lagos",
  latitude: 6.4312,
  longitude: 3.4355,
  power_band: "Band A",
  avg_power_hours: 20.5,
  flood_risk_tag: "seasonal",
  aggregate_score: 4.25,
  score_frozen: false,
  manager: {
    display_name: "Adeoluwa & Sons Realty",
    manager_type: "agency",
    aggregate_conduct_score: 4.1,
  },
};

const MOCK_REVIEWS: Review[] = [
  {
    id: "rev-1",
    reviewer_alias: "Verified Tenant",
    is_verified: true,
    power_hours_reported: 22,
    flood_tag_reported: "seasonal",
    rent_amount: 3500000,
    agreement_fee_pct: 10,
    commission_pct: 10,
    service_charge_amount: 500000,
    conduct_rating: 4,
    property_rating: 5,
    free_text_review:
      "The property is great. Very clean and has solid Band A power. However during heavy rains in July the entrance to the street gets flooded. You need a high SUV to pass. The management company is fairly responsive but will charge you extra for every small repair.",
    created_at: "2026-06-15T12:00:00Z",
  },
  {
    id: "rev-2",
    reviewer_alias: "SereneExplorer483",
    is_verified: false,
    power_hours_reported: 19,
    flood_tag_reported: "seasonal",
    rent_amount: 3200000,
    agreement_fee_pct: 10,
    commission_pct: 10,
    service_charge_amount: 450000,
    conduct_rating: 4,
    property_rating: 4,
    free_text_review:
      "Good flat, power is reliable but diesel generators are used to back up so expect extra service charge costs. Moving in was expensive because of high agent fees. Landlord conduct is reasonable.",
    created_at: "2026-05-10T10:30:00Z",
  },
];

const AVATAR_COLORS: Record<string, string> = {
  V: "#6366F1",
  S: "#3B82F6",
  A: "#22C55E",
  C: "#F59E0B",
  E: "#8B5CF6",
};

function getAvatarColor(name: string) {
  return AVATAR_COLORS[name[0]?.toUpperCase()] || "#6366F1";
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const FLOOD_BADGE: Record<string, { cls: string; label: string }> = {
  none: { cls: "badge-verified", label: "No flood risk" },
  seasonal: { cls: "badge-warning", label: "Seasonal flood" },
  severe: { cls: "badge-danger", label: "Severe flood" },
};

export default function PropertyDetail() {
  const { id } = useParams();
  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [pRes, rRes] = await Promise.all([
          fetch(`http://localhost:8001/api/properties/${id}/`),
          fetch(`http://localhost:8001/api/reviews/?property=${id}`),
        ]);
        setProperty(pRes.ok ? await pRes.json() : MOCK_PROP);
        const rd = rRes.ok ? await rRes.json() : [];
        setReviews(rd.length > 0 ? rd : MOCK_REVIEWS);
      } catch {
        setProperty(MOCK_PROP);
        setReviews(MOCK_REVIEWS);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <main className="container" style={{ display: "flex", justifyContent: "center", padding: "120px 0" }}>
        <div className="spinner" />
      </main>
    );
  }

  if (!property) {
    return (
      <main className="container" style={{ textAlign: "center", padding: "120px 0" }}>
        <h2 className="text-title" style={{ marginBottom: 16 }}>Property not found</h2>
        <Link href="/properties" className="btn btn-primary">Back to Search</Link>
      </main>
    );
  }

  const fb = FLOOD_BADGE[property.flood_risk_tag] || FLOOD_BADGE["none"];

  return (
    <main className="container fade-up" style={{ paddingTop: 40, paddingBottom: 80 }}>
      {/* Back */}
      <Link
        href="/properties"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          color: "var(--accent)",
          fontSize: 14,
          fontWeight: 500,
          marginBottom: 32,
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
        </svg>
        Back to search
      </Link>

      {/* Header */}
      <h1 className="text-display" style={{ marginBottom: 12, maxWidth: 700 }}>
        {property.raw_address}
      </h1>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 8 }}>
        <span className="text-body-sm text-muted">
          {property.latitude.toFixed(4)}°N, {property.longitude.toFixed(4)}°E
        </span>
        {property.score_frozen && (
          <span className="badge badge-danger">Score under review</span>
        )}
      </div>

      {/* ── Score blocks ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginTop: 48 }}>
        {/* Property score */}
        <div
          style={{
            background: "var(--bg-secondary)",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border-subtle)",
            padding: 32,
          }}
        >
          <div className="text-overline text-faint" style={{ marginBottom: 8 }}>
            Property Score
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: "-1px", marginBottom: 8 }}>
            {property.aggregate_score ? property.aggregate_score.toFixed(2) : "—"}
          </div>
          <div className="stars" style={{ fontSize: 18, marginBottom: 12 }}>
            {"★".repeat(Math.round(Number(property.aggregate_score || 0)))}
            {"☆".repeat(5 - Math.round(Number(property.aggregate_score || 0)))}
          </div>
          <p className="text-body-sm text-faint">Based on tenant reviews</p>
        </div>

        {/* Manager score */}
        <div
          style={{
            background: "var(--bg-secondary)",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border-subtle)",
            padding: 32,
          }}
        >
          <div className="text-overline text-faint" style={{ marginBottom: 8 }}>
            Manager Conduct
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: "-1px", marginBottom: 8 }}>
            {property.manager?.aggregate_conduct_score
              ? Number(property.manager.aggregate_conduct_score).toFixed(2)
              : "—"}
          </div>
          <div className="stars" style={{ fontSize: 18, marginBottom: 12 }}>
            {"★".repeat(Math.round(Number(property.manager?.aggregate_conduct_score || 0)))}
            {"☆".repeat(5 - Math.round(Number(property.manager?.aggregate_conduct_score || 0)))}
          </div>
          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
            {property.manager?.display_name || "Unknown"}
          </div>
          <p className="text-body-sm text-faint">
            {property.manager?.manager_type} · reputation follows across listings
          </p>
        </div>
      </div>

      {/* ── Details strip ── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 32,
          marginTop: 48,
          paddingBottom: 48,
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="metric">
          <span className="metric-label">Power Reliability</span>
          <span className="metric-value" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            {property.avg_power_hours ?? "—"} hrs
          </span>
        </div>
        <div className="metric">
          <span className="metric-label">Power Band</span>
          <span className="metric-value">{property.power_band}</span>
        </div>
        <div className="metric">
          <span className="metric-label">Flood Risk</span>
          <span className={`badge ${fb.cls}`} style={{ marginTop: 4, fontSize: 13 }}>
            {fb.label}
          </span>
        </div>
        <div className="metric">
          <span className="metric-label">Manager Type</span>
          <span className="metric-value" style={{ textTransform: "capitalize", fontSize: 24 }}>
            {property.manager?.manager_type || "—"}
          </span>
        </div>
      </div>

      {/* ── Reviews ── */}
      <div style={{ marginTop: 64 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 40 }}>
          <h2 className="text-title">Tenant Reviews ({reviews.length})</h2>
          <Link href={`/submit-review?property=${property.id}`} className="btn btn-primary btn-sm">
            Write Review
          </Link>
        </div>

        {reviews.map((r, i) => (
          <div key={r.id}>
            {i > 0 && <div className="divider" style={{ margin: "32px 0" }} />}
            <div
              style={{
                paddingLeft: i === 0 ? 20 : 0,
                borderLeft: i === 0 ? "2px solid var(--accent)" : "none",
              }}
            >
              {/* Review header */}
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: getAvatarColor(r.reviewer_alias),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {getInitials(r.reviewer_alias)}
                </div>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14 }}>
                    {r.reviewer_alias}
                    {r.is_verified && <span className="badge badge-verified" style={{ fontSize: 11 }}>Verified</span>}
                  </div>
                  <div className="text-caption text-faint">
                    {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </div>
                </div>
              </div>

              {/* Ratings */}
              <div style={{ display: "flex", gap: 24, marginBottom: 12, fontSize: 13 }}>
                <span className="text-muted">
                  Property{" "}
                  <span className="stars" style={{ fontSize: 13 }}>
                    {"★".repeat(r.property_rating)}{"☆".repeat(5 - r.property_rating)}
                  </span>
                </span>
                <span className="text-muted">
                  Conduct{" "}
                  <span className="stars" style={{ fontSize: 13 }}>
                    {"★".repeat(r.conduct_rating)}{"☆".repeat(5 - r.conduct_rating)}
                  </span>
                </span>
              </div>

              {/* Text */}
              {r.free_text_review && (
                <p style={{ color: "var(--text-primary)", lineHeight: 1.7, maxWidth: 640, marginBottom: 16 }}>
                  {r.free_text_review}
                </p>
              )}

              {/* Financials */}
              {r.rent_amount && (
                <div
                  style={{
                    background: "var(--bg-secondary)",
                    borderRadius: "var(--radius-md)",
                    padding: 20,
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: 16,
                    marginBottom: 12,
                  }}
                >
                  <div>
                    <div className="text-caption text-faint" style={{ marginBottom: 4 }}>Base Rent</div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>₦{r.rent_amount.toLocaleString()}</div>
                  </div>
                  {r.service_charge_amount && (
                    <div>
                      <div className="text-caption text-faint" style={{ marginBottom: 4 }}>Service Charge</div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>₦{r.service_charge_amount.toLocaleString()}</div>
                    </div>
                  )}
                  {r.agreement_fee_pct && (
                    <div>
                      <div className="text-caption text-faint" style={{ marginBottom: 4 }}>Agreement Fee</div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{r.agreement_fee_pct}%</div>
                    </div>
                  )}
                  {r.commission_pct && (
                    <div>
                      <div className="text-caption text-faint" style={{ marginBottom: 4 }}>Commission</div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{r.commission_pct}%</div>
                    </div>
                  )}
                </div>
              )}

              {/* Reported metrics */}
              <div style={{ display: "flex", gap: 24, fontSize: 13, color: "var(--text-secondary)" }}>
                {r.power_hours_reported && (
                  <span>Reported power: <strong style={{ color: "var(--text-primary)" }}>{r.power_hours_reported} hrs/day</strong></span>
                )}
                {r.flood_tag_reported && (
                  <span>Reported flood: <strong style={{ color: "var(--text-primary)" }}>{r.flood_tag_reported}</strong></span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          main > div:nth-child(4) {
            grid-template-columns: 1fr !important;
          }
          main > div:nth-child(5) {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
      `}</style>
    </main>
  );
}
