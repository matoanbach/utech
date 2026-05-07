import type { Product, ProductSelection, SelectionKey } from "@/lib/types"

export function getOptionsForKey(product: Product, key: SelectionKey): string[] {
  const { attributes } = product

  switch (key) {
    case "wattage":
      return attributes.wattageOptions ?? []
    case "cct":
      return attributes.cctOptions ?? []
    case "beamAngle":
      return attributes.beamAngleOptions ?? []
    case "finish":
      return attributes.finishOptions ?? []
    case "shape":
      return attributes.shapeOptions ?? []
    default:
      return []
  }
}

export function buildInitialSelection(product: Product): ProductSelection {
  const base: ProductSelection = {
    quantity: product.prototypeDefaults.quantity ?? 1,
    wattage: null,
    cct: null,
    beamAngle: null,
    finish: null,
    shape: null
  }

  const selection = { ...base, ...product.prototypeDefaults }

  for (const key of ["wattage", "cct", "beamAngle", "finish", "shape"] as const) {
    const options = getOptionsForKey(product, key)

    if (product.sampling.hiddenSelections.includes(key)) {
      selection[key] = null
      continue
    }

    if (selection[key] && options.includes(selection[key] as string)) {
      continue
    }

    if (options.length === 1) {
      selection[key] = options[0]
      continue
    }

    selection[key] = options[0] ?? null
  }

  return selection
}

export function getVisibleSelectionKeys(product: Product) {
  return ["wattage", "cct", "beamAngle", "finish", "shape"].filter(
    (key): key is SelectionKey => {
      if (product.sampling.hiddenSelections.includes(key as SelectionKey)) {
        return false
      }

      return getOptionsForKey(product, key as SelectionKey).length > 0
    }
  )
}

export function getSelectedLumens(product: Product, selection: ProductSelection) {
  const { lumenOptions = [], wattageOptions = [], cctOptions = [], shapeOptions = [] } = product.attributes

  if (product.slug === "rhythm-surface") {
    const index = wattageOptions.indexOf(selection.wattage ?? "")
    return lumenOptions[index] ?? lumenOptions[0] ?? "See spec sheet"
  }

  if (product.slug === "ufh") {
    const cct = selection.cct ?? ""
    if (cct.toUpperCase().includes("RGB")) {
      return lumenOptions.find((option) => option.toUpperCase().includes("RGB")) ?? lumenOptions[0] ?? "See spec sheet"
    }

    return lumenOptions.find((option) => option.toUpperCase().includes("MONO")) ?? lumenOptions[0] ?? "See spec sheet"
  }

  if (product.slug === "pxl-series") {
    const shapeIndex = shapeOptions.indexOf(selection.shape ?? "")
    if (shapeIndex === 2) {
      return lumenOptions[1] ?? lumenOptions[0] ?? "See spec sheet"
    }

    return lumenOptions[0] ?? "See spec sheet"
  }

  if (product.slug === "terra-igl-7w") {
    return lumenOptions[0] ?? "See spec sheet"
  }

  return lumenOptions[0] ?? "See spec sheet"
}

export function getStableSpecs(product: Product, selection: ProductSelection) {
  return {
    lumens: getSelectedLumens(product, selection),
    cri: product.attributes.cri ?? "See spec sheet",
    rating: product.attributes.rating ?? "See spec sheet",
    warranty: product.attributes.warranty ?? "See spec sheet",
    expectedLife: product.attributes.expectedLife ?? "See spec sheet"
  }
}

export function formatDocuments(product: Product) {
  return Object.entries(product.documents).map(([key, value]) => ({
    label: key,
    url: value
  }))
}
