"use client"

import { useRef } from "react"

import SignalType, { type SignalTypeHandle } from "site-signal-type"

export function SiteBrandText() {
  const signal = useRef<SignalTypeHandle>(null)

  return (
    <button
      type="button"
      className="site-brand-text rounded-sm"
      aria-label="重播 QT-Hook 字样动效"
      onClick={() => signal.current?.cycle()}
    >
      <SignalType
        ref={signal}
        text="QT-Hook"
        // trigger="view"
        // unlit="dim"
        // outlineOpacity={0.7}
        // flickers={1}
        // flash={0.3}
        // interference={0}
        // instability={0}
        // clickCycle={false}
      />
    </button>
  )
}
