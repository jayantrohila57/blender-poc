# Library navigation

The Library has an overview, an all-assets view, and category pages grouped in the sidebar. Only categories with registered entries appear. Blocks and materials use separate Library categories while retaining their existing registry category and asset IDs. UI components are listed under Design System. Settings is available at the bottom of the sidebar.

Routes are `/`, `/browse`, `/categories/[categoryId]`, `/assets/[assetId]`, `/search?q=...`, and `/settings`. Asset links encode IDs and may carry a `from` parameter so the back link restores the originating search. Search forms put the query in the URL. Asset detail pages provide previous and next links within their category.

The catalogue data remains in `assets/catalogue`. Register assets in its production or Library registry with a stable ID and category. `apps/library/app/library-data.ts` maps registry categories into navigation groups and derives visible categories and search results from registered entries. Add a group mapping there when introducing a new catalogue category. Block and material IDs are mapped by their existing prefixes. No Game or Lab dependency is introduced.

The Library composes the shared sidebar provider, sidebar primitives, tooltip, dialog, and inspector components. The app owns its navigation and header. Voxel entries have colour swatch previews. UI entries currently contain metadata and link to no live component preview. Other registry categories remain hidden until they contain assets.

The global search dialog supports keyboard focus and Enter submits to the search page. Its results use standard links and Tab navigation. Category groups start expanded for direct links. Group expansion is not persisted; sidebar width is stored locally. Future previews should use the existing catalogue preview contract and clearly indicate metadata-only entries.
