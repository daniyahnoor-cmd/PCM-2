import React, { useMemo } from "react";
import type { SimOutput } from "../types";
import { fmtInt, fmtMoneyM, fmtMt, fmtPct } from "../utils/format";
import { Sparkline } from "./Sparkline";

export function MetricsPanel({ sim }: { sim: SimOutput }) {
  const m = sim.metrics;

  const cards = useMemo(
    () => [
      { k: "Active ventures", v: fmtInt(m.activeVentures), s: <Sparkline series={sim.sparklines.jobs} valueYear={m.year} /> },
      { k: "Investment mobilized", v: `$${fmtMoneyM(m.investmentMobilizedM)}`, s: <Sparkline series={sim.sparklines.investment} valueYear={m.year} /> },
      { k: "Emissions avoided", v: fmtMt(m.emissionsAvoidedMt), s: <Sparkline series={sim.sparklines.emissions} valueYear={m.year} /> },
      { k: "Efficiency index", v: fmtInt(m.energyEfficiencyIndex), s: <Sparkline series={sim.sparklines.efficiency} valueYear={m.year} /> },
      { k: "Green jobs (cum.)", v: fmtInt(m.greenJobsCumulative), s: <div className="small">+{fmtInt(m.greenJobsThisYear)} this year</div> },
      { k: "Clean cooking (HH)", v: fmtInt(m.cleanCookingHouseholds), s: <div className="small">Households</div> },
      { k: "EV proxy", v: fmtInt(m.evAdoptionProxy), s: <div className="small">Vehicles / units</div> },
      { k: "Circularity rate", v: fmtPct(m.circularityRatePct), s: <div className="small">Waste diverted proxy</div> }
    ],
    [m, sim.sparklines]
  );

  return (
    <div className="panel">
      <div className="panelHeader">
        <h2>Metrics · {m.year}</h2>
      </div>
      <div className="panelBody">
        <div className="metricGrid">
          {cards.map((c) => (
            <div key={c.k} className="metricCard">
              <div className="k">{c.k}</div>
              <div className="v">{c.v}</div>
              <div className="s">{c.s}</div>
            </div>
          ))}
        </div>

        <div className="divider" />

        <div className="small">
          These numbers are simulated placeholders for storytelling (not real-world measurements).
        </div>
      </div>
    </div>
  );
}
