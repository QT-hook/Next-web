"use client"

import { useImperativeHandle, useRef, type Ref } from "react"

export type SignalTypeHandle = { cycle: () => void }

interface SignalTypeProps {
  ref?: Ref<SignalTypeHandle>
  text: string
  trigger?: "view"
  unlit?: "dim"
  outlineOpacity?: number
  flickers?: number
  flash?: number
  interference?: number
  instability?: number
  clickCycle?: boolean
}

export default function SignalTypeFallback({ ref, text }: SignalTypeProps) {
  const label = useRef<HTMLSpanElement>(null)

  useImperativeHandle(
    ref,
    () => ({
      cycle() {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
          return
        label.current?.animate([{ opacity: 0.65 }, { opacity: 1 }], {
          duration: 260,
        })
      },
    }),
    []
  )

  return <span ref={label}>{text}</span>
}
