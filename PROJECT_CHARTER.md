# Project Charter

## Project Name

**ITU Poultry Surveillance**

Short repository name: `itusurv`

## Purpose

Create an interactive poultry laboratory surveillance dashboard that converts historical laboratory results into clear, presentation-ready intelligence for management, training and technical discussion.

## Primary Audience

- ITU management
- Veterinary officers
- Trainers and lecturers
- Technical staff
- Course participants and invited stakeholders

## Main Objectives

1. Identify positive laboratory findings across available years.
2. Show which pathogens or organisms are detected most frequently.
3. Identify locations and sample points associated with repeated positive findings.
4. Show trends by month, year, pathogen, sample type and location.
5. Highlight recurring hotspots.
6. Present the information in a visually clear format suitable for projector and 60-inch TV display.

## Scope

### Included

- Laboratory records for poultry and related environmental samples.
- Bacteriology.
- Virology.
- Serotyping where available.
- Relevant parasitology or other findings if present.
- Positive detections.
- Supporting negative / tested totals where necessary for valid denominators.
- Historical trend analysis.
- Data normalisation.
- Interactive dashboard filters.
- PWA capabilities.
- GitHub Pages deployment.

### Excluded From Initial MVP

- Clinical diagnosis automation.
- Predictive outbreak modelling.
- Automatic veterinary decision-making.
- Real-time laboratory instrument integration.
- Public case reporting.
- Automatic interpretation of serology without agreed technical rules.
- Editing source laboratory reports.

## Success Criteria

The MVP is successful when:

- data from the agreed source years can be consistently classified;
- positive cases can be traced to their source record;
- every dashboard KPI can be reproduced from the master dataset;
- duplicate laboratory events are controlled;
- recurring locations can be identified;
- the dashboard remains readable on a 1920×1080 projector/TV display;
- filters update all relevant visualisations consistently;
- presentation mode works without clutter;
- the application can be deployed through GitHub Pages.

## Design Principle

The dashboard should feel premium and modern, but clarity has priority over decorative effects.

Animations must support understanding, not distract from the data.

## Scientific Principle

The dashboard reports **laboratory surveillance findings**, not automatic disease diagnoses.

Terms such as `detected`, `isolated`, `positive`, `titre`, `serotype`, and `confirmed` must retain their correct meaning.
