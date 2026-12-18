"use client"

import {
  playerInputDeviceGetSnapshot,
  playerInputDeviceSubscribe,
  playerInputDeviceSyncTouchCapability,
} from "@modules/player/utils/player-input-device"
import {
  playerTouchPadMaxWidthMediaQuery,
  playerTouchPadShouldShow,
} from "@modules/player/utils/player-touch-pad-visibility"
import { useEffect, useSyncExternalStore } from "react"

function readCoarsePointer(): boolean {
  if (typeof window === "undefined") {
    return false
  }

  return window.matchMedia("(pointer: coarse)").matches
}

function readTouchCapability(): boolean {
  if (typeof navigator === "undefined") {
    return false
  }

  return (
    readCoarsePointer() ||
    (navigator.maxTouchPoints ?? 0) > 0 ||
    window.matchMedia("(any-pointer: coarse)").matches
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
    listener()
  }

  coarse.addEventListener("change", onChange)
  anyCoarse.addEventListener("change", onChange)
  return () => {
    coarse.removeEventListener("change", onChange)
    anyCoarse.removeEventListener("change", onChange)
  }
}

function getTouchPadVisibleSnapshot(): boolean {
  const device = playerInputDeviceGetSnapshot()
  return playerTouchPadShouldShow({
    activeInputDevice: device.active,
    hasCoarsePointer: readCoarsePointer(),
    hasTouchCapability: readTouchCapability(),
    viewportBelowMaxWidth: readViewportBelowMax(),
  })
}

function subscribeTouchPadVisible(listener: () => void): () => void {
  const unsubscribeDevice = playerInputDeviceSubscribe(listener)
  const unsubscribeViewport = subscribeViewport(listener)
  const unsubscribePointer = subscribePointerCapability(listener)

  return () => {
    unsubscribeDevice()
    unsubscribeViewport()
    unsubscribePointer()
  }
}

export function usePlayerTouchPadVisible(): boolean {
  useEffect(() => {
    playerInputDeviceSyncTouchCapability(readTouchCapability())
  }, [])

  return useSyncExternalStore(
    subscribeTouchPadVisible,
    getTouchPadVisibleSnapshot,
    () => false
  )
}