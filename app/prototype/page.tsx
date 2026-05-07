import { PrototypeShell } from "@/components/prototype-shell"
import { getProducts } from "@/lib/data"

type PrototypePageProps = {
  searchParams: Promise<{
    product?: string | string[]
  }>
}

export default async function PrototypePage({ searchParams }: PrototypePageProps) {
  const products = await getProducts()
  const params = await searchParams
  const initialProductSlug = Array.isArray(params.product) ? params.product[0] : params.product

  return <PrototypeShell products={products} initialProductSlug={initialProductSlug} />
}
