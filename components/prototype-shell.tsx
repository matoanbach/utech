"use client"

import { pdf } from "@react-pdf/renderer"
import { CheckCircle2, Download, ExternalLink, Eye, FileJson, Images, SlidersHorizontal, Table2, X } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

import { ApprovalDrawingDocument, SpecSheetDocument } from "@/lib/pdf-documents"
import { ThemeToggle } from "@/components/theme-toggle"
import { buildOasisJson, buildOasisRows } from "@/lib/oasis"
import { buildInitialSelection, formatDocuments, getOptionsForKey, getStableSpecs, getVisibleSelectionKeys } from "@/lib/product-logic"
import type { Product, ProductSelection, SelectionKey } from "@/lib/types"
import { titleCase } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type PdfMode = "spec" | "approval"

type PreviewState = {
  status: "idle" | "building" | "ready" | "error"
  mode: PdfMode | null
  url: string | null
  blob: Blob | null
  fallbackUsed: boolean
  error: string | null
}

const selectionLabels: Record<SelectionKey, string> = {
  wattage: "Wattage",
  cct: "CCT",
  beamAngle: "Beam Angle",
  finish: "Finish",
  shape: "Shape"
}

function makeFilename(product: Product, mode: PdfMode) {
  return `${product.slug}-${mode === "spec" ? "spec-sheet" : "approval-drawing"}.pdf`
}

export function PrototypeShell({ products, initialProductSlug }: { products: Product[]; initialProductSlug?: string }) {
  const [selectedSlug, setSelectedSlug] = useState(initialProductSlug ?? products[0]?.slug ?? "")
  const [selection, setSelection] = useState<ProductSelection>(() => buildInitialSelection(products[0]))
  const [activeHeroImage, setActiveHeroImage] = useState(products[0]?.heroImage ?? "")
  const [mappingView, setMappingView] = useState<"table" | "json">("table")
  const [quoteStatus, setQuoteStatus] = useState<string | null>(null)
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false)
  const [previewState, setPreviewState] = useState<PreviewState>({
    status: "idle",
    mode: null,
    url: null,
    blob: null,
    fallbackUsed: false,
    error: null
  })

  const selectedProduct = useMemo(() => {
    return products.find((product) => product.slug === selectedSlug) ?? products[0]
  }, [products, selectedSlug])

  useEffect(() => {
    setSelection(buildInitialSelection(selectedProduct))
    setActiveHeroImage(selectedProduct.heroImage)
    setQuoteStatus(null)
    setIsPreviewModalOpen(false)
    setPreviewState((current) => {
      if (current.url) {
        URL.revokeObjectURL(current.url)
      }

      return {
        status: "idle",
        mode: null,
        url: null,
        blob: null,
        fallbackUsed: false,
        error: null
      }
    })
  }, [selectedProduct])

  useEffect(() => {
    return () => {
      if (previewState.url) {
        URL.revokeObjectURL(previewState.url)
      }
    }
  }, [previewState.url])

  useEffect(() => {
    if (!isPreviewModalOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closePreviewModal()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isPreviewModalOpen, previewState.url])

  const visibleSelections = getVisibleSelectionKeys(selectedProduct)
  const stableSpecs = getStableSpecs(selectedProduct, selection)
  const oasisRows = buildOasisRows(selectedProduct, selection)
  const oasisJson = buildOasisJson(selectedProduct, selection)
  const documentLinks = formatDocuments(selectedProduct)
  const galleryPreviewImages = useMemo(() => {
    const preferredImages = selectedProduct.galleryImages.filter((image) => !/iconbanner|icons/i.test(image))
    const galleryImages = (preferredImages.length ? preferredImages : selectedProduct.galleryImages).slice(0, 4)
    return [selectedProduct.heroImage, ...galleryImages].filter((image, index, images) => images.indexOf(image) === index)
  }, [selectedProduct])
  const summaryRows = [
    ["Derived lumens", stableSpecs.lumens],
    ["CRI / Rating", `${stableSpecs.cri} / ${stableSpecs.rating}`],
    ["Warranty", stableSpecs.warranty],
    ["Expected life", stableSpecs.expectedLife]
  ]

  function updateSelection(key: keyof ProductSelection, value: string | number | null) {
    setSelection((current) => ({ ...current, [key]: value }))
  }

  function triggerDownload(url: string, filename: string) {
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = filename
    anchor.click()
  }

  function closePreviewModal() {
    setIsPreviewModalOpen(false)
    setPreviewState((current) => {
      if (current.url) {
        URL.revokeObjectURL(current.url)
      }

      return {
        status: "idle",
        mode: null,
        url: null,
        blob: null,
        fallbackUsed: false,
        error: null
      }
    })
  }

  async function renderPdf(mode: PdfMode) {
    const createBlob = async (embedHeroImage: boolean) => {
      const document =
        mode === "spec" ? (
          <SpecSheetDocument product={selectedProduct} selection={selection} embedHeroImage={embedHeroImage} />
        ) : (
          <ApprovalDrawingDocument product={selectedProduct} selection={selection} embedHeroImage={embedHeroImage} />
        )

      return pdf(document).toBlob()
    }

    try {
      const blob = await createBlob(true)
      return { blob, fallbackUsed: false }
    } catch {
      const blob = await createBlob(false)
      return { blob, fallbackUsed: true }
    }
  }

  async function generate(mode: PdfMode, behavior: "preview" | "download") {
    setPreviewState((current) => ({ ...current, status: "building", mode, error: null }))

    try {
      const result = await renderPdf(mode)
      const url = URL.createObjectURL(result.blob)

      setPreviewState((current) => {
        if (current.url) {
          URL.revokeObjectURL(current.url)
        }

        return {
          status: "ready",
          mode,
          url,
          blob: result.blob,
          fallbackUsed: result.fallbackUsed,
          error: null
        }
      })

      if (behavior === "download") {
        setIsPreviewModalOpen(false)
        triggerDownload(url, makeFilename(selectedProduct, mode))
      } else {
        setIsPreviewModalOpen(true)
      }

      if (mode === "approval") {
        setQuoteStatus("Approval drawing attached to quote Q-1001 successfully.")
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate the PDF."

      setPreviewState((current) => ({
        ...current,
        status: "error",
        error: message
      }))
    }
  }

  return (
    <main className="min-h-screen px-6 py-8 md:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="text-sm text-muted-foreground transition hover:text-foreground">
              ← Back to overview
            </Link>
            <ThemeToggle />
          </div>
          <div className="space-y-2">
            <Badge variant="secondary" className="w-fit">
              Live Prototype Workflow
            </Badge>
              <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Document Automation Demo</h1>
            <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base">
              Select a sample product, configure the customer-facing options, then preview or download a generated spec sheet or approval drawing.
            </p>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.25fr_0.75fr] xl:items-stretch">
          <div className="flex flex-col gap-6 xl:h-full">
            <Card className="overflow-hidden xl:flex xl:h-full xl:flex-col">
              <CardHeader className="border-b border-border/80 pb-6">
                <div className="space-y-5">
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                    <div className="flex flex-wrap gap-2">
                      <Badge>{selectedProduct.series}</Badge>
                      <Badge variant="muted">{titleCase(selectedProduct.category)}</Badge>
                      <Badge variant="accent">{selectedProduct.sampling.status}</Badge>
                    </div>

                    <div className="w-full xl:max-w-[17rem]">
                      <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground/80">
                        Sample product
                      </div>
                      <select
                        id="product-select"
                        value={selectedSlug}
                        onChange={(event) => setSelectedSlug(event.target.value)}
                        className="h-10 w-full rounded-xl border border-border/80 bg-input px-3 text-sm text-foreground outline-none ring-0 transition focus:border-primary"
                      >
                        {products.map((product) => (
                          <option key={product.id} value={product.slug}>
                            {product.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="min-w-0 space-y-3">
                    <h2 className="text-2xl font-semibold md:text-3xl">{selectedProduct.name}</h2>
                    <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base">{selectedProduct.description}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6 pt-6 xl:flex-1">
                <div className="grid gap-5 pt-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
                  <div className="hero-stage flex min-h-[22rem] items-center justify-center overflow-hidden rounded-2xl border border-border p-8">
                    <img alt={selectedProduct.name} src={activeHeroImage} className="h-auto max-h-[24rem] w-full object-contain" />
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <SlidersHorizontal className="h-4 w-4 text-primary" />
                      Key reference specs
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-border bg-surface/70">
                      {summaryRows.map(([label, value], index) => (
                        <div key={label} className={`flex items-start justify-between gap-6 px-4 py-3 ${index !== summaryRows.length - 1 ? "border-b border-border" : ""}`}>
                          <div className="text-sm text-muted-foreground">{label}</div>
                          <div className="max-w-[12rem] text-right text-sm font-semibold text-foreground">{value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 border-t border-border/70 pt-5 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
                      <Images className="h-4 w-4 text-primary" />
                      Reference gallery
                    </div>
                    <div className="grid max-w-sm grid-cols-3 gap-2.5">
                      {galleryPreviewImages.map((image) => (
                        <button
                          key={image}
                          type="button"
                          aria-pressed={activeHeroImage === image}
                          onClick={() => setActiveHeroImage((current) => (current === image ? selectedProduct.heroImage : image))}
                          className={`aspect-[4/3] overflow-hidden rounded-lg border bg-surface/70 transition hover:border-muted-foreground/60 ${
                            activeHeroImage === image ? "border-primary shadow-[0_0_0_1px_rgba(251,176,64,0.45)]" : "border-border/80"
                          }`}
                        >
                          <img src={image} alt={`${selectedProduct.name} gallery`} className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground/80">
                      <ExternalLink className="h-4 w-4 text-secondary" />
                      Product references
                    </div>
                    <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2 lg:grid-cols-1">
                      <a className="block rounded-lg border border-border/80 bg-surface/60 px-3 py-2 hover:bg-muted/80" href={selectedProduct.sourcePage} target="_blank" rel="noreferrer">
                        Open source page
                      </a>
                      {documentLinks.slice(0, 3).map((entry) => (
                        <a key={entry.url} className="block rounded-lg border border-border/80 bg-surface/60 px-3 py-2 hover:bg-muted/80" href={entry.url} target="_blank" rel="noreferrer">
                          {titleCase(entry.label)}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>

          <div className="flex flex-col gap-6 xl:h-full">
            <Card>
              <CardHeader>
                <CardTitle>Approval Configuration</CardTitle>
                <CardDescription>
                  Controls are driven by the sampled product data. Single-option fields are auto-selected and unavailable selectors are hidden.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <label className="space-y-2 text-sm">
                    <span className="font-medium text-foreground">Quantity</span>
                    <input
                      type="number"
                      min={1}
                      value={selection.quantity}
                      onChange={(event) => updateSelection("quantity", Math.max(1, Number(event.target.value || 1)))}
                      className="h-11 w-full rounded-xl border border-border bg-input px-3 text-foreground outline-none transition focus:border-primary"
                    />
                  </label>

                  {visibleSelections.map((key) => {
                    const options = getOptionsForKey(selectedProduct, key)
                    const autoSelected = selectedProduct.sampling.autoSelectedSelections.includes(key)
                    const value = selection[key] ?? ""

                    return (
                      <label key={key} className="space-y-2 text-sm">
                        <span className="flex items-center gap-2 font-medium text-foreground">
                          {selectionLabels[key]}
                          {autoSelected ? <Badge variant="muted">Auto</Badge> : null}
                        </span>
                        <select
                          value={value}
                          disabled={autoSelected && options.length === 1}
                          onChange={(event) => updateSelection(key, event.target.value)}
                          className="h-11 w-full rounded-xl border border-border bg-input px-3 text-foreground outline-none transition focus:border-primary disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          {options.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      </label>
                    )
                  })}
                </div>

                {selectedProduct.sampling.notes?.length ? (
                  <div className="rounded-xl border border-border bg-surface/75 p-4 text-sm text-muted-foreground">
                    <div className="mb-2 font-medium text-foreground">Sampling notes</div>
                    <ul className="space-y-2 pl-4">
                      {selectedProduct.sampling.notes.map((note) => (
                        <li key={note} className="list-disc">
                          {note}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <Card className="xl:mt-auto">
              <CardHeader>
                <CardTitle>Generate Documents</CardTitle>
                <CardDescription>Preview in-browser first, then download the same generated output if it looks right.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {previewState.status === "error" ? (
                  <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                    {previewState.error}
                  </div>
                ) : null}

                {previewState.fallbackUsed && !isPreviewModalOpen ? (
                  <div className="rounded-xl border border-primary/30 bg-primary/10 p-3 text-sm text-foreground">
                    The last preview used a text-only image reference fallback because the remote image could not be embedded in the PDF.
                  </div>
                ) : null}

                <div className="grid gap-3">
                  <div className="space-y-3 rounded-2xl border border-border bg-surface/70 p-3.5">
                    <div>
                      <div className="text-base font-semibold">Full Spec Sheet</div>
                      <div className="text-sm text-muted-foreground">Full product overview with option ranges, certifications, and reference docs.</div>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Button className="sm:flex-1" onClick={() => void generate("spec", "preview")} variant="secondary">
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                      </Button>
                      <Button className="sm:flex-1" onClick={() => void generate("spec", "download")}>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-3 rounded-2xl border border-border bg-surface/70 p-3.5">
                    <div>
                      <div className="text-base font-semibold">Approval Drawing</div>
                      <div className="text-sm text-muted-foreground">Selected configuration only, plus stable specs such as lumens, CRI, and rating.</div>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Button className="sm:flex-1" onClick={() => void generate("approval", "preview")} variant="secondary">
                        <Eye className="mr-2 h-4 w-4" />
                        Preview
                      </Button>
                      <Button className="sm:flex-1" onClick={() => void generate("approval", "download")}>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </div>

                    {quoteStatus ? (
                      <div className="rounded-xl border border-accent/30 bg-accent/10 p-3 text-sm text-foreground">
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="mt-0.5 h-5 w-5 text-accent" />
                          <div>{quoteStatus}</div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Mock OASIS Mapping</CardTitle>
            <CardDescription>Preview how the current selected configuration can map into external quoting fields.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Button className="flex-1 sm:flex-none" variant={mappingView === "table" ? "default" : "secondary"} size="sm" onClick={() => setMappingView("table")}>
                <Table2 className="mr-2 h-4 w-4" />
                Table
              </Button>
              <Button className="flex-1 sm:flex-none" variant={mappingView === "json" ? "default" : "secondary"} size="sm" onClick={() => setMappingView("json")}>
                <FileJson className="mr-2 h-4 w-4" />
                JSON
              </Button>
            </div>

            {mappingView === "table" ? (
              <div className="overflow-hidden rounded-2xl border border-border">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-surface-strong/90 text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-medium">Internal Field</th>
                      <th className="px-4 py-3 font-medium">OASIS Field</th>
                      <th className="px-4 py-3 font-medium">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {oasisRows.map((row) => (
                      <tr key={row.externalField} className="border-t border-border bg-card/40">
                        <td className="px-4 py-3 text-muted-foreground">{row.internalField}</td>
                        <td className="px-4 py-3 text-foreground">{row.externalField}</td>
                        <td className="px-4 py-3 font-medium text-foreground">{row.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <pre className="overflow-x-auto rounded-2xl border border-border bg-input p-4 text-xs leading-6 text-foreground">
                {JSON.stringify(oasisJson, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
        </div>

      {isPreviewModalOpen && previewState.url ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-2 backdrop-blur-sm md:p-4"
          onClick={closePreviewModal}
        >
          <div
            className="flex h-[100dvh] w-full flex-col overflow-hidden rounded-none border border-border bg-card shadow-soft md:h-[92vh] md:max-w-[1600px] md:rounded-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:px-6 md:py-4">
              <div className="space-y-1">
                <div className="text-lg font-semibold text-foreground">
                  {previewState.mode === "spec" ? "Full Spec Sheet Preview" : "Approval Drawing Preview"}
                </div>
                <div className="text-sm text-muted-foreground">
                  {previewState.fallbackUsed
                    ? "Preview generated with a text-only image fallback."
                    : "Preview generated in-browser from the current selection."}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => triggerDownload(previewState.url!, makeFilename(selectedProduct, previewState.mode ?? "spec"))}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
                <Button variant="ghost" size="sm" onClick={closePreviewModal} aria-label="Close preview">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex-1 bg-surface/75 p-2 md:p-4">
              <iframe title="PDF preview modal" src={previewState.url} className="h-full w-full rounded-xl border border-border bg-white" />
            </div>
          </div>
        </div>
      ) : null}
    </main>
  )
}
