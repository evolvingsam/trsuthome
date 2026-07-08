"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function SubmitReview() {
  const searchParams = useSearchParams();
  const propParam = searchParams.get("property") || "";

  const [mode, setMode] = useState<"new" | "existing">(propParam ? "existing" : "new");
  const [propertyId, setPropertyId] = useState(propParam);

  /* New property */
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("6.4312");
  const [lng, setLng] = useState("3.4355");
  const [powerBand, setPowerBand] = useState("Band A");
  const [floodRisk, setFloodRisk] = useState("none");
  const [managerName, setManagerName] = useState("");
  const [managerType, setManagerType] = useState("landlord");
  const [managerPhone, setManagerPhone] = useState("");

  /* Ratings */
  const [propRating, setPropRating] = useState(5);
  const [conductRating, setConductRating] = useState(5);
  const [powerHours, setPowerHours] = useState("20");
  const [reviewFlood, setReviewFlood] = useState("none");

  /* Financials */
  const [rent, setRent] = useState("3000000");
  const [serviceCharge, setServiceCharge] = useState("500000");
  const [agreementFee, setAgreementFee] = useState("10");
  const [commission, setCommission] = useState("10");

  /* Text */
  const [comments, setComments] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1200));
    setSuccess(true);
    setSubmitting(false);
  };

  if (success) {
    return (
      <main className="container fade-up" style={{ paddingTop: 80, paddingBottom: 120, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={{ width: 48, height: 48, borderRadius: "50%", background: "var(--success)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 24 }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h2 className="text-title" style={{ marginBottom: 8 }}>Review submitted successfully</h2>
        <p className="text-body text-muted" style={{ maxWidth: 400, marginBottom: 32 }}>
          Your review is now live and helping fellow tenants make informed decisions. Thank you for contributing to rental transparency in Lagos.
        </p>
        <Link href="/properties" className="btn btn-primary">Browse Properties</Link>
      </main>
    );
  }

  return (
    <main className="container fade-up" style={{ paddingTop: 48, paddingBottom: 80 }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <h1 className="text-heading" style={{ marginBottom: 8 }}>Write a Review</h1>
        <p className="text-body text-muted" style={{ marginBottom: 48 }}>
          Your identity is protected. Reviews appear under a random alias and your phone number is never stored in plaintext.
        </p>

        <form onSubmit={handleSubmit}>
          {/* ── Property Section ── */}
          <div style={{ marginBottom: 48 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
              <button
                type="button"
                className={`btn btn-sm ${mode === "new" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setMode("new")}
              >
                New Property
              </button>
              <button
                type="button"
                className={`btn btn-sm ${mode === "existing" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setMode("existing")}
              >
                Existing Property
              </button>
            </div>

            {mode === "existing" ? (
              <div className="input-wrap">
                <label htmlFor="prop_id">Property ID</label>
                <input id="prop_id" className="input-field" placeholder="e.g. 1e124b86-7a1a-4d76-bc3c-fa5b8dcd5eb9" value={propertyId} onChange={(e) => setPropertyId(e.target.value)} required />
                <span className="text-caption text-faint">Copy the property UUID from the search page</span>
              </div>
            ) : (
              <>
                <div className="input-wrap" style={{ marginBottom: 16 }}>
                  <label htmlFor="addr">Full Address</label>
                  <input id="addr" className="input-field" placeholder="e.g. Plot 15B, Admiralty Road, Lekki Phase 1" value={address} onChange={(e) => setAddress(e.target.value)} required={mode === "new"} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                  <div className="input-wrap">
                    <label htmlFor="lat">Latitude</label>
                    <input id="lat" type="number" step="0.000001" className="input-field" value={lat} onChange={(e) => setLat(e.target.value)} />
                  </div>
                  <div className="input-wrap">
                    <label htmlFor="lng">Longitude</label>
                    <input id="lng" type="number" step="0.000001" className="input-field" value={lng} onChange={(e) => setLng(e.target.value)} />
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                  <div className="input-wrap">
                    <label htmlFor="pband">Power Band</label>
                    <select id="pband" className="input-field" value={powerBand} onChange={(e) => setPowerBand(e.target.value)}>
                      <option>Band A</option><option>Band B</option><option>Band C</option><option>Band D</option><option>Band E</option>
                    </select>
                  </div>
                  <div className="input-wrap">
                    <label htmlFor="frisk">Flood Risk</label>
                    <select id="frisk" className="input-field" value={floodRisk} onChange={(e) => setFloodRisk(e.target.value)}>
                      <option value="none">None</option><option value="seasonal">Seasonal</option><option value="severe">Severe</option>
                    </select>
                  </div>
                </div>

                {/* Manager */}
                <div className="text-overline text-faint" style={{ marginTop: 32, marginBottom: 16 }}>
                  Manager / Landlord
                </div>
                <div className="input-wrap" style={{ marginBottom: 16 }}>
                  <label htmlFor="mname">Name</label>
                  <input id="mname" className="input-field" placeholder="e.g. Adeoluwa & Sons Realty" value={managerName} onChange={(e) => setManagerName(e.target.value)} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div className="input-wrap">
                    <label htmlFor="mtype">Type</label>
                    <select id="mtype" className="input-field" value={managerType} onChange={(e) => setManagerType(e.target.value)}>
                      <option value="landlord">Landlord</option><option value="agent">Agent</option><option value="agency">Agency</option>
                    </select>
                  </div>
                  <div className="input-wrap">
                    <label htmlFor="mphone">Phone</label>
                    <input id="mphone" className="input-field" placeholder="+234 803 123 4567" value={managerPhone} onChange={(e) => setManagerPhone(e.target.value)} />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* ── Ratings ── */}
          <div style={{ marginBottom: 48 }}>
            <div className="text-overline text-faint" style={{ marginBottom: 20 }}>
              Your Review
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 24 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 8 }}>Property Rating</div>
                <StarInput value={propRating} onChange={setPropRating} id="prop_stars" />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 8 }}>Conduct Rating</div>
                <StarInput value={conductRating} onChange={setConductRating} id="conduct_stars" />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="input-wrap">
                <label htmlFor="phrs">Power Hours (daily avg)</label>
                <input id="phrs" type="number" min="0" max="24" className="input-field" value={powerHours} onChange={(e) => setPowerHours(e.target.value)} />
              </div>
              <div className="input-wrap">
                <label htmlFor="rflood">Flood Risk</label>
                <select id="rflood" className="input-field" value={reviewFlood} onChange={(e) => setReviewFlood(e.target.value)}>
                  <option value="none">None</option><option value="seasonal">Seasonal</option><option value="severe">Severe</option>
                </select>
              </div>
            </div>
          </div>

          {/* ── Financials ── */}
          <div style={{ marginBottom: 48 }}>
            <div className="text-overline text-faint" style={{ marginBottom: 20 }}>
              Move-in cost transparency
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="input-wrap">
                <label htmlFor="rent">Rent (₦ / year)</label>
                <input id="rent" type="number" className="input-field" value={rent} onChange={(e) => setRent(e.target.value)} />
              </div>
              <div className="input-wrap">
                <label htmlFor="svc">Service Charge (₦ / year)</label>
                <input id="svc" type="number" className="input-field" value={serviceCharge} onChange={(e) => setServiceCharge(e.target.value)} />
              </div>
              <div className="input-wrap">
                <label htmlFor="agfee">Agreement Fee %</label>
                <input id="agfee" type="number" min="0" max="100" className="input-field" value={agreementFee} onChange={(e) => setAgreementFee(e.target.value)} />
              </div>
              <div className="input-wrap">
                <label htmlFor="comm">Agent Commission %</label>
                <input id="comm" type="number" min="0" max="100" className="input-field" value={commission} onChange={(e) => setCommission(e.target.value)} />
              </div>
            </div>
          </div>

          {/* ── Text ── */}
          <div className="input-wrap" style={{ marginBottom: 32 }}>
            <label htmlFor="review_text">Written Review</label>
            <textarea
              id="review_text"
              className="input-field"
              placeholder="Share details on water quality, security, landlord responsiveness, hidden fees, noise levels..."
              style={{ minHeight: 160 }}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            id="submit_review_btn"
            disabled={submitting}
            style={{ width: "100%" }}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </div>
    </main>
  );
}

/* ── Star input component ── */
function StarInput({ value, onChange, id }: { value: number; onChange: (n: number) => void; id: string }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 4 }} id={id}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          style={{
            background: "none",
            border: "none",
            fontSize: 24,
            cursor: "pointer",
            color: n <= (hover || value) ? "#F59E0B" : "var(--text-tertiary)",
            transition: "color 0.1s, transform 0.1s",
            transform: n <= (hover || value) ? "scale(1.1)" : "scale(1)",
            padding: 0,
            lineHeight: 1,
          }}
        >
          ★
        </button>
      ))}
    </div>
  );
}
