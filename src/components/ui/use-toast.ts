"use client"

import { toastManager, type ToastActionElement } from "@/components/ui/toast"

interface ToastInput {
  title?: React.ReactNode
  description?: React.ReactNode
  action?: ToastActionElement
  variant?: "default" | "destructive"
  duration?: number
}

function toast({ title, description, variant = "default", duration }: ToastInput) {
  const id = toastManager.add({
    title,
    description,
    type: variant,
    timeout: duration,
  })

  return {
    id,
    dismiss: () => toastManager.close(id),
    update: (props: ToastInput) =>
      toastManager.update(id, {
        title: props.title,
        description: props.description,
        type: props.variant ?? variant,
        timeout: props.duration ?? duration,
      }),
  }
}

function useToast() {
  return {
    toast,
    dismiss: (toastId?: string) => toastManager.close(toastId),
  }
}

export { useToast, toast }
