import React from "react";
import type { VentureSim } from "../types";
import { sectorMeta } from "../data/sectorMeta";
import { fmtInt, fmtMoneyM } from "../utils/format";

export function VentureCard({ v, onClose }: { v: VentureSim; onClose: () => void }) {
  return (
    <div className="panel" style={{ maxWidth: 360 }}>
      <div className="panelHeader">
        <h2>Venture</h2>
        <button className="btn" onClick={onClose} aria-label="Close venture card">Close</button>
      </div>
      <div className="panelBody">
        <div style={{ display: "flex", gap: 10 }}>
          <img src={v.image} alt="" width={72} height={72} style={{ borderRadius: 14, border: "1px solid var(--stroke)", objectFit: "cover" }} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.2 }}>{v.name}</div>
            <div className="small">{sectorMeta[v.sector].label} · {v.stage}</div>
            <div className="small">{v.city} · {v.province}</div>
          </div>
        </div>

        <div className="divider" />

        <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.4 }}>{v.narrative}</div>

        <div className="divider" />

        <div className="row">
          <div className="metricCard">
            <div className="k">Scale</div>
            <div className="v">{Math.round(v.scale * 100)}%</div>
          </div>
          <div className="metricCard">
            <div className="k">Investment</div>
            <div className="v">${fmtMoneyM(v.investmentM)}</div>
          </div>
          <div className="metricCard">
            <div className="k">Jobs</div>
            <div className="v">{fmtInt(v.jobs)}</div>
          </div>
          <div className="metricCard">
            <div className="k">Emissions avoided</div>
            <div className="v">{fmtInt(v.emissionsAvoidedKt)} kt/yr</div>
          </div>
        </div>

        {(v.cleanCookingHH || v.evUnits || v.circularityPct) && (
          <>
            <div className="divider" />
            <div className="row">
              {v.cleanCookingHH ? (
                <div className="metricCard">
                  <div className="k">Clean cooking</div>
                  <div className="v">{fmtInt(v.cleanCookingHH)}</div>
                  <div className="small">households</div>
                </div>
              ) : null}
              {v.evUnits ? (
                <div className="metricCard">
                  <div className="k">EV proxy</div>
                  <div className="v">{fmtInt(v.evUnits)}</div>
                  <div className="small">vehicles / units</div>
                </div>
              ) : null}
              {typeof v.circularityPct === "number" ? (
                <div className="metricCard">
                  <div className="k">Circularity</div>
                  <div className="v">{v.circularityPct}%</div>
                  <div className="small">diverted proxy</div>
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
