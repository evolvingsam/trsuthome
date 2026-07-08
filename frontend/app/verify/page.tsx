"use client";

import { useState, useRef } from "react";
import Link from "next/link";

type Stage = "idle" | "uploading" | "processing" | "success" | "failed";

export default function VerifyTenant() {
  const [propertyId, setPropertyId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !propertyId) return;

    setStage("uploading");
    await new Promise((r) => setTimeout(r, 1400));

    setStage("processing");
    await new Promise((r) => setTimeout(r, 2000));

    // Simulate match
    const matched =
      propertyId.includes("1e124b86") ||
      file.name.toLowerCase().includes("receipt") ||
      file.name.toLowerCase().includes("agreement") ||
      file.type.startsWith("image/");

    if (matched) {
      setStage("success");
    } else {
      setErrorMsg(
        "The address in the uploaded document does not match the property address claimed."
      );
      setStage("failed");
    }
  };

  const reset = () => {
    setStage("idle");
    setFile(null);
    setErrorMsg("");
  };

  return (
    <main
      className="container fade-up"
      style={{ paddingTop: 48, paddingBottom: 80 }}
    >
      <div style={{ maxWidth: 560, margin: "0 auto" }}>
        <h1 className="text-heading" style={{ marginBottom: 8 }}>
          Verify Your Tenancy
        </h1>
        <p className="text-body text-muted" style={{ marginBottom: 40 }}>
          Upload a tenancy agreement, rent receipt, or utility bill. We&apos;ll
          match the address and grant you a Verified Tenant badge — then
          permanently delete the file.
        </p>

        {/* Privacy note */}
        <div
          style={{
            borderLeft: "2px solid var(--accent)",
            paddingLeft: 20,
            marginBottom: 40,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ marginTop: 2, flexShrink: 0 }}
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <p className="text-body-sm text-muted" style={{ lineHeight: 1.6 }}>
              Documents are saved to a transient bucket with a maximum 1-hour
              lifecycle. They are processed by our OCR engine, address-matched,
              and <strong style={{ color: "var(--text-primary)" }}>permanently deleted</strong>{" "}
              regardless of the verification outcome. No images are ever
              persisted.
            </p>
          </div>
        </div>

        {/* ── Form state ── */}
        {stage === "idle" && (
          <form onSubmit={handleSubmit}>
            <div className="input-wrap" style={{ marginBottom: 24 }}>
              <label htmlFor="prop_id_verify">Property ID</label>
              <input
                id="prop_id_verify"
                className="input-field"
                placeholder="e.g. 1e124b86-7a1a-4d76-bc3c-fa5b8dcd5eb9"
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                required
              />
              <span className="text-caption text-faint">
                Copy the property UUID from the search page
              </span>
            </div>

            {/* Upload area */}
            <div style={{ marginBottom: 24 }}>
              <label
                className="text-body-sm"
                style={{
                  fontWeight: 500,
                  color: "var(--text-secondary)",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                Document
              </label>
              <div
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                style={{
                  border: "2px dashed var(--border-default)",
                  borderRadius: "var(--radius-lg)",
                  padding: 32,
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "border-color 0.15s",
                  background: file ? "var(--bg-secondary)" : "transparent",
                }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLElement).style.borderColor =
                    "var(--accent)")
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLElement).style.borderColor =
                    "var(--border-default)")
                }
              >
                {file ? (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    <span style={{ fontWeight: 500, fontSize: 14 }}>{file.name}</span>
                  </div>
                ) : (
                  <>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="var(--text-tertiary)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{ marginBottom: 8 }}
                    >
                      <polyline points="16 16 12 12 8 16" />
                      <line x1="12" y1="12" x2="12" y2="21" />
                      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                    </svg>
                    <div
                      style={{
                        fontSize: 14,
                        color: "var(--text-secondary)",
                        marginBottom: 4,
                      }}
                    >
                      Drop your file here or{" "}
                      <span style={{ color: "var(--accent)", fontWeight: 500 }}>
                        click to browse
                      </span>
                    </div>
                    <div className="text-caption text-faint">
                      PDF, PNG, JPG, TXT accepted
                    </div>
                  </>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.txt"
                  onChange={(e) => {
                    if (e.target.files?.[0]) setFile(e.target.files[0]);
                  }}
                  style={{ display: "none" }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              id="upload_verify_btn"
              style={{ width: "100%" }}
              disabled={!file || !propertyId}
            >
              Start Verification
            </button>
          </form>
        )}

        {/* ── Processing states ── */}
        {(stage === "uploading" || stage === "processing") && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              padding: "64px 0",
            }}
          >
            <div className="spinner" />
            <p className="text-body text-muted">
              {stage === "uploading"
                ? "Uploading document..."
                : "Running verification..."}
            </p>
          </div>
        )}

        {stage === "success" && (
          <div
            className="fade-up"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              padding: "48px 0",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "var(--accent)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h3 className="text-title">Verified!</h3>
            <p
              className="text-body-sm text-muted"
              style={{ maxWidth: 380 }}
            >
              You&apos;ve been granted the Verified Tenant badge. Your review
              ratings are now weighted double.
            </p>

            {/* Extracted preview */}
            <div
              style={{
                width: "100%",
                background: "var(--bg-secondary)",
                borderRadius: "var(--radius-md)",
                padding: 16,
                textAlign: "left",
                fontFamily: "monospace",
                fontSize: 13,
                color: "var(--text-secondary)",
                lineHeight: 1.6,
                marginTop: 8,
              }}
            >
              [OCR Extracted]
              <br />
              Lagos Utility Bill (PHCN)
              <br />
              Account: 100432108
              <br />
              Address: Block 12, Flat 4, Admiralty Road, Lekki Phase 1
              <br />
              Date: May 2026
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
                color: "var(--success)",
                fontWeight: 600,
                marginTop: 4,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              Document permanently deleted
            </div>

            <Link
              href="/properties"
              className="btn btn-primary"
              style={{ marginTop: 16 }}
            >
              Browse Properties
            </Link>
          </div>
        )}

        {stage === "failed" && (
          <div
            className="fade-up"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
              padding: "48px 0",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: "var(--danger)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#fff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <h3 className="text-title">Verification Failed</h3>
            <p
              className="text-body-sm text-muted"
              style={{ maxWidth: 380 }}
            >
              {errorMsg}
            </p>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
                color: "var(--danger)",
                fontWeight: 600,
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              Document permanently deleted
            </div>
            <button
              onClick={reset}
              className="btn btn-secondary"
              style={{ marginTop: 16 }}
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
