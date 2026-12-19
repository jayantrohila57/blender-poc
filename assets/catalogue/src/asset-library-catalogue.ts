import type { AssetCatalogueEntry } from "./asset-catalogue.types"

const UI_FEATURE_ENTRIES: readonly AssetCatalogueEntry[] = [
  {
    id: "ui:inspector-accordion",
    category: "ui-components",
    title: "Inspector accordion",
    description:
      "Collapsible inspector sections used in Lab and game secondary rail.",
    tags: ["features", "inspector"],
    previewRenderer: "react-component",
    productionRef: { kind: "ui-feature", featureId: "inspector-accordion" },
  },
  {
    id: "ui:property-row",
    category: "ui-components",
    title: "Inspector property row",
    description: "Label/value grid rows for live diagnostics panels.",
    tags: ["features", "property-editor"],
    previewRenderer: "react-component",
    productionRef: { kind: "ui-feature", featureId: "property-row" },
  },
  {
    id: "ui:shell-workspace",
    category: "ui-components",
    title: "Workspace layout",
    description: "Center inset with header/footer chrome and sidebar rails.",
    tags: ["features", "app-shell"],
    previewRenderer: "react-component",
    productionRef: { kind: "ui-feature", featureId: "shell-workspace" },
  },
]

/** Library UI feature stubs (previews wired in a later phase). */
export const ASSET_LIBRARY_FEATURE_ENTRIES: readonly AssetCatalogueEntry[] = [
  ...UI_FEATURE_ENTRIES,
]
