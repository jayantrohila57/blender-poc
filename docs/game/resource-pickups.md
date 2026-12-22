# Resource pickups

Three registered, one-time restorative items for the ground exploration milestone:

- Vitality shard — red voxel cross, restores up to 3 HP.
- Stamina shard — gold bolt, restores up to 25 EP.
- Mana shard — blue gemstone, restores up to 15 MP.

They are placed near the awakening site, at (5,-2), (4,0), and (5,2). The production gameplay observer collects an item when the cube is grounded on that specific tile and floor height. Flying over it does not collect it. A full resource pool leaves the item available. The toast shows the **actual** capped amount restored. Items have stable placement IDs; consumption persists in the save and cannot be repeated by leaving and reentering a tile. Developer diagnostics let us temporarily drain resources to test collection while preserving normal gameplay rules.

The item registry is shared by every future level. This first test does not change normal regeneration, maximum resource pools, or introduce inventory, XP rewards, enemies, or the cave itself.
