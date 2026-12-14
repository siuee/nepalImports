"use client";

import Link from "next/link";
import { useState } from "react";
import { PRODUCTS } from "@/data/db";

const categories = ["all", ...new Set(PRODUCTS.map(p => p.category))];
export function ProductGridSection() {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const list = PRODUCTS.filter(p => (filter === "all" || p.category === filter) &&
    [p.name, p.nepali].some(name => name.toLowerCase().includes(q.trim().toLowerCase())))
    .sort((a,b) => a.name.localeCompare(b.name, "en"));
  return (
    <section className="section products-section" id="products">
      <div className="section-eyebrow">Research catalog · वस्तु परिचय</div>
      <h2 className="section-title">Explore products</h2>
      <p className="products-live-note">A listing does not establish local suitability, certification or export eligibility.</p>
      <div className="search-wrap">
        <input type="search" className="search-bar" aria-label="Search products" placeholder="Search in English or Nepali"
          value={q} onChange={e => setQ(e.target.value)} />
      </div>
      <div className="product-toolbar">
        <div className="filter-row">
          {categories.map(c => <button type="button" key={c} onClick={() => setFilter(c)}
            className={filter === c ? "filter-btn active" : "filter-btn"} aria-pressed={filter === c}>{c}</button>)}
        </div>
      </div>
      <div className="results-count" role="status">Showing {list.length} of {PRODUCTS.length} profiles</div>
      <div className="product-grid">
        {list.map(p => <Link key={p.slug} href={"/products/" + p.slug} className="product-card-link">
          <article className="product-card">
            <div className="card-header"><span className="card-emoji">{p.emoji}</span>{p.category}</div>
            <div className="card-name">{p.name}</div>
            <div className="card-nepali" lang="ne">{p.nepali}</div>
            <span className="crop-tag">What to verify →</span>
          </article>
        </Link>)}
      </div>
    </section>
  );
}
