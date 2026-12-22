# Resource pickups

Three registered, one-time restorative items for the ground exploration milestone:

- Vitality shard — red voxel cross, restores up to 1 HP.
- Stamina shard — gold bolt, restores up to 1 EP.
- Mana shard — blue gemstone, restores up to 1 MP.

They are placed near the awakening site, at (5,-2), (4,0), and (5,2). The production gameplay observer collects an item when the cube is grounded on that specific tile and floor height. Flying over it does not collect it. Pickups are consumed instantly even at full resources; excess restoration is wasted. The toast shows the **actual** capped amount restored. The player cube flashes three times in the collected item color, with each pulse 25% weaker than the previous one, then returns to its normal material. Rapid pickups queue their flashes; reduced-motion mode skips them. Items have stable placement IDs; consumption persists in the save and cannot be repeated by leaving and reentering a tile. Developer diagnostics let us temporarily drain resources to test collection while preserving normal gameplay rules.

The item registry is shared by every future level. Level 1 uses low maximums (5 HP, 24 EP, 12 MP) and spawns with 2 HP, 10 EP, and no mana (0 MP). EP regenerates at 0.25 points per second (1 point every 4 seconds), keeping jumps usable, while HP and MP require pickups. Existing Level 1 saves preserve resource fractions under the new maximums. Sandbox defaults remain unchanged. This does not introduce inventory, XP rewards, enemies, or the cave itself.
