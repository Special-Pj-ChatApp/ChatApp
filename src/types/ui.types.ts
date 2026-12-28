import type { ButtonHTMLAttributes } from 'react'

export interface GenericButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  image?: string
  text?: string
  size?: number
}
