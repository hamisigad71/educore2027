"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()

  return (
    <>
      {toasts.map((t) => (
        <Toast
          key={t.id}
          toast={t}
          variant={t.type === "destructive" ? "destructive" : "default"}
        >
          <ToastPrimitive.Content className="grid gap-1">
            {t.title && <ToastTitle>{t.title}</ToastTitle>}
            {t.description && (
              <ToastDescription>{t.description}</ToastDescription>
            )}
          </ToastPrimitive.Content>
          <ToastClose />
        </Toast>
      ))}
    </>
  )
}

export function Toaster() {
  return (
    <ToastProvider>
      <ToastList />
      <ToastViewport />
    </ToastProvider>
  )
}
