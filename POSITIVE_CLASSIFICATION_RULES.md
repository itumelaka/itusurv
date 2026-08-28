# Positive Classification Rules

## Purpose

Define how laboratory findings are classified before they are included in positive-case statistics.

These rules are provisional until the complete source audit is finished.

## Classification Values

Use one of:

- `POSITIVE`
- `NEGATIVE`
- `SEROLOGY`
- `AMBIGUOUS`
- `NOT_APPLICABLE`
- `PENDING_REVIEW`

## General Rule

A result may be classified as `POSITIVE` only when the source report explicitly supports detection, isolation, identification or another technically valid positive finding.

## Bacteriology

Usually eligible for `POSITIVE` when the report clearly states:

- organism isolated;
- organism detected;
- culture positive;
- confirmed bacterial identification;
- named organism / serotype returned as a positive laboratory finding.

Examples:

```text
Salmonella spp. isolated
Escherichia coli detected
Salmonella Weltevreden identified
```

## Virology / Molecular Detection

Usually eligible for `POSITIVE` when the report clearly states:

- PCR positive;
- RT-PCR positive;
- virus detected;
- antigen detected;
- confirmed positive result.

The exact wording and test method should remain available in the source record.

## Serology / Antibody Titres

Serology must **not** automatically be counted as disease-positive.

Examples include:

- HI titre;
- GMT;
- antibody level;
- post-vaccination antibody response.

These records should normally use:

`SEROLOGY`

unless an agreed technical rule explicitly defines how they should be interpreted.

## AI / ND Special Handling

AI and ND antibody titres may represent immune response rather than active infection.

Therefore:

- titre value alone ≠ positive disease case;
- serology should be analysed separately from pathogen detection;
- active detection and antibody surveillance must not be mixed in one KPI without clear labels.

## Serotyping

Serotyping is usually treated as additional characterisation of an already isolated/detected organism.

Example:

```text
Initial finding: Salmonella spp.
Serotyping result: Salmonella Weltevreden
```

This should generally remain one event with enhanced organism detail, not two unrelated positive events.

## Ambiguous Wording

Use `AMBIGUOUS` or `PENDING_REVIEW` for wording such as:

- suspected;
- inconclusive;
- weak reaction;
- doubtful;
- borderline;
- result requiring repeat test;
- unclear handwritten or scanned text.

## Negative Results

Clear negative findings should be classified as `NEGATIVE`.

Negative results may still be retained where required for:

- positivity rate denominators;
- trend comparison;
- test volume.

## Dashboard KPI Rule

A KPI labelled **Positive** must only use records whose final audited classification is `POSITIVE`.

## Audit Principle

When uncertain, do not guess.

The original report must be rechecked and the decision documented.
