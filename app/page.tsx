import Link from "next/link"
import { ArrowRight, FileStack, Lightbulb, Workflow } from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getProducts } from "@/lib/data"
import { titleCase } from "@/lib/utils"

export default async function HomePage() {
  const products = await getProducts()

  return (
    <main className="min-h-screen px-6 py-8 md:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge variant="secondary" className="w-fit">
                U Technology / Prototype Overview
              </Badge>
              <ThemeToggle />
            </div>
            <div className="space-y-4">
              <h1 className="max-w-4xl text-4xl font-semibold tracking-tight md:text-6xl">
                A fast prototype for lighting product document automation.
              </h1>
              <p className="max-w-3xl text-base leading-8 text-muted-foreground md:text-lg">
                This demo turns sampled U Technology product data into a simple workflow for selecting a product, configuring options, and generating customer-facing documents in-browser.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={{ pathname: "/prototype", query: { product: products[0]?.slug ?? "" } }}>
                <Button size="lg">
                  Launch Prototype
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <a href="#sample-products">
                <Button size="lg" variant="secondary">
                  Browse Sample Products
                </Button>
              </a>
            </div>
          </div>

          <Card className="grid-bg overflow-hidden border-primary/20 bg-card/70">
            <CardHeader>
              <CardTitle>How the demo works</CardTitle>
              <CardDescription>Three steps take the reader from product data to generated outputs.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-border bg-surface/70 p-4">
                <Lightbulb className="mb-3 h-5 w-5 text-primary" />
                <div className="font-medium">Select Product</div>
                <div className="mt-2 text-sm leading-6 text-muted-foreground">Choose a sampled product family from the local JSON dataset.</div>
              </div>
              <div className="rounded-2xl border border-border bg-surface/70 p-4">
                <FileStack className="mb-3 h-5 w-5 text-secondary" />
                <div className="font-medium">Configure + Generate</div>
                <div className="mt-2 text-sm leading-6 text-muted-foreground">Set customer-facing options, then preview or download the generated PDFs.</div>
              </div>
              <div className="rounded-2xl border border-border bg-surface/70 p-4">
                <Workflow className="mb-3 h-5 w-5 text-accent" />
                <div className="font-medium">Inspect Output</div>
                <div className="mt-2 text-sm leading-6 text-muted-foreground">Review approval behavior and the mapped OASIS-style output.</div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section id="sample-products" className="space-y-5">
          <div className="space-y-2">
            <Badge variant="muted" className="w-fit">
              Sample Product Set
            </Badge>
            <h2 className="text-2xl font-semibold md:text-3xl">Try a sample product</h2>
            <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base">
              Start with one of the sampled product families to jump directly into the live document workflow.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {products.map((product) => (
              <Card key={product.id} className="overflow-hidden">
                <img alt={product.name} src={product.heroImage} className="h-52 w-full object-cover" />
                <CardHeader>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="muted">{titleCase(product.category)}</Badge>
                  </div>
                  <CardTitle>{product.name}</CardTitle>
                  <CardDescription>{product.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href={{ pathname: "/prototype", query: { product: product.slug } }}>
                    <Button className="w-full" variant="secondary">
                      Open In Prototype
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <footer className="border-t border-border/70 pt-6 text-sm text-muted-foreground">
          <p>
            Build by Toan. Portfolio: {" "}
            <a href="https://mbach.dev" target="_blank" rel="noreferrer" className="font-medium text-foreground transition hover:text-primary">
              mbach.dev
            </a>
          </p>
        </footer>
      </div>
    </main>
  )
}
