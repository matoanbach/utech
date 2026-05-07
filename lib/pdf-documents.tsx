import {
  Document,
  Image,
  Link,
  Page,
  StyleSheet,
  Text,
  View
} from "@react-pdf/renderer"

import { formatDocuments, getStableSpecs } from "@/lib/product-logic"
import type { Product, ProductSelection, ResourceLink } from "@/lib/types"
import { titleCase } from "@/lib/utils"

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 10,
    color: "#0f172a",
    backgroundColor: "#ffffff"
  },
  eyebrow: {
    fontSize: 10,
    marginBottom: 8,
    color: "#9a6700",
    textTransform: "uppercase"
  },
  heading: {
    fontSize: 24,
    marginBottom: 8,
    fontWeight: 700
  },
  lead: {
    fontSize: 11,
    lineHeight: 1.5,
    color: "#334155",
    marginBottom: 18
  },
  section: {
    marginTop: 18
  },
  sectionTitle: {
    fontSize: 13,
    marginBottom: 8,
    color: "#111827",
    fontWeight: 700
  },
  cardGrid: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  statCard: {
    width: "48%",
    borderRadius: 8,
    border: "1 solid #dbe3ef",
    padding: 10,
    marginBottom: 8,
    backgroundColor: "#f8fafc"
  },
  statLabel: {
    fontSize: 9,
    color: "#64748b",
    marginBottom: 4,
    textTransform: "uppercase"
  },
  statValue: {
    fontSize: 11,
    fontWeight: 700
  },
  imageWrap: {
    marginTop: 14,
    marginBottom: 8,
    borderRadius: 10,
    overflow: "hidden",
    border: "1 solid #dbe3ef"
  },
  image: {
    width: "100%",
    height: 210,
    objectFit: "cover"
  },
  imageFallback: {
    border: "1 solid #dbe3ef",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#f8fafc",
    marginTop: 14,
    marginBottom: 8
  },
  row: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottom: "1 solid #e2e8f0",
    paddingVertical: 6,
    gap: 12
  },
  rowLabel: {
    width: "38%",
    color: "#475569"
  },
  rowValue: {
    width: "62%",
    fontWeight: 700
  },
  bullet: {
    marginBottom: 4,
    lineHeight: 1.5
  },
  link: {
    color: "#0f766e",
    textDecoration: "none"
  },
  footer: {
    marginTop: 24,
    paddingTop: 10,
    borderTop: "1 solid #e2e8f0",
    fontSize: 9,
    color: "#64748b"
  }
})

function renderList(items: string[] | undefined) {
  if (!items || items.length === 0) {
    return <Text style={styles.bullet}>Not specified in the sample data.</Text>
  }

  return items.map((item) => (
    <Text key={item} style={styles.bullet}>
      • {item}
    </Text>
  ))
}

function renderResourceLinks(items: ResourceLink[] | undefined) {
  if (!items || items.length === 0) {
    return <Text style={styles.bullet}>No structured references were added for this section.</Text>
  }

  return items.map((item) => (
    <View key={`${item.label}-${item.url}`} style={{ marginBottom: 6 }}>
      <Text style={styles.bullet}>
        • {item.label}: <Link src={item.url} style={styles.link}>{item.url}</Link>
      </Text>
      {item.note ? <Text style={{ fontSize: 9, color: "#64748b", marginLeft: 10 }}>{item.note}</Text> : null}
    </View>
  ))
}

function renderDimensions(product: Product) {
  const summary = product.specContent?.dimensionsSummary
  if (summary?.length) {
    return renderList(summary)
  }

  if (typeof product.attributes.dimensions === "string") {
    return <Text style={styles.bullet}>• {product.attributes.dimensions}</Text>
  }

  if (product.attributes.dimensions && typeof product.attributes.dimensions === "object") {
    return Object.entries(product.attributes.dimensions).map(([key, value]) => (
      <Text key={key} style={styles.bullet}>
        • {titleCase(key)}: {value}
      </Text>
    ))
  }

  if (product.attributes.dimensionsNote) {
    return <Text style={styles.bullet}>• {product.attributes.dimensionsNote}</Text>
  }

  return <Text style={styles.bullet}>Dimensions not specified in the sample data.</Text>
}

function buildTechnicalSpecificationRows(product: Product, selection: ProductSelection) {
  const stableSpecs = getStableSpecs(product, selection)

  return [
    ["Lumens", stableSpecs.lumens],
    ["CRI", stableSpecs.cri],
    ["Rating", stableSpecs.rating],
    ["Input Voltage", product.attributes.inputVoltage ?? null],
    ["Dimming", product.attributes.dimmingOptions?.join(" | ") ?? null],
    ["Temperature", product.attributes.temperatureRating ?? null],
    ["Construction", product.attributes.construction ?? null],
    ["Mounting", product.attributes.mounting ?? null],
    ["Expected Life", product.attributes.expectedLife ?? null],
    ["Warranty", product.attributes.warranty ?? null]
  ].filter((row): row is [string, string] => Boolean(row[1]))
}

function getPdfImageUri(url: string) {
  try {
    const parsed = new URL(url)
    return `${parsed.origin}${parsed.pathname}`
  } catch {
    return url.split("?")[0] ?? url
  }
}

function getPdfImageSource(url: string) {
  const uri = getPdfImageUri(url)
  const extension = uri.split(".").pop()?.toLowerCase()

  if (extension === "png" || extension === "jpg" || extension === "jpeg") {
    return {
      uri,
      format: extension === "jpg" ? "jpeg" : extension
    }
  }

  return uri
}

function ProductHero({ product, embedHeroImage }: { product: Product; embedHeroImage: boolean }) {
  if (!embedHeroImage) {
    return (
      <View style={styles.imageFallback}>
        <Text>Hero image reference:</Text>
        <Text style={styles.link}>{product.heroImage}</Text>
      </View>
    )
  }

  return (
    <View style={styles.imageWrap}>
      <Image src={getPdfImageSource(product.heroImage)} style={styles.image} />
    </View>
  )
}

export function SpecSheetDocument({
  product,
  selection,
  embedHeroImage
}: {
  product: Product
  selection: ProductSelection
  embedHeroImage: boolean
}) {
  const documentLinks = formatDocuments(product)
  const stableSpecs = getStableSpecs(product, selection)
  const technicalRows = buildTechnicalSpecificationRows(product, selection)

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.eyebrow}>U Technology Prototype / Full Spec Sheet</Text>
        <Text style={styles.heading}>{product.name}</Text>
        <Text style={styles.lead}>{product.description}</Text>

        <ProductHero product={product} embedHeroImage={embedHeroImage} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Specs</Text>
          <View style={styles.cardGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Category</Text>
              <Text style={styles.statValue}>{titleCase(product.category)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Lumens</Text>
              <Text style={styles.statValue}>{stableSpecs.lumens}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>CRI</Text>
              <Text style={styles.statValue}>{stableSpecs.cri}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Rating</Text>
              <Text style={styles.statValue}>{stableSpecs.rating}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Configuration Context</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Quantity</Text>
            <Text style={styles.rowValue}>{String(selection.quantity)}</Text>
          </View>
          {selection.wattage ? (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Selected Wattage</Text>
              <Text style={styles.rowValue}>{selection.wattage}</Text>
            </View>
          ) : null}
          {selection.cct ? (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Selected CCT</Text>
              <Text style={styles.rowValue}>{selection.cct}</Text>
            </View>
          ) : null}
          {selection.beamAngle ? (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Selected Beam Angle</Text>
              <Text style={styles.rowValue}>{selection.beamAngle}</Text>
            </View>
          ) : null}
          {selection.finish ? (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Selected Finish</Text>
              <Text style={styles.rowValue}>{selection.finish}</Text>
            </View>
          ) : null}
          {selection.shape ? (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Selected Shape</Text>
              <Text style={styles.rowValue}>{selection.shape}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Option Ranges</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Wattage Options</Text>
            <Text style={styles.rowValue}>{(product.attributes.wattageOptions ?? []).join(" | ") || "N/A"}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>CCT Options</Text>
            <Text style={styles.rowValue}>{(product.attributes.cctOptions ?? []).join(" | ") || "N/A"}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Beam Angle Options</Text>
            <Text style={styles.rowValue}>{(product.attributes.beamAngleOptions ?? []).join(" | ") || "N/A"}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Finish Options</Text>
            <Text style={styles.rowValue}>{(product.attributes.finishOptions ?? []).join(" | ") || "N/A"}</Text>
          </View>
          {product.attributes.shapeOptions ? (
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Shape Options</Text>
              <Text style={styles.rowValue}>{product.attributes.shapeOptions.join(" | ")}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dimensions</Text>
          {renderDimensions(product)}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Technical Specifications</Text>
          {technicalRows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowValue}>{value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Product Drawings</Text>
          {renderResourceLinks(product.specContent?.productDrawings)}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photometric Information</Text>
          {renderResourceLinks(product.specContent?.photometricResources)}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ordering Guide</Text>
          {product.specContent?.orderingGuide ? (
            <>
              <Text style={styles.bullet}>• {product.specContent.orderingGuide.summary}</Text>
              {renderList(product.specContent.orderingGuide.steps)}
              {renderResourceLinks(product.specContent.orderingGuide.resources)}
            </>
          ) : (
            <Text style={styles.bullet}>Ordering guidance was not added for this sample product.</Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Certifications & Notes</Text>
          {renderList(product.attributes.certifications)}
          {renderList(product.attributes.notes)}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reference Documents</Text>
          {documentLinks.map((entry) => (
            <Text key={entry.label} style={styles.bullet}>
              • {titleCase(entry.label)}: <Link src={entry.url} style={styles.link}>{entry.url}</Link>
            </Text>
          ))}
        </View>

        <Text style={styles.footer}>
          Generated from local sample data for prototype use only. Source page: {product.sourcePage}
        </Text>
      </Page>
    </Document>
  )
}

export function ApprovalDrawingDocument({
  product,
  selection,
  embedHeroImage
}: {
  product: Product
  selection: ProductSelection
  embedHeroImage: boolean
}) {
  const stableSpecs = getStableSpecs(product, selection)

  const selectedRows = [
    ["Quantity", String(selection.quantity)],
    selection.wattage ? ["Selected Wattage", selection.wattage] : null,
    selection.cct ? ["Selected CCT", selection.cct] : null,
    selection.beamAngle ? ["Selected Beam Angle", selection.beamAngle] : null,
    selection.finish ? ["Selected Finish", selection.finish] : null,
    selection.shape ? ["Selected Shape", selection.shape] : null,
    ["Derived Lumens", stableSpecs.lumens],
    ["CRI", stableSpecs.cri],
    ["Rating", stableSpecs.rating]
  ].filter((row): row is [string, string] => Boolean(row))

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.eyebrow}>U Technology Prototype / Approval Drawing</Text>
        <Text style={styles.heading}>{product.name}</Text>
        <Text style={styles.lead}>Customer-specific configuration preview for quote approval.</Text>

        <ProductHero product={product} embedHeroImage={embedHeroImage} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Selected Configuration</Text>
          {selectedRows.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <Text style={styles.rowLabel}>{label}</Text>
              <Text style={styles.rowValue}>{value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Stable Reference Specs</Text>
          <Text style={styles.bullet}>• Warranty: {stableSpecs.warranty}</Text>
          <Text style={styles.bullet}>• Expected Life: {stableSpecs.expectedLife}</Text>
          <Text style={styles.bullet}>• Source Page: {product.sourcePage}</Text>
        </View>

        <Text style={styles.footer}>
          Mock attachment target: Quote Q-1001. This PDF is generated in-browser for prototype demonstration only.
        </Text>
      </Page>
    </Document>
  )
}
