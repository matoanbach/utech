# PLAN

## Goal

Build a frontend-only prototype for U Technology that demonstrates:
- product selection from local sample data
- full spec sheet PDF generation
- approval drawing PDF generation for selected options
- mock quote attachment feedback
- mock OASIS mapping preview

## Current Repo State

The repo currently contains:
- `u_technology_prototype_summary.md`
- `data/products/index.json`
- `data/products/sampleability-report.json`
- `data/products/rhythm-surface.json`
- `data/products/terra-igl-7w.json`
- `data/products/ufh.json`
- `data/products/pxl-series.json`

There is no app scaffold yet, so implementation will start from a clean frontend setup.

## Recommended Stack

Use:
- `React`
- `TypeScript`
- `Vite`
- `Tailwind CSS`
- `shadcn/ui`
- `@react-pdf/renderer`

Reasoning:
- `Vite` is the fastest path for a polished frontend-only prototype.
- `React + TypeScript` fits the structured product data and PDF composition well.
- `Tailwind + shadcn/ui` gives fast UI assembly without overbuilding.
- `@react-pdf/renderer` is a good fit for generating spec-sheet-style PDFs from structured data.

## App Structure

Use 2 routes:
- `/`
- `/prototype`

### `/`

Landing page to explain:
- the problem U Technology is solving
- what the prototype demonstrates
- the sample product families available
- a CTA to launch the prototype

### `/prototype`

Main working demo page containing:
- product selector
- product overview panel
- configuration form
- generate full spec sheet action
- generate approval drawing action
- mock quote attachment status
- mock OASIS mapping preview

## Data Strategy

Use the existing local JSON files in `data/products/`.

Primary entry point:
- `data/products/index.json`

Per-product records:
- `data/products/*.json`

Use `sampleability-report.json` to drive UI behavior:
- hide selectors when a product does not expose that field
- auto-select fields that only have one valid option
- keep visible selectors for meaningful choices like `shape` on `pxl-series`

## Product Sampling Rules

Initial prototype products:
- `rhythm-surface`
- `terra-igl-7w`
- `ufh`
- `pxl-series`

Sampling behavior:
- `rhythm-surface`: full selector set
- `terra-igl-7w`: hide `finish`, auto-select `wattage`
- `ufh`: hide `finish`, auto-select `wattage` and `beamAngle`
- `pxl-series`: keep `shape` visible because it affects output meaningfully

## Implementation Phases

### Phase 1: Frontend Scaffold

- initialize Vite React TypeScript app
- add Tailwind
- add shadcn/ui
- add app layout and routing
- define shared product TypeScript types based on current JSON shape

### Phase 2: Data Loading Layer

- load `data/products/index.json`
- load per-product JSON records
- build a lightweight data access layer for:
  - list products
  - get product by slug
  - resolve sampling metadata
- validate that all prototype defaults match available option arrays

### Phase 3: Landing Page

- build intro hero section
- explain prototype scope clearly
- show sample product cards
- add CTA to `/prototype`
- keep the design clean and presentation-friendly

### Phase 4: Prototype Workflow Page

- build product selector
- show product image, description, key specs, and source links
- render configuration controls dynamically from product JSON
- respect sampling rules:
  - hidden selectors are not shown
  - single-option selectors are prefilled
- keep state local in React

### Phase 5: PDF Generation

- create 2 PDF templates with `@react-pdf/renderer`
- full spec sheet PDF should include:
  - product identity
  - hero image or image reference
  - technical specs
  - option ranges
  - certifications
  - document metadata
- approval drawing PDF should include:
  - selected configuration only
  - quantity
  - selected wattage
  - selected CCT
  - selected beam angle if applicable
  - selected finish if applicable
  - selected shape if applicable
- trigger browser download on generation

### Phase 6: Mock Workflow Outputs

- after approval drawing generation, show:
  - `Approval drawing attached to quote Q-1001 successfully.`
- render mock OASIS mapping using selected configuration
- use a compact JSON preview or field mapping table

### Phase 7: Polish and Verification

- verify mobile and desktop layout
- verify all 4 products can complete the prototype workflow
- verify PDFs generate for every sample product
- verify hidden/auto-selected controls behave correctly
- check for broken image URLs and malformed document links
- keep copy concise and demo-friendly

## Acceptance Criteria

The prototype is complete when:
- the app has 2 routes: `/` and `/prototype`
- users can choose from the 4 sample products
- selectors render dynamically from local JSON
- full spec sheet PDF download works
- approval drawing PDF download works
- quote attachment success message is shown after approval drawing generation
- OASIS mapping preview updates from the chosen configuration
- products with missing `finishOptions` do not show a broken finish selector
- single-option fields are auto-selected cleanly
- the UI works on both desktop and mobile

## Risks and Constraints

- `ufh` represents a product family/variant group, so the prototype should treat it as a single sample unless variant selection is added later
- remote asset URLs may change or become unavailable
- some source marketing pages and PDFs contain conflicting details, so the current JSON should remain the prototype source of truth
- PDF rendering of remote images may require testing; if remote image embedding is unreliable, fallback behavior should be prepared

## Out of Scope

Do not build:
- backend APIs
- authentication
- database storage
- real ERP integration
- real OASIS integration
- admin tooling
- multi-user workflows

## Deliverables

Implementation should produce:
- frontend app scaffold
- landing page
- prototype page
- reusable product data types
- PDF templates
- dynamic configuration form
- mock quote attachment output
- mock OASIS mapping output

## Assumptions

This plan assumes:
- `Vite` is acceptable instead of `Next.js`
- remote product asset URLs are acceptable for the prototype
- the current JSON dataset is the source of truth for option sampling
- 2 pages are sufficient for the demo
