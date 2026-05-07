export type SelectionKey = "wattage" | "cct" | "beamAngle" | "finish" | "shape"

export type ResourceLink = {
  label: string
  url: string
  note?: string
}

export type OrderingGuide = {
  summary: string
  steps: string[]
  resources: ResourceLink[]
}

export type SpecContent = {
  dimensionsSummary?: string[]
  productDrawings?: ResourceLink[]
  photometricResources?: ResourceLink[]
  orderingGuide?: OrderingGuide
}

export type ProductIndexEntry = {
  id: string
  slug: string
  name: string
  category: string
  file: string
  samplingStatus: "ready" | "blocked"
}

export type ProductIndex = {
  schemaVersion: number
  generatedAt: string
  licenseNotice: string
  samplingContract: {
    requiredBaseFields: string[]
    requiredSelectionKeys: string[]
    optionalSelectionKeys: string[]
  }
  products: ProductIndexEntry[]
}

export type ProductAttributes = {
  wattageOptions?: string[]
  lumenOptions?: string[]
  cctOptions?: string[]
  beamAngleOptions?: string[]
  finishOptions?: string[]
  shapeOptions?: string[]
  dimmingOptions?: string[]
  certifications?: string[]
  accessories?: string[]
  notes?: string[]
  cri?: string
  r9?: string
  rating?: string
  inputVoltage?: string
  temperatureRating?: string
  expectedLife?: string
  warranty?: string
  construction?: string
  mounting?: string
  dimensions?: string | Record<string, string>
  dimensionsNote?: string
  configurationCount?: number
  pressureCapacity?: string
  maxRunLength?: string
  maxBendDiameter?: string
  cutDistance?: Record<string, string>
  partNumberFamilies?: string[]
  mountingOptions?: string[]
  installationMethodOptions?: string[]
  specialFeatures?: string[]
}

export type ProductSelection = {
  quantity: number
  wattage?: string | null
  cct?: string | null
  beamAngle?: string | null
  finish?: string | null
  shape?: string | null
}

export type ProductSampling = {
  status: "ready" | "blocked"
  requiredSelections: Array<SelectionKey | "quantity">
  optionalSelections: SelectionKey[]
  autoSelectedSelections: SelectionKey[]
  hiddenSelections: SelectionKey[]
  notes?: string[]
}

export type Product = {
  schemaVersion: number
  id: string
  slug: string
  name: string
  series: string
  category: string
  sourcePage: string
  description: string
  heroImage: string
  galleryImages: string[]
  documents: Record<string, string>
  specContent?: SpecContent
  attributes: ProductAttributes
  prototypeDefaults: ProductSelection
  sampling: ProductSampling
}

export type SampleabilityReport = {
  checkedAt: string
  summary: {
    productCount: number
    sampleableCount: number
    status: "pass" | "fail"
  }
  checks: Array<{
    productId: string
    status: "pass" | "fail"
    requiredSelections: Array<SelectionKey | "quantity">
    autoSelectedSelections: SelectionKey[]
    hiddenSelections: SelectionKey[]
    notes: string[]
  }>
}

export type OasisFieldRow = {
  internalField: string
  externalField: string
  value: string
}
