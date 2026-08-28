# Project Decisions

This file records significant project decisions and the reasons behind them.

---

## D001 — Build a Custom Web/PWA Dashboard

**Decision:** Use a custom web application / PWA.

**Reason:**

The dashboard must be presentation-oriented, highly interactive, visually polished and capable of controlled animation.

A generic BI layout would reduce control over the experience.

**Status:** Accepted.

---

## D002 — Use GitHub Pages

**Decision:** Use GitHub Pages as the initial production host.

**Reason:**

- simple deployment;
- suitable for static frontend;
- no server administration;
- works well with a PWA;
- stable presentation URL.

Planned URL:

`https://itumelaka.github.io/itusurv/`

**Status:** Accepted.

---

## D003 — Repository Name

**Decision:** Repository name is `itusurv`.

**Reason:**

Short, memorable and suitable for a clean GitHub Pages URL.

**Status:** Accepted.

---

## D004 — Presentation-First Design

**Decision:** 16:9 large-screen presentation is the primary UI target.

**Reason:**

The dashboard is intended to be presented using an LCD projector or 60-inch TV.

**Status:** Accepted.

---

## D005 — Visual Direction

**Decision:** Dark navy / teal / emerald premium dashboard.

**Reason:**

The selected preview provided a clear scientific and modern appearance while remaining suitable for large displays.

Amber / orange should be reserved for attention and hotspot states.

**Status:** Accepted.

---

## D006 — Animation Style

**Decision:** Use subtle functional animation.

**Allowed:**

- count-up metrics;
- chart transitions;
- controlled fades;
- selected-state glow.

**Rejected:**

- constant decorative motion;
- excessive gaming-style animation;
- flashing elements.

**Status:** Accepted.

---

## D007 — Data Audit Before KPI Coding

**Decision:** No final KPI logic will be coded before classification and normalisation rules are established.

**Reason:**

Historical lab data contains different test types, serology, repeated reports, serotyping and inconsistent location/sample descriptions.

**Status:** Accepted.

---

## D008 — Separate Serology from Active Detection

**Decision:** Antibody titre / serology records are not automatically classified as active disease-positive cases.

**Reason:**

Serology may indicate immune response or vaccination status rather than direct pathogen detection.

**Status:** Accepted.

---

## D009 — Static JSON for Initial Dashboard

**Decision:** Initial PWA should consume generated static JSON.

**Reason:**

This keeps GitHub Pages deployment simple and avoids premature backend complexity.

Live Google Apps Script/API integration may be added later.

**Status:** Accepted.

---

## D010 — GitHub as Version-Control Source of Truth

**Decision:** Development working folders may be stored in OneDrive, but GitHub remains the source of truth for version history.

**Reason:**

This supports work across multiple computers while preserving proper version control.

**Status:** Accepted.
