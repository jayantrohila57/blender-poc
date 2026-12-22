# Zone discovery

The first zone system is deliberately non-blocking. Level data defines named rectangular areas in world tile coordinates. Entry is detected from committed movement tiles (ground or air), so the player can freely enter, leave, or revisit. If areas overlap, higher registered priority wins.

The existing ground level includes the Awakening Site around the center spawn and The Threshold around the distant destination. Subtle floor outlines show area boundaries. On first entry the area is discovered, a temporary name banner appears, and the map reveals its outline. Re-entry announces the name without advancing discovery twice. Outside a zone the map reports open ground. There is no timer, gate, teleport or forced path.

Discovered zone IDs persist in the adventure checkpoint; active zone is derived from the loaded player position. Existing saves can migrate from their visited footprints. Future authored caves, biomes, checkpoints, dialogue triggers and progression can reuse this system without replacing movement or world storage.

On spawn or restore, a single heightless 3×3 full-world-tile laser grid (the center tile plus eight surrounding tiles) scans from the bottom through three levels, with nine independently flickering squares. The cube materializes from the bottom up immediately below the scan plane; the fully formed preview swaps seamlessly to the actual player mesh at the top. The full-width laser grid flashes three times on activation, holds at the top after materialization, flashes three more times, then fades without shrinking. A scoped input lock prevents movement during materialization; physics is unchanged. Reduced-motion preferences suppress the scan.

The Awakening Site now has a real solid 3×3 summoning platform built from eight platform blocks and a central bedrock block, flush with the ground. The nine-cell pad exists before scanning, remains in the streamed world and is upgraded in old saves. The player stands on the center tile; the laser starts at the top surface of the pad and rises through the cube height.
