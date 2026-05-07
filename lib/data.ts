import { cache } from "react"
import { readFile } from "node:fs/promises"
import path from "node:path"

import type { Product, ProductIndex, SampleabilityReport } from "@/lib/types"

const productsRoot = path.join(process.cwd(), "data", "products")

async function readJsonFile<T>(filePath: string) {
  const contents = await readFile(filePath, "utf8")
  return JSON.parse(contents) as T
}

export const getProductsIndex = cache(async () => {
  return readJsonFile<ProductIndex>(path.join(productsRoot, "index.json"))
})

export const getSampleabilityReport = cache(async () => {
  return readJsonFile<SampleabilityReport>(path.join(productsRoot, "sampleability-report.json"))
})

export const getProducts = cache(async () => {
  const index = await getProductsIndex()
  const products = await Promise.all(
    index.products.map((entry) => readJsonFile<Product>(path.join(productsRoot, entry.file.replace(/^\.\//, ""))))
  )

  return products
})

export const getProductBySlug = cache(async (slug: string) => {
  const products = await getProducts()
  return products.find((product) => product.slug === slug) ?? null
})
