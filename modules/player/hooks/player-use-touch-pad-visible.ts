"use client"

import {
  playerInputDeviceGetSnapshot,
  playerInputDeviceSubscribe,
  playerInputDeviceSyncTouchCapability,
} from "@modules/player/utils/player-input-device"
import {
  playerInputPreferencesPeekTouchPad,
  playerInputPreferencesSubscribe,
} from "@modules/player/utils/player-input-preferences"
import {
  playerTouchPadMaxWidthMediaQuery,
  playerTouchPadShouldShow,
} from "@modules/player/utils/player-touch-pad-visibility"
import { useSyncExternalStore } from "react"

function readCoarsePointer(): boolean {
  if (typeof window === "undefined") {
    return false
  }

  return window.matchMedia("(pointer: coarse)").matches
}

function readAnyCoarsePointer(): boolean {
  if (typeof window === "undefined") {
    return false
  }

  return window.matchMedia("(any-pointer: coarse)").matches
}

function readTouchCapability(): boolean {
  if (typeof navigator === "undefined") {
    return false
  }

  return (
    readCoarsePointer() ||
    readAnyCoarsePointer() ||
    (navigator.maxTouchPoints ?? 0) > 0
  )
}

function readViewportBelowMax(): boolean {
  if (typeof window === "undefined") {
    return false
  }

  return window.matchMedia(playerTouchPadMaxWidthMediaQuery()).matches
}

function subscribeViewport(listener: () => void): () => void {
  const media = window.matchMedia(playerTouchPadMaxWidthMediaQuery())
  media.addEventListener("change", listener)
  return () => {
    media.removeEventListener("change", listener)
  }
}

function subscribePointerCapability(listener: () => void): () => void {
  const coarse = window.matchMedia("(pointer: coarse)")
  const anyCoarse = window.matchMedia("(any-pointer: coarse)")
  const onChange = () => {
    playerInputDeviceSyncTouchCapability(readTouchCapability())
    listener()
  }

  coarse.addEventListener("change", onChange)
  anyCoarse.addEventListener("change", onChange)
  return () => {
    coarse.removeEventListener("change", onChange)
    anyCoarse.removeEventListener("change", onChange)
  }
}

function syncTouchCapabilityNow(): void {
  playerInputDeviceSyncTouchCapability(readTouchCapability())
}

function getTouchPadVisibleSnapshot(): boolean {
  const device = playerInputDeviceGetSnapshot()
  return playerTouchPadShouldShow({
    activeInputDevice: device.active,
    hasAnyCoarsePointer: readAnyCoarsePointer(),
    hasCoarsePointer: readCoarsePointer(),
    hasTouchCapability: device.availability.touchCapable,
    touchPadVisibility: playerInputPreferencesPeekTouchPad().visibility,
    viewportBelowMaxWidth: readViewportBelowMax(),
  })
}

function subscribeTouchPadVisible(listener: () => void): () => void {
  syncTouchCapabilityNow()
  const unsubscribeDevice = playerInputDeviceSubscribe(listener)
  const unsubscribeViewport = subscribeViewport(listener)
  const unsubscribePointer = subscribePointerCapability(listener)
  const unsubscribePreferences = playerInputPreferencesSubscribe(listener)

  return () => {
    unsubscribeDevice()
    unsubscribeViewport()
    unsubscribePointer()
    unsubscribePreferences()
  }
}

export function usePlayerTouchPadVisible(): boolean {
  return useSyncExternalStore(
    subscribeTouchPadVisible,
    getTouchPadVisibleSnapshot,
    () => false
  )
}
