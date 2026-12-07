'use client'

import { useSyncExternalStore } from 'react'
import { isBilgeCharacter, isBilgeExpression, type BilgeCharacter, type BilgeExpression } from './characters'

// Device-local guide preferences, deliberately separate from profile/theme keys.
export const BILGE_CHARACTER_KEY = 'bilge-guide-character-v1'
export const BILGE_EXPRESSION_KEY = 'bilge-guide-expression-v1'
const CHANGE_EVENT = 'bilge-guide-character-changed'

type GuideSnapshot = {
  character: BilgeCharacter
  /** undefined: henüz ifade seçilmedi; varsayılan portre gösterilir. */
  expression: BilgeExpression | undefined
  persisted: boolean
}

const DEFAULT_SNAPSHOT: GuideSnapshot = { character: 'female', expression: undefined, persisted: true }

let volatileCharacter: BilgeCharacter | null = null
let volatileExpression: BilgeExpression | 'portrait' | null = null
// useSyncExternalStore, değer değişmedikçe aynı nesne referansını ister.
let snapshot = DEFAULT_SNAPSHOT

function getSnapshot() {
  let storedCharacter: string | null = null
  let storedExpression: string | null = null
  let persisted = volatileCharacter === null && volatileExpression === null
  try {
    storedCharacter = window.localStorage.getItem(BILGE_CHARACTER_KEY)
    storedExpression = window.localStorage.getItem(BILGE_EXPRESSION_KEY)
  } catch {
    persisted = false
  }
  const character = volatileCharacter ?? (isBilgeCharacter(storedCharacter) ? storedCharacter : 'female')
  // 'portrait' açıkça varsayılana dönüştür; ifade sayılmaz.
  const chosen = volatileExpression ?? storedExpression
  const expression = isBilgeExpression(chosen) ? chosen : undefined
  if (snapshot.character !== character || snapshot.expression !== expression || snapshot.persisted !== persisted) {
    snapshot = { character, expression, persisted }
  }
  return snapshot
}
const getServerSnapshot = () => DEFAULT_SNAPSHOT

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== BILGE_CHARACTER_KEY && event.key !== BILGE_EXPRESSION_KEY && event.key !== null) return
    if (event.key !== BILGE_EXPRESSION_KEY) volatileCharacter = null
    if (event.key !== BILGE_CHARACTER_KEY) volatileExpression = null
    listener()
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener(CHANGE_EVENT, listener)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(CHANGE_EVENT, listener)
  }
}

export function setBilgeCharacter(value: BilgeCharacter) {
  if (!isBilgeCharacter(value) || typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(BILGE_CHARACTER_KEY, value)
    volatileCharacter = null
  } catch {
    volatileCharacter = value
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
  return true
}

export function setBilgeExpression(value: BilgeExpression | 'portrait') {
  if ((value !== 'portrait' && !isBilgeExpression(value)) || typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(BILGE_EXPRESSION_KEY, value)
    volatileExpression = null
  } catch {
    volatileExpression = value
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
  return true
}

export function useBilgeCharacter() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return { ...state, setCharacter: setBilgeCharacter, setExpression: setBilgeExpression }
}
