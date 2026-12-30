import { useState } from "react";
import Storico from "./Storico";
import FattureCliente from "./FattureCliente";

// Scheda unica del cliente: Dati (modifica) · Interventi (storico) · Fatture
export default function SchedaCliente({
  cliente,
  tabIniziale = "dati",
  datiContent,
  badgeFatture = 0,
  onClose,
}) {
  const [tab, setTab] = useState(tabIniziale);

  const tabs = [
    { key: "dati", label: "✏️ Dati" },
    { key: "interventi", label: "📋 Interventi" },
    { key: "fatture", label: "🧾 Fatture", badge: badgeFatture },
  ];

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.35)", zIndex: 100,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      <div style={{
        background: "#fff", border: "0.5px solid #e0e0e0", borderRadius: 12,
        width: "100%", maxWidth: 860, margin: "1rem", height: "90vh",
        display: "flex", flexDirection: "column", overflow: "hidden",
        boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
      }}>

        {/* Intestazione */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "1rem 1.5rem 0", flexShrink: 0,
        }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 17, fontWeight: 600, color: "#111", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {cliente?.azienda || "Cliente"}
            </div>
            <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>
              P.IVA {cliente?.piva || "—"}{cliente?.citta ? " · " + cliente.citta : ""}
            </div>
          </div>
          <button
            onClick={onClose}
            title="Chiudi"
            style={{ background: "none", border: "none", fontSize: 26, cursor: "pointer", color: "#aaa", lineHeight: 1, padding: "0 4px" }}
          >
            ×
          </button>
        </div>

        {/* Tab */}
        <div style={{
          display: "flex", gap: 4, padding: "0.75rem 1.5rem 0",
          borderBottom: "0.5px solid #e0e0e0", flexShrink: 0,
        }}>
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: "8px 16px", fontSize: 14, cursor: "pointer", border: "none", background: "none",
                color: tab === t.key ? "#111" : "#888",
                borderBottom: tab === t.key ? "2px solid #111" : "2px solid transparent",
                fontWeight: tab === t.key ? 600 : 400, marginBottom: -1,
                display: "flex", alignItems: "center", gap: 6,
              }}
            >
              {t.label}
              {t.badge > 0 && (
                <span style={{
                  minWidth: 18, height: 18, background: "#185fa5", color: "#fff",
                  fontSize: 11, fontWeight: 600, borderRadius: 99, padding: "0 5px",
                  display: "inline-flex", alignItems: "center", justifyContent: "center",
                }}>
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Contenuto */}
        <div style={{ flex: 1, overflowY: "auto", padding: "1.25rem 1.5rem" }}>
          {tab === "dati" && datiContent}
          {tab === "interventi" && <Storico cliente={cliente} embedded onClose={onClose} />}
          {tab === "fatture" && <FattureCliente cliente={cliente} embedded onClose={onClose} />}
        </div>
      </div>
    </div>
  );
}
