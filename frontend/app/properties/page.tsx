"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface Property {
  id: string;
  raw_address: string;
  area: string;
  power_band: string;
  avg_power_hours: number;
  flood_risk_tag: "none" | "seasonal" | "severe";
  aggregate_score: number | null;
  manager: {
    display_name: string;
    manager_type: string;
    aggregate_conduct_score: number | null;
  } | null;
}

const MOCK: Property[] = [
  {
    id: "1e124b86",
    raw_address: "Block 12 Flat 4, Admiralty Road, Lekki Phase 1",
    area: "Lekki Phase 1, Lagos",
    power_band: "Band A",
    avg_power_hours: 20.5,
    flood_risk_tag: "seasonal",
    aggregate_score: 4.2,
    manager: { display_name: "Adeoluwa & Sons Realty", manager_type: "agency", aggregate_conduct_score: 4.1 },
  },
  {
    id: "2a439c23",
    raw_address: "15 Herbert Macaulay Way, Yaba",
    area: "Yaba, Lagos",
    power_band: "Band C",
    avg_power_hours: 12,
    flood_risk_tag: "none",
    aggregate_score: 3.8,
    manager: { display_name: "Chief Tunde Johnson", manager_type: "landlord", aggregate_conduct_score: 2.5 },
  },
  {
    id: "3d45c612",
    raw_address: "Plot 8B Oba Akran Avenue, Ikeja",
    area: "Ikeja, Lagos",
    power_band: "Band B",
    avg_power_hours: 16.5,
    flood_risk_tag: "severe",
    aggregate_score: 3.5,
    manager: { display_name: "Eko Executive Properties", manager_type: "agent", aggregate_conduct_score: 4.5 },
  },
];

const FLOOD_COLOR: Record<string, string> = {
  none: "var(--success)",
  seasonal: "var(--warning)",
  severe: "var(--danger)",
};

export default function Properties() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(initialSearch);
  const [power, setPower] = useState("any");
  const [flood, setFlood] = useState("any");
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (search) q.append("search", search);
      const res = await fetch(`http://localhost:8001/api/discovery/search/?${q}`);
      if (res.ok) {
        const data = await res.json();
        setProperties(data.length > 0 ? data : applyFilters(MOCK));
      } else {
        setProperties(applyFilters(MOCK));
      }
    } catch {
      setProperties(applyFilters(MOCK));
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (list: Property[]) =>
    list.filter((p) => {
      if (search && !p.raw_address.toLowerCase().includes(search.toLowerCase())) return false;
      if (power !== "any" && p.avg_power_hours < Number(power)) return false;
      if (flood !== "any" && p.flood_risk_tag !== flood) return false;
      return true;
    });

  useEffect(() => { fetchProperties(); }, []);

  const handleFilter = (e: React.FormEvent) => { e.preventDefault(); fetchProperties(); };

  return (
    <main className="container fade-up" style={{ paddingTop: 48, paddingBottom: 80 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 className="text-heading" style={{ marginBottom: 8 }}>Browse Properties</h1>
        <p className="text-body text-muted">Verified reviews from real tenants across Lagos</p>
      </div>

      {/* Search */}
      <form onSubmit={handleFilter}>
        <div style={{ position: "relative", marginBottom: 16 }}>
          <div style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--text-tertiary)", display: "flex" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </div>
          <input
            type="text"
            id="search_input"
            className="input-field"
            placeholder="Search by address, estate, or area..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: "100%", height: 56, paddingLeft: 44, fontSize: 15 }}
          />
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24, alignItems: "center" }}>
          {/* Power filter */}
          {[
            { label: "Any power", value: "any" },
            { label: "≥ 6 hrs", value: "6" },
            { label: "≥ 12 hrs", value: "12" },
            { label: "≥ 18 hrs", value: "18" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setPower(opt.value)}
              className="btn btn-sm"
              style={{
                background: power === opt.value ? "var(--accent)" : "var(--bg-tertiary)",
                color: power === opt.value ? "#fff" : "var(--text-secondary)",
                border: power === opt.value ? "none" : "1px solid var(--border-default)",
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
              {opt.label}
            </button>
          ))}

          <div style={{ width: 1, height: 20, background: "var(--border-default)", margin: "0 4px" }} />

          {/* Flood filter */}
          {[
            { label: "Any flood", value: "any" },
            { label: "None", value: "none" },
            { label: "Seasonal", value: "seasonal" },
            { label: "Severe", value: "severe" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFlood(opt.value)}
              className="btn btn-sm"
              style={{
                background: flood === opt.value ? "var(--accent)" : "var(--bg-tertiary)",
                color: flood === opt.value ? "#fff" : "var(--text-secondary)",
                border: flood === opt.value ? "none" : "1px solid var(--border-default)",
              }}
            >
              {opt.label}
            </button>
          ))}

          <button type="submit" className="btn btn-primary btn-sm" style={{ marginLeft: "auto" }}>
            Apply
          </button>
        </div>
      </form>

      <div className="text-body-sm text-faint" style={{ marginBottom: 24 }}>
        Showing {properties.length} properties in Lagos
      </div>

      {/* Split layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 32, alignItems: "start" }}>
        {/* Property list */}
        <div>
          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: 64 }}>
              <div className="spinner" />
            </div>
          ) : properties.length === 0 ? (
            <div style={{ textAlign: "center", padding: "64px 0" }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 16 }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
              <h3 className="text-subtitle" style={{ marginBottom: 8 }}>No properties found</h3>
              <p className="text-body-sm text-muted" style={{ marginBottom: 24 }}>Try adjusting your search or filters</p>
              <Link href="/submit-review" className="btn btn-primary">Add a Property</Link>
            </div>
          ) : (
            properties.map((p, i) => (
              <div key={p.id}>
                {i > 0 && <div className="divider" />}
                <Link
                  href={`/properties/${p.id}`}
                  style={{
                    display: "block",
                    padding: "24px 0",
                    transition: "all 0.15s ease",
                    transform: hoveredId === p.id ? "translateY(-1px)" : "none",
                  }}
                  onMouseEnter={() => setHoveredId(p.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  {/* Top row */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 17, marginBottom: 2, display: "flex", alignItems: "center", gap: 8 }}>
                        {p.aggregate_score && p.aggregate_score >= 4 && (
                          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--success)", flexShrink: 0 }} />
                        )}
                        {p.raw_address}
                      </div>
                      <div className="text-caption text-faint">{p.area || "Lagos, Nigeria"}</div>
                    </div>
                    {p.aggregate_score && (
                      <div style={{
                        background: "var(--accent-muted)",
                        color: "var(--accent)",
                        padding: "4px 12px",
                        borderRadius: "var(--radius-md)",
                        fontWeight: 800,
                        fontSize: 15,
                        flexShrink: 0,
                      }}>
                        {p.aggregate_score.toFixed(1)}
                      </div>
                    )}
                  </div>

                  {/* Metrics row */}
                  <div style={{ display: "flex", gap: 20, margin: "14px 0", fontSize: 13, color: "var(--text-secondary)" }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                      {p.avg_power_hours} hrs/day
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: FLOOD_COLOR[p.flood_risk_tag] }} />
                      {p.flood_risk_tag === "none" ? "No flood risk" : p.flood_risk_tag.charAt(0).toUpperCase() + p.flood_risk_tag.slice(1) + " flood"}
                    </span>
                    <span>{p.power_band}</span>
                  </div>

                  {/* Manager row */}
                  {p.manager && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                      <span className="text-muted">
                        Managed by <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{p.manager.display_name}</span>
                        <span className="text-faint"> · {p.manager.manager_type}</span>
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--accent)", fontWeight: 500 }}>
                        View
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                      </span>
                    </div>
                  )}
                </Link>
              </div>
            ))
          )}
        </div>

        {/* Map panel */}
        <div
          className="hide-mobile"
          style={{
            position: "sticky",
            top: "calc(var(--header-height) + 24px)",
            background: "var(--bg-secondary)",
            border: "1px solid var(--border-subtle)",
            borderRadius: "var(--radius-lg)",
            height: 520,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            backgroundImage: "radial-gradient(var(--bg-tertiary) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-tertiary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
            <line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>
          </svg>
          <span className="text-body-sm text-faint">Map View — Lagos</span>

          {/* Pin markers */}
          <div style={{ display: "flex", gap: 24, marginTop: 16 }}>
            {properties.slice(0, 3).map((p) => (
              <div key={p.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
                <span className="text-caption text-faint" style={{ fontSize: 10, maxWidth: 80, textAlign: "center" }}>
                  {p.raw_address.split(",")[0]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        @media (max-width: 768px) {
          main > div:last-child {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </main>
  );
}
