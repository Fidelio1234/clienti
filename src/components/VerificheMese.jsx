import { useState, useMemo } from "react";

const MESI = [
  "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];

// "2027-01-15" (o ISO con orario) -> Date locale a mezzanotte
export function toLocalDate(iso) {
  if (!iso) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// Giorni da oggi alla scadenza (negativo = già scaduta)
export function giorniAllaScadenza(iso) {
  const d = toLocalDate(iso);
  if (!d) return null;
  const now = new Date();
  const oggi = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((d - oggi) / 86400000);
}

function fmtData(d) {
  return d.toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" });
}

// Badge colorato: rosso = scaduta, arancione = entro 30 giorni, verde = ok
export function BadgeScadenza({ iso }) {
  const g = giorniAllaScadenza(iso);
  if (g === null) return <span style={{ color: "#ccc" }}>—</span>;

  let colori, testo;
  if (g < 0) {
    colori = { bg: "#fff0f0", col: "#e24b4a", bd: "#f7c1c1" };
    testo = `scaduta da ${-g} gg`;
  } else if (g === 0) {
    colori = { bg: "#fff0f0", col: "#e24b4a", bd: "#f7c1c1" };
    testo = "scade oggi";
  } else if (g <= 30) {
    colori = { bg: "#fff6e5", col: "#b26a00", bd: "#f5d9a6" };
    testo = `tra ${g} gg`;
  } else {
    colori = { bg: "#e6f7f1", col: "#1d9e75", bd: "#a3e4ce" };
    testo = `tra ${g} gg`;
  }

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 500, color: "#111" }}>{fmtData(toLocalDate(iso))}</div>
      <span style={{
        display: "inline-block", marginTop: 3, fontSize: 11, padding: "1px 8px", borderRadius: 99,
        background: colori.bg, color: colori.col, border: `0.5px solid ${colori.bd}`, fontWeight: 500,
      }}>
        {testo}
      </span>
    </div>
  );
}

function RigaVerifica({ x, onApriScheda, onModulo }) {
  const c = x.cliente;
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12, padding: "8px 12px",
      border: "0.5px solid #e8e8e8", borderRadius: 8, background: "#fff", flexWrap: "wrap",
    }}>
      <div style={{ flex: 1, minWidth: 180 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#111" }}>{c.azienda}</div>
        <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>
          {[c.citta, c.modello].filter(Boolean).join(" · ") || "—"}
        </div>
      </div>
      <div style={{ minWidth: 110 }}>
        <BadgeScadenza iso={x.iso} />
      </div>
      <div style={{ display: "flex", gap: 6 }}>
        <button
          onClick={() => onApriScheda(c)}
          style={{ padding: "5px 10px", borderRadius: 8, fontSize: 12, cursor: "pointer", background: "#111", color: "#fff", border: "none", fontWeight: 500 }}
        >
          Apri scheda
        </button>
        <button
          onClick={() => onModulo(c)}
          style={{ padding: "5px 10px", borderRadius: 8, fontSize: 12, cursor: "pointer", background: "transparent", color: "#185fa5", border: "0.5px solid #b5d4f4", fontWeight: 500 }}
        >
          📄 Modulo
        </button>
      </div>
    </div>
  );
}

// Pannello "Verifiche del mese": clienti la cui ultima Scadenza VP cade nel mese scelto
export default function VerificheMese({ clienti, scadenze, onApriScheda, onModulo }) {
  const oggi = new Date();
  const [aperto, setAperto] = useState(true);
  const [mostraArretrati, setMostraArretrati] = useState(false);
  const [mese, setMese] = useState(oggi.getMonth());
  const [anno, setAnno] = useState(oggi.getFullYear());

  const elenco = useMemo(
    () =>
      clienti
        .filter((c) => scadenze[c.piva])
        .map((c) => ({ cliente: c, iso: scadenze[c.piva], d: toLocalDate(scadenze[c.piva]) }))
        .filter((x) => x.d),
    [clienti, scadenze]
  );

  const inizioMese = new Date(anno, mese, 1);
  const inizioSuccessivo = new Date(anno, mese + 1, 1);
  const delMese = elenco.filter((x) => x.d >= inizioMese && x.d < inizioSuccessivo).sort((a, b) => a.d - b.d);
  const arretrati = elenco.filter((x) => x.d < inizioMese).sort((a, b) => b.d - a.d);

  function cambiaMese(delta) {
    const nuovo = new Date(anno, mese + delta, 1);
    setMese(nuovo.getMonth());
    setAnno(nuovo.getFullYear());
  }

  const btnNav = { width: 28, height: 28, borderRadius: 8, border: "0.5px solid #ccc", background: "#fff", cursor: "pointer", fontSize: 14, color: "#555" };

  return (
    <div style={{ border: "0.5px solid #e0e0e0", borderRadius: 12, background: "#fafafa", marginBottom: "1.25rem", overflow: "hidden" }}>
      {/* Intestazione */}
      <div
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", gap: 8, flexWrap: "wrap", cursor: "pointer" }}
        onClick={() => setAperto((v) => !v)}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontSize: 15, fontWeight: 600 }}>🔔 Verifiche del mese</span>
          <span style={{ fontSize: 12, background: "#fff6e5", color: "#b26a00", border: "0.5px solid #f5d9a6", borderRadius: 99, padding: "1px 10px", fontWeight: 500 }}>
            {delMese.length} in {MESI[mese].toLowerCase()}
          </span>
          {arretrati.length > 0 && (
            <span style={{ fontSize: 12, background: "#fff0f0", color: "#e24b4a", border: "0.5px solid #f7c1c1", borderRadius: 99, padding: "1px 10px", fontWeight: 500 }}>
              {arretrati.length} scadute
            </span>
          )}
        </div>
        <span style={{ fontSize: 16, color: "#aaa", transform: aperto ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>▾</span>
      </div>

      {aperto && (
        <div style={{ padding: "0 14px 14px" }}>
          {/* Selettore mese */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <button onClick={() => cambiaMese(-1)} style={btnNav} title="Mese precedente">‹</button>
            <div style={{ minWidth: 130, textAlign: "center", fontSize: 14, fontWeight: 600 }}>{MESI[mese]} {anno}</div>
            <button onClick={() => cambiaMese(1)} style={btnNav} title="Mese successivo">›</button>
            {(mese !== oggi.getMonth() || anno !== oggi.getFullYear()) && (
              <button
                onClick={() => { setMese(oggi.getMonth()); setAnno(oggi.getFullYear()); }}
                style={{ ...btnNav, width: "auto", padding: "0 10px", fontSize: 12 }}
              >
                Mese corrente
              </button>
            )}
          </div>

          {/* Verifiche del mese */}
          {delMese.length === 0 ? (
            <div style={{ fontSize: 13, color: "#aaa", padding: "10px 0" }}>
              Nessuna verifica in scadenza a {MESI[mese].toLowerCase()} {anno}.
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {delMese.map((x) => (
                <RigaVerifica key={x.cliente.id || x.cliente.piva} x={x} onApriScheda={onApriScheda} onModulo={onModulo} />
              ))}
            </div>
          )}

          {/* Scadute da rinnovare */}
          {arretrati.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <button
                onClick={() => setMostraArretrati((v) => !v)}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: 12, color: "#e24b4a", fontWeight: 500, padding: 0 }}
              >
                {mostraArretrati ? "▾" : "▸"} Scadute prima di {MESI[mese].toLowerCase()} ({arretrati.length})
              </button>
              {mostraArretrati && (
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                  {arretrati.map((x) => (
                    <RigaVerifica key={x.cliente.id || x.cliente.piva} x={x} onApriScheda={onApriScheda} onModulo={onModulo} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
