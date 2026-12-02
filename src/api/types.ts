
export type Tiyn = number

export type Tenge = number | string

export interface Tokens {
  access_token: string
  refresh_token: string
  token_type: 'Bearer'
  expires_in: number
}

export interface Cashier {
  id: number
  login: string
  name: string
}

export interface Cashbox {
  id: number
  name: string
  address: string
  serial_number: string
  cash_balance: Tiyn
  created_at: string
}

export interface CashboxInput {
  name: string
  address?: string
}

export interface Info {
  cashbox: Cashbox
  cashier: Cashier
  fiscalization: string
  timezone: string
  currency: string
}

export interface Shift {
  id: number
  opened_at: string
  closed_at: string | null
  cashier_id: number
  opening_balance: Tiyn
  closing_balance: Tiyn | null
  cashbox_id: number
}

export interface Product {
  id: number
  name: string
  barcode: string | null
  price: Tiyn
  unit: string
  tax_percent: number
  fast: boolean
  active: boolean
  cashbox_id: number
}

export type Operation =
  | 'OPERATION_SELL'
  | 'OPERATION_BUY'
  | 'OPERATION_SELL_RETURN'
  | 'OPERATION_BUY_RETURN'
