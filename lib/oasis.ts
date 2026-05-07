import type { OasisFieldRow, Product, ProductSelection } from "@/lib/types"
import { getSelectedLumens } from "@/lib/product-logic"

export function buildOasisRows(product: Product, selection: ProductSelection): OasisFieldRow[] {
  const rows: OasisFieldRow[] = [
    {
      internalField: "id",
      externalField: "catalogNumber",
      value: product.id
    },
    {
      internalField: "name",
      externalField: "description",
      value: product.name
    },
    {
      internalField: "selected.wattage",
      externalField: "watts",
      value: selection.wattage ?? "N/A"
    },
    {
      internalField: "derived.lumens",
      externalField: "lumens",
      value: getSelectedLumens(product, selection)
    },
    {
      internalField: "selected.cct",
      externalField: "colorTemperature",
      value: selection.cct ?? "N/A"
    },
    {
      internalField: "attributes.cri",
      externalField: "cri",
      value: product.attributes.cri ?? "N/A"
    },
    {
      internalField: "selected.beamAngle",
      externalField: "distribution",
      value: selection.beamAngle ?? "N/A"
    },
    {
      internalField: "selected.finish",
      externalField: "finish",
      value: selection.finish ?? "N/A"
    }
  ]

  if (selection.shape) {
    rows.push({
      internalField: "selected.shape",
      externalField: "shape",
      value: selection.shape
    })
  }

  return rows
}

export function buildOasisJson(product: Product, selection: ProductSelection) {
  const rows = buildOasisRows(product, selection)

  return rows.reduce<Record<string, string>>((accumulator, row) => {
    accumulator[row.externalField] = row.value
    return accumulator
  }, { quoteQuantity: String(selection.quantity) })
}
