# U Technology Document Automation Prototype Summary

## 1. Company Context

**Company:** U Technology  
**Website:** https://www.utechnology.ca/

U Technology is a lighting solutions company that provides engineered and customizable lighting products. Their products can include many technical options such as wattage, lumens, color temperature, beam angle, finish, dimensions, and certifications.

Because lighting products are technical and configurable, customers often need documents that clearly show the product details before they approve a quote or order.

---

## 2. What This Project Is

This project is about building an **automated PDF document generation system** for lighting products.

Instead of creating product documents manually, the system should generate PDFs automatically from structured product data.

The PDFs can show:

- Product details
- Product drawings
- Dimensions
- Technical specifications
- Photometric information
- Ordering guide
- Certifications
- Customer-selected product configuration

In simple terms:

> This project is a smart document generator for lighting products.

---

## 3. What the System Does

The system helps a salesperson or company user generate product documents quickly.

A user can:

1. View a lighting product.
2. Generate a full spec sheet PDF.
3. Select product options for a customer quote.
4. Generate an approval drawing PDF showing only the selected options.
5. Simulate attaching the generated PDF to a quote.
6. Preview how product data could be mapped to an external system like OASIS.

---

## 4. Original Project Requirements

### Phase 1: Full Spec Sheet Generator

The system should:

- Analyze industry benchmarks to define standard layout templates.
- Build a robust product data model covering:
  - Lumens
  - Wattage
  - CRI
  - CCT
  - Beam angle
  - Certifications
- Develop a PDF generation engine to populate:
  - Technical drawings
  - Photometric tables
  - Ordering guides

### Phase 2: Approval Drawing Generator & Quoting Integration

The system should:

- Create a second generator mode for **Approval Drawings**.
- Display only the specific product configuration a customer selects.
- Integrate with the quoting website to trigger real-time PDF generation.
- Implement an internal ERP API to automatically upload and attach drawings to quote records.

### Phase 3: Ecosystem Integration

The system should:

- Implement an external API to synchronize documentation for external agencies.
- Map product metadata to OASIS data fields.
- Conduct end-to-end testing of the entire pipeline.
- Deliver comprehensive technical documentation of the system.

---

## 5. Explanation of the Requirements

### Full Spec Sheet Generator

A full spec sheet is a complete product document.

It shows all important product information, such as:

- Product name
- Product image or drawing
- Lumens
- Wattage
- CRI
- CCT
- Beam angle
- Dimensions
- Certifications
- Available options
- Ordering guide

This is like a full technical brochure for the product.

### Approval Drawing Generator

An approval drawing is a customer-specific document.

It only shows the exact product configuration selected by the customer.

For example, if the customer selects:

- 10W
- 3000K
- 40° beam angle
- White finish

Then the approval drawing PDF should show only those selected options.

This document helps the customer confirm:

> Yes, this is the exact product I want.

### Quoting Website Integration

A quoting website is a tool used by salespeople to create price estimates for customers.

In the full system, the quoting website would allow the salesperson to select products and options, then generate the approval drawing automatically.

### ERP Integration

An ERP is the company's internal business system. It may store quotes, customers, orders, and documents.

The full system would automatically upload and attach the generated PDF to the correct quote record.

### OASIS Mapping

OASIS is likely a sales/quoting system used in the lighting industry.

Mapping product metadata to OASIS means converting U Technology's internal product fields into the format OASIS expects.

Example:

| Internal Field | OASIS-style Field |
|---|---|
| Product ID | Catalog Number |
| Product Name | Description |
| Wattage | Watts |
| CCT | Color Temperature |
| Beam Angle | Distribution |
| Lumens | Lumens |
| CRI | CRI |

---

## 6. Goal of the Prototype

The goal of the prototype is to prove the main idea without building the full production system.

For now, the prototype will be **frontend-only**.

That means:

- No backend
- No database
- No real ERP integration
- No real OASIS integration
- No real external API

Instead, everything will happen inside the frontend.

The prototype should demonstrate:

1. Product data stored locally in the frontend.
2. Full spec sheet PDF generation.
3. Approval drawing PDF generation.
4. Customer product option selection.
5. Mock quote attachment.
6. Mock OASIS data mapping.

---

## 7. Frontend-Only Prototype Flow

The prototype user flow is:

1. User opens the prototype website.
2. User sees one sample lighting product.
3. User clicks **Generate Full Spec Sheet**.
4. The frontend generates and downloads a full product PDF.
5. User selects customer-specific options:
   - Quantity
   - Wattage
   - CCT
   - Beam angle
   - Finish
6. User clicks **Generate Approval Drawing**.
7. The frontend generates and downloads a customer-specific PDF.
8. The UI shows a message like:

   > Approval drawing attached to quote Q-1001 successfully.

9. The UI shows a mock OASIS data mapping preview.

---

## 8. Prototype Architecture

```text
React / Next.js Frontend
        ↓
Local Product JSON Data
        ↓
PDF Generator in Browser
        ↓
Download PDF
        ↓
Mock ERP Attachment Message
        ↓
Mock OASIS Mapping Preview
```

---

## 9. Suggested Frontend Tech Stack

Recommended stack:

- **React or Next.js** for the user interface
- **TypeScript** for safer data models
- **Local JSON or TypeScript object** for product data
- **ShadcnUI**
- **@react-pdf/renderer** for PDF generation
- **Tailwind CSS** for styling

Alternative PDF libraries:

- jsPDF
- html2canvas + jsPDF
- pdf-lib

For this prototype, **@react-pdf/renderer** is a good choice because the PDF can be built using React components.

---

## 10. Minimum Prototype Features

The prototype should include:

### Product Data

One sample lighting product with fields like:

- Product ID
- Product name
- Lumens
- Wattage options
- CRI
- CCT options
- Beam angle options
- Finish options
- Certifications
- Dimensions

### Full Spec Sheet PDF

A button that generates a full product PDF showing all product information.

### Approval Drawing PDF

A form where the user selects product options, then generates a PDF showing only the selected configuration.

### Mock ERP Attachment

After generating the approval drawing, the UI shows that the PDF was attached to a quote.

Example:

```text
Approval drawing attached to quote Q-1001 successfully.
```

### Mock OASIS Mapping

The UI shows how the internal product data maps to OASIS-style fields.

Example:

```json
{
  "catalogNumber": "LGD-20",
  "description": "2.0 inch LED Downlight",
  "watts": "10W",
  "lumens": 850,
  "colorTemperature": "3000K",
  "cri": 90,
  "distribution": "40°"
}
```

---

## 11. What Not to Build in the Prototype

To keep the prototype small, do not build:

- Real backend APIs
- Real ERP integration
- Real OASIS integration
- Real database
- Authentication
- Multiple products
- Complex document syncing
- Advanced admin dashboard

These can be added later if the prototype is approved.

---

## 12. Final Summary

This prototype is a small frontend-only demo for U Technology's document automation workflow.

It shows how a salesperson could select a lighting product, generate a full spec sheet, generate a customer-specific approval drawing, simulate attaching it to a quote, and preview how the product data could be mapped to OASIS.

The purpose is to prove the workflow before building a full backend, ERP integration, external API, and production-ready document pipeline.
