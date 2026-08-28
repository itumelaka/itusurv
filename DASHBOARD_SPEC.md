# Dashboard Specification

## Visual Direction

Primary direction selected:

**Dark premium scientific dashboard**

Palette:

- deep navy / charcoal;
- teal;
- emerald;
- cyan accents;
- restrained amber / orange for attention states.

The design must remain calm and readable.

## Display Priority

Primary display target:

**1920×1080, 16:9**

Designed for:

- LCD projector;
- 60-inch TV;
- full-screen browser presentation.

## Typography

Requirements:

- very large title;
- large KPI numbers;
- high contrast;
- avoid small labels;
- avoid dense legends;
- key message should remain understandable from the back of a room.

## Main Header

Working title:

**Dashboard Survelan Kesihatan & Keputusan Makmal Ternakan Poltri ITU**

Possible presentation subtitle:

**Fokus: Sampel Positif, Lokasi Terlibat & Kekerapan Tahunan**

## Core Filters

- Tahun
- Patogen
- Lokasi
- Jenis Sampel
- Ternakan, if supported by source data

All main visualisations should respond consistently to filters.

## View 1 — Executive Overview

Suggested KPI cards:

- Jumlah Sampel Diuji
- Jumlah Positif
- Positive Events
- Lokasi Terlibat
- Patogen Dikesan
- Kadar Positif, only when denominator is valid

Main charts:

- Trend Positif Bulanan
- Patogen Paling Kerap Dikesan
- Jenis Sampel Positif
- Hotspot Berulang

## View 2 — Where Are The Positives?

Focus:

- location;
- facility;
- sample point;
- recurrence.

Visuals:

- ranked hotspot list;
- location × pathogen heatmap;
- sample-point ranking;
- optional facility schematic if source locations can be mapped meaningfully.

## View 3 — What Are We Detecting?

Focus:

- bacteria;
- virus;
- organism;
- serotype;
- test category.

Visuals:

- ranked organisms;
- pathogen-group distribution;
- year comparison;
- serotype detail.

## View 4 — Recurring Hotspots

Focus:

- repeated locations;
- recurring organism-location combinations;
- first and last detection;
- frequency by year.

Potential hotspot card:

```text
REBAN C
Detected in: 2024, 2025, 2026
Primary finding: Salmonella spp.
Most common sample point: Lantai
Positive events: 8
```

Only display statements supported by audited data.

## Animation Principles

Allowed:

- KPI count-up;
- chart draw-in;
- soft fade / slide transitions;
- filter transitions;
- restrained glow on selected elements;
- animated emphasis when a hotspot is selected.

Avoid:

- constant decorative movement;
- flashing;
- excessive particle effects;
- rapid transitions;
- animations that reduce projector readability.

## Presentation Mode

Presentation mode should:

- maximise content area;
- hide non-essential navigation;
- increase spacing;
- enlarge chart labels where practical;
- allow easy next/previous view navigation;
- support browser full-screen.

## Data Timestamp

Always show a clear data freshness label such as:

`Data dikemas kini: 28 Ogos 2026`

The date must come from dataset metadata rather than hard-coded UI text.
