# Data Model

## Core Principle

One analytical row should represent one interpretable laboratory sample result or finding.

Raw source records must remain traceable.

## Proposed Master Dataset Fields

| Field | Description |
|---|---|
| `record_id` | Unique analytical record ID |
| `year` | Calendar year |
| `sample_date` | Date sample was collected |
| `result_date` | Date laboratory result was issued |
| `lab_ref` | Laboratory reference / MVZT number |
| `source_file` | Source report file name |
| `source_url` | Source report link if retained internally |
| `animal_type` | Poultry / animal category |
| `breed_or_group` | Breed, flock or group where available |
| `location_raw` | Original location text |
| `location_normalised` | Standardised location |
| `sample_type_raw` | Original sample description |
| `sample_type_normalised` | Standardised sample type |
| `sample_point_raw` | Original sample point |
| `sample_point_normalised` | Standardised sampling point |
| `test_category` | Bacteriology / Virology / Serology / Other |
| `test_name` | Name of laboratory test |
| `organism_raw` | Original organism/findings text |
| `organism_normalised` | Standardised organism |
| `pathogen_group` | Bacteria / Virus / Parasite / Other |
| `serotype` | Serotype if available |
| `result_raw` | Original reported result |
| `classification` | Positive / Negative / Serology / Ambiguous / Not Applicable |
| `positive_flag` | Boolean used only when classification supports it |
| `quantity` | Number of samples represented by the row where valid |
| `remarks` | Notes |
| `positive_event_id` | Grouping identifier for one positive laboratory event |
| `recurrence_key` | Key for hotspot recurrence analysis |
| `audit_status` | Reviewed / Pending / Needs Clarification |

## Event vs Sample

A major rule:

**One laboratory report is not automatically one positive sample, and multiple positive samples are not automatically multiple independent events.**

The dashboard should be able to report at least:

- positive samples;
- positive laboratory events;
- positive locations.

## Recommended Derived Fields

```text
month
quarter
year_month
organism_parent
serotype_present
location_group
sample_point_group
positive_event_count
location_recurrence_count
first_detection_date
last_detection_date
```

## Example Hierarchy

```text
Bacteria
└── Salmonella
    ├── Salmonella spp.
    ├── Salmonella Weltevreden
    └── Salmonella Paratyphi B
```

## Traceability Requirement

Every processed dashboard record must retain enough source information to identify the original spreadsheet row or laboratory report.

## Public Dashboard Data

Public-facing JSON should exclude data that is not necessary for analysis.

Recommended public fields:

- date / month / year;
- normalised location;
- sample category;
- organism / pathogen group;
- classification;
- counts;
- aggregated recurrence metrics.

Do not expose personal information unless explicitly required and approved.
