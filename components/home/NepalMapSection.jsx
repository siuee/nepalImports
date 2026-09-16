"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { NepalMap } from "nepal-district-map";
import { DISTRICTS } from "@/data/db";
import { resolveProductSlugFromCropLabel } from "@/lib/catalog";
import {
  MAP_SHORT_NAMES,
  buildMapData,
  mapNameFromOurId,
  ourDistrictFromMapName,
} from "@/lib/nepalDistrictLookup";

function DistrictLiveWeather({ districtId }) {
  const [state, setState] = useState({ loading: true, data: null, err: null });

  useEffect(() => {
    let cancelled = false;
    setState({ loading: true, data: null, err: null });
    fetch(`/api/live/weather?id=${encodeURIComponent(districtId)}`)
      .then((r) => r.json())
      .then((j) => {
        if (cancelled) return;
        if (j.error) setState({ loading: false, data: null, err: j.message });
        else setState({ loading: false, data: j, err: null });
      })
      .catch(() => {
        if (!cancelled) setState({ loading: false, data: null, err: "Weather unavailable" });
      });
    return () => {
      cancelled = true;
    };
  }, [districtId]);

  if (state.loading) {
    return (
      <div className="district-weather district-weather-loading">
        Live weather (Open-Meteo)…
      </div>
    );
  }
  if (state.err || !state.data) {
    return (
      <div className="district-weather district-weather-error">
        {state.err || "Could not load weather"}
      </div>
    );
  }
  const w = state.data;
  return (
    <div className="district-weather">
      <div className="district-weather-title">Live weather · Open-Meteo</div>
      <div className="district-weather-row">
        <span>{w.temperatureC}°C</span>
        <span>humidity {w.humidity}%</span>
        <span>rain {w.precipitationMm} mm</span>
      </div>
      <div className="district-weather-sub">Updated {w.time} (Asia/Kathmandu)</div>
    </div>
  );
}

const MAP_VIEW_W = 1200;
const MAP_VIEW_H = 800;
const ZOOM_MIN = 1;
const ZOOM_MAX = 4;
const ZOOM_STEP = 0.4;

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function MapLensControls({ zoom, onZoomIn, onZoomOut, onReset }) {
  const atMin = zoom <= ZOOM_MIN + 0.001;
  const atMax = zoom >= ZOOM_MAX - 0.001;
  return (
    <div
      className="map-lens"
      role="group"
      aria-label="Map zoom"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="map-lens-kicker">Lens</div>
      <button
        type="button"
        className="map-lens-btn"
        aria-label="Zoom in"
        disabled={atMax}
        onClick={onZoomIn}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="M16.2 16.2 21 21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M11 8.2v5.6M8.2 11h5.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
      <div className="map-lens-level" aria-live="polite">
        {Math.round(zoom * 100)}%
      </div>
      <button
        type="button"
        className="map-lens-btn"
        aria-label="Zoom out"
        disabled={atMin}
        onClick={onZoomOut}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="M16.2 16.2 21 21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M8.2 11h5.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      </button>
      <button
        type="button"
        className={`map-lens-btn map-lens-reset${atMin ? " is-home" : ""}`}
        aria-label="Reset to full Nepal"
        disabled={atMin}
        onClick={onReset}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M4.8 12a7.2 7.2 0 1 1 2.1 5.1"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M4.6 7.4v4.4H9" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="map-lens-reset-label">Reset</span>
      </button>
    </div>
  );
}

const LEGENDS = {
  opportunity: (
    <>
      <div className="legend-item">
        <div className="legend-dot" style={{ background: "rgba(139,92,246,0.78)" }} />
        High Opportunity
      </div>
      <div className="legend-item">
        <div className="legend-dot" style={{ background: "rgba(139,92,246,0.38)" }} />
        Medium
      </div>
      <div className="legend-item">
        <div className="legend-dot" style={{ background: "rgba(139,92,246,0.14)" }} />
        Lower
      </div>
    </>
  ),
  import: (
    <>
      <div className="legend-item">
        <div className="legend-dot" style={{ background: "rgba(251,113,133,0.78)" }} />
        Heavy Importer
      </div>
      <div className="legend-item">
        <div className="legend-dot" style={{ background: "rgba(251,113,133,0.38)" }} />
        Medium
      </div>
      <div className="legend-item">
        <div className="legend-dot" style={{ background: "rgba(139,92,246,0.16)" }} />
        Low Import
      </div>
    </>
  ),
  food: (
    <>
      <div className="legend-item">
        <div className="legend-dot" style={{ background: "rgba(248,113,113,0.62)" }} />
        Food Deficit
      </div>
      <div className="legend-item">
        <div className="legend-dot" style={{ background: "rgba(251,191,36,0.46)" }} />
        Partial
      </div>
      <div className="legend-item">
        <div className="legend-dot" style={{ background: "rgba(52,211,153,0.48)" }} />
        Sufficient
      </div>
    </>
  ),
};

export function NepalMapSection() {
  const distMap = useMemo(
    () => Object.fromEntries(DISTRICTS.map((d) => [d.id, d])),
    []
  );

  const [mode, setMode] = useState("opportunity");
  const [selectedId, setSelectedId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const viewportRef = useRef(null);
  const dragRef = useRef(null);
  const skipClickRef = useRef(false);

  const selected = selectedId ? distMap[selectedId] : null;
  const mapData = useMemo(() => buildMapData(mode), [mode]);
  const highlighted = selectedId ? [mapNameFromOurId(selectedId)].filter(Boolean) : [];

  const viewW = MAP_VIEW_W / zoom;
  const viewH = MAP_VIEW_H / zoom;
  const viewX = clamp(origin.x, 0, MAP_VIEW_W - viewW);
  const viewY = clamp(origin.y, 0, MAP_VIEW_H - viewH);

  const setView = useCallback((nextZoom, nextOrigin) => {
    const z = clamp(nextZoom, ZOOM_MIN, ZOOM_MAX);
    const w = MAP_VIEW_W / z;
    const h = MAP_VIEW_H / z;
    if (z <= ZOOM_MIN) {
      setZoom(ZOOM_MIN);
      setOrigin({ x: 0, y: 0 });
      return;
    }
    setZoom(z);
    setOrigin({
      x: clamp(nextOrigin.x, 0, MAP_VIEW_W - w),
      y: clamp(nextOrigin.y, 0, MAP_VIEW_H - h),
    });
  }, []);

  const zoomBy = useCallback(
    (delta) => {
      const next = clamp(zoom + delta, ZOOM_MIN, ZOOM_MAX);
      const w = MAP_VIEW_W / next;
      const h = MAP_VIEW_H / next;
      setView(next, { x: viewX + viewW / 2 - w / 2, y: viewY + viewH / 2 - h / 2 });
    },
    [setView, viewH, viewW, viewX, viewY, zoom]
  );

  const resetView = useCallback(() => setView(ZOOM_MIN, { x: 0, y: 0 }), [setView]);

  const onViewportWheel = useCallback(
    (e) => {
      e.preventDefault();
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return;
      const next = clamp(zoom * (e.deltaY < 0 ? 1.14 : 1 / 1.14), ZOOM_MIN, ZOOM_MAX);
      const fx = (e.clientX - rect.left) / rect.width;
      const fy = (e.clientY - rect.top) / rect.height;
      const w = MAP_VIEW_W / next;
      const h = MAP_VIEW_H / next;
      const anchorX = viewX + fx * viewW;
      const anchorY = viewY + fy * viewH;
      setView(next, { x: anchorX - fx * w, y: anchorY - fy * h });
    },
    [setView, viewH, viewW, viewX, viewY, zoom]
  );

  const onViewportPointerDown = useCallback(
    (e) => {
      if (e.button !== 0 || zoom <= ZOOM_MIN) return;
      dragRef.current = {
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        originX: viewX,
        originY: viewY,
        moved: false,
      };
    },
    [viewX, viewY, zoom]
  );

  const onViewportPointerMove = useCallback(
    (e) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (dx * dx + dy * dy < 64) return;
        drag.moved = true;
        skipClickRef.current = true;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }
      setOrigin({
        x: clamp(drag.originX - (dx / rect.width) * viewW, 0, MAP_VIEW_W - viewW),
        y: clamp(drag.originY - (dy / rect.height) * viewH, 0, MAP_VIEW_H - viewH),
      });
    },
    [viewH, viewW]
  );

  const endDrag = useCallback((e) => {
    const drag = dragRef.current;
    if (!drag || (e && drag.pointerId !== e.pointerId)) return;
    if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current = null;
    if (drag.moved) {
      window.setTimeout(() => {
        skipClickRef.current = false;
      }, 0);
    }
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return undefined;
    const onWheel = (e) => onViewportWheel(e);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [onViewportWheel]);

  const onViewportKeyDown = useCallback(
    (e) => {
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        zoomBy(ZOOM_STEP);
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        zoomBy(-ZOOM_STEP);
      } else if (e.key === "0" || e.key === "Escape") {
        e.preventDefault();
        resetView();
      }
    },
    [resetView, zoomBy]
  );

  return (
    <section className="map-section" id="map">
      <div className="section-header fade-in-section visible">
        <div>
          <div className="section-eyebrow">Interactive district map</div>
          <h2 className="section-title">
            All 77 Districts.
            <br />
            Click to <span className="italic">Explore.</span>
          </h2>
        </div>
      </div>
      <div className="map-mode-btns" style={{ marginBottom: 20 }}>
        <button
          type="button"
          className={`map-mode-btn${mode === "opportunity" ? " active" : ""}`}
          onClick={() => setMode("opportunity")}
        >
          Opportunity Score
        </button>
        <button
          type="button"
          className={`map-mode-btn${mode === "import" ? " active" : ""}`}
          onClick={() => setMode("import")}
        >
          Import Drain
        </button>
        <button
          type="button"
          className={`map-mode-btn${mode === "food" ? " active" : ""}`}
          onClick={() => setMode("food")}
        >
          Food Security
        </button>
      </div>
      <div className="map-container">
        <div>
          <div className="map-wrapper">
            <div className="map-hint">
              Zoom to find a district · drag to pan · click for details
            </div>
            <MapLensControls
              zoom={zoom}
              onZoomIn={() => zoomBy(ZOOM_STEP)}
              onZoomOut={() => zoomBy(-ZOOM_STEP)}
              onReset={resetView}
            />
            <div
              className={`nepal-geo-viewport${zoom > 1.01 ? " is-zoomed" : ""}`}
              ref={viewportRef}
              tabIndex={0}
              onPointerDown={onViewportPointerDown}
              onPointerMove={onViewportPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onKeyDown={onViewportKeyDown}
            >
              <NepalMap
                className="nepal-geo-map"
                data={mapData}
                colorMode="flat"
                baseColor="rgba(139,92,246,0.1)"
                strokeColor="rgba(167,139,250,0.38)"
                strokeWidth={Math.max(0.35, 0.7 / Math.sqrt(zoom))}
                hoverColor="#a78bfa"
                highlightColor="#fbbf24"
                highlightedDistricts={highlighted}
                backgroundColor="transparent"
                showLabels
                labelFontSize={7}
                labelColor="rgba(226,224,255,0.78)"
                shortNames={MAP_SHORT_NAMES}
                showTooltip
                tooltipPosition="follow-cursor"
                maxHeight="520px"
                viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
                ariaLabel="Interactive map of Nepal — zoom, pan, then click a district"
                onDistrictClick={(mapName) => {
                  if (skipClickRef.current) return;
                  const d = ourDistrictFromMapName(mapName);
                  if (d) setSelectedId(d.id);
                }}
                renderTooltip={(mapName, row) => {
                const d = ourDistrictFromMapName(mapName) || distMap[row?.ourId];
                if (!d) return <strong>{mapName}</strong>;
                return (
                  <>
                    <div className="tooltip-name">{d.name}</div>
                    <div className="tooltip-row">
                      Import <span>Rs.{d.import}Cr</span>
                    </div>
                    <div className="tooltip-row">
                      Top Crop <span>{d.crops[0]}</span>
                    </div>
                    <div className="tooltip-row">
                      Score <span>{d.score}/100</span>
                    </div>
                  </>
                );
              }}
            />
            </div>
            <div className="map-legend">{LEGENDS[mode]}</div>
          </div>
        </div>
        <div className={`district-panel${selected ? " active" : ""}`}>
          {!selected ? (
            <div className="panel-placeholder">
              <span className="panel-placeholder-icon">Map</span>
              <div
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: 12,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: "var(--t4)",
                }}
              >
                Select a district
                <br />
                जिल्ला छान्ुस्
              </div>
            </div>
          ) : (
            <>
              <div className="district-name">{selected.name}</div>
              <div className="district-province">{selected.province} Province · प्रदेश</div>
              <div className="district-stats-grid">
                <div className="dst">
                  <div className="dst-label">Import Bill/yr</div>
                  <div className="dst-value">Rs.{selected.import} Crore</div>
                </div>
                <div className="dst">
                  <div className="dst-label">Opp. Score</div>
                  <div className="dst-value">{selected.score}/100</div>
                </div>
                <div className="dst">
                  <div className="dst-label">Food Status</div>
                  <div className="dst-value" style={{ fontSize: 13, textTransform: "capitalize" }}>
                    {selected.food}
                  </div>
                </div>
                <div className="dst">
                  <div className="dst-label">Province</div>
                  <div className="dst-value" style={{ fontSize: 13 }}>
                    {selected.province}
                  </div>
                </div>
              </div>
              <DistrictLiveWeather districtId={selected.id} />
              <div className="climate-soil">Climate: {selected.climate}</div>
              <div className="climate-soil">Soil: {selected.soil}</div>
              <div className="narc-soil-link">
                <a href="https://soil.narc.gov.np" target="_blank" rel="noopener noreferrer">
                  NARC digital soil maps (pH, OM, types) →
                </a>
              </div>
              <div className="crops-list-title">
                Top products to grow &amp; export ({selected.crops.length} crops)
              </div>
              <div>
                {selected.crops.map((c) => {
                  const ps = resolveProductSlugFromCropLabel(c);
                  return ps ? (
                    <Link key={c} href={`/products/${ps}`} className="crop-tag">
                      {c}
                    </Link>
                  ) : (
                    <span key={c} className="crop-tag">
                      {c}
                    </span>
                  );
                })}
              </div>
              <div className="district-insight">Insight: {selected.insight}</div>
              <div className="opp-track-wrap">
                <div className="opp-track-label">
                  <span>Opportunity Score — अवसर अंक</span>
                  <span>{selected.score}/100</span>
                </div>
                <div className="opp-track">
                  <div className="opp-fill" style={{ width: `${selected.score}%` }} />
                </div>
              </div>
              <Link href={`/districts/${selected.slug}`} className="view-products-btn">
                Optional: open full page (bookmark / share) →
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
