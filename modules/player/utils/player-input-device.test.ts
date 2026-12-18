import {
  playerInputDeviceGetSnapshot,
  playerInputDeviceNoteGameplayInput,
  playerInputDevicePeekActive,
  playerInputDevicePeekAvailability,
  playerInputDeviceReset,
  playerInputDeviceSubscribe,
  playerInputDeviceSyncGamepadConnectionCount,
  playerInputDeviceSyncTouchCapability,
} from "@modules/player/utils/player-input-device"
import { beforeEach, describe, expect, it, vi } from "vitest"

describe("playerInputDevice", () => {
  beforeEach(() => {
    playerInputDeviceReset()
  })

  it("tracks the latest meaningful gameplay input source", () => {
    playerInputDeviceNoteGameplayInput("gamepad")
    expect(playerInputDevicePeekActive()).toBe("gamepad")
    playerInputDeviceNoteGameplayInput("keyboard")
    expect(playerInputDevicePeekActive()).toBe("keyboard")
  })

  it("syncs gamepad connection availability separately from active source", () => {
    playerInputDeviceNoteGameplayInput("keyboard")
    playerInputDeviceSyncGamepadConnectionCount(2)
    const snapshot = playerInputDeviceGetSnapshot()
    expect(snapshot.active).toBe("keyboard")
    expect(snapshot.availability.gamepadConnectedCount).toBe(2)
    expect(snapshot.availability.gamepad).toBe(true)
  })

  it("syncs touch capability without switching active input", () => {
    playerInputDeviceSyncTouchCapability(true)
    expect(playerInputDeviceGetSnapshot().availability.touchCapable).toBe(true)
    expect(playerInputDevicePeekActive()).toBeNull()
  })

  it("notifies subscribers when active input changes", () => {
    const listener = vi.fn()
    const unsubscribe = playerInputDeviceSubscribe(listener)
    playerInputDeviceNoteGameplayInput("touch")
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
    playerInputDeviceNoteGameplayInput("touch")
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it("does not notify when the active source is unchanged", () => {
    const listener = vi.fn()
    playerInputDeviceSubscribe(listener)
    playerInputDeviceNoteGameplayInput("keyboard")
    listener.mockClear()
    playerInputDeviceNoteGameplayInput("keyboard")
    expect(listener).not.toHaveBeenCalled()
  })

  it("marks touch and gamepad availability on first use", () => {
    playerInputDeviceNoteGameplayInput("touch")
    expect(playerInputDeviceGetSnapshot().availability.touch).toBe(true)
    playerInputDeviceSyncGamepadConnectionCount(1)
    playerInputDeviceNoteGameplayInput("gamepad")
    expect(playerInputDeviceGetSnapshot().availability.gamepad).toBe(true)
  })

  it("ignores redundant gamepad count sync", () => {
    const listener = vi.fn()
    playerInputDeviceSubscribe(listener)
    playerInputDeviceSyncGamepadConnectionCount(1)
    listener.mockClear()
    playerInputDeviceSyncGamepadConnectionCount(1)
    expect(listener).not.toHaveBeenCalled()
  })

  it("exposes availability without cloning active device", () => {
    playerInputDeviceSyncGamepadConnectionCount(2)
    expect(playerInputDevicePeekAvailability().gamepadConnectedCount).toBe(2)
  })

  it("marks keyboard availability when seeded false", () => {
    playerInputDeviceReset({ keyboard: false })
    playerInputDeviceNoteGameplayInput("keyboard")
    expect(playerInputDevicePeekAvailability().keyboard).toBe(true)
  })

  it("returns stable device snapshots until availability changes", () => {
    playerInputDeviceSyncGamepadConnectionCount(2)
    const before = playerInputDeviceGetSnapshot()
    expect(playerInputDeviceGetSnapshot()).toBe(before)
    playerInputDeviceSyncGamepadConnectionCount(3)
    expect(playerInputDeviceGetSnapshot().availability.gamepadConnectedCount).toBe(3)
  })

  it("ignores redundant touch capability sync", () => {
    const listener = vi.fn()
    playerInputDeviceSubscribe(listener)
    playerInputDeviceSyncTouchCapability(true)
    listener.mockClear()
    playerInputDeviceSyncTouchCapability(true)
    expect(listener).not.toHaveBeenCalled()
  })
})