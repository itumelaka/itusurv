# Data Normalisation

## Purpose

Standardise inconsistent historical wording without losing the original source text.

## Golden Rule

Never overwrite raw values.

Store both:

```text
*_raw
*_normalised
```

## Location Normalisation

Potential variations may refer to the same physical location.

Example:

```text
REBAN C
Reban C
REBAN KOSONG C
REBAN KOSONG C A.KAMPUNG
```

These must be reviewed before deciding whether they represent:

- the same location;
- a parent/child location;
- different operational zones.

## Recommended Location Model

```text
site
facility
building_or_house
zone
sample_point
```

Example:

```text
ITU
└── Ayam Kampung
    └── Reban C
        ├── Lantai
        ├── Drinker
        └── Feeder
```

## Sample Point Normalisation

Example mappings:

```text
LANTAI 1
LANTAI 2
FLOOR SWAB
```

Possible parent:

`LANTAI`

But the raw detail must remain available.

Other expected sample-point groups may include:

- Lantai
- Drinker
- Feeder
- Sangkar
- Troli
- Pintu
- Kipas / fan
- Bekas makanan
- Cloaca
- Organ
- Serum
- Air
- Persekitaran

## Organism Normalisation

Keep scientifically meaningful hierarchy.

Example:

```text
organism_parent = Salmonella
organism_normalised = Salmonella Weltevreden
serotype = Weltevreden
```

Avoid collapsing all Salmonella findings into one label when serotype detail is available.

## Test Category Normalisation

Recommended categories:

- `BACTERIOLOGY`
- `VIROLOGY_MOLECULAR`
- `SEROLOGY`
- `PARASITOLOGY`
- `OTHER`

## Date Normalisation

All analytical dates should use ISO format internally:

`YYYY-MM-DD`

Derived fields:

```text
year
month
quarter
year_month
```

## Duplicate Control

Potential duplicates can arise from:

- duplicate PDF copies;
- repeat uploads;
- serotyping follow-up reports;
- repeat testing;
- resampling;
- spreadsheet duplication.

Duplicates must not be removed automatically.

First determine whether the records represent:

1. true duplicate copy;
2. same event with additional detail;
3. repeat test;
4. new sampling event.

## Mapping Tables

Normalisation decisions should eventually be stored as explicit mapping tables rather than hidden only in code.

Recommended future files:

```text
data/mappings/location-map.json
data/mappings/sample-point-map.json
data/mappings/organism-map.json
```
