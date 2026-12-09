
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

export type PaymentMethod = 'cash' | 'card' | 'mobile'

export type Payment = Partial<Record<PaymentMethod, Tenge>>

export interface ReceiptItemInput {
  product_id?: number
  title?: string
  unit?: string
  tax_percent?: number
  quantity: string
  sum: Tenge
  discount?: Tenge
  markup?: Tenge
}

export interface ReceiptInput {
  operation: Operation
  items: ReceiptItemInput[]
  total_sum: Tenge
  payment: Payment
  tendered?: Tenge
  discount?: Tenge
  markup?: Tenge
}

export interface ReceiptItem {
  id: number
  receipt_id: number
  product_id: number | null
  original_item_id: number | null
  title: string
  unit: string
  price: Tenge
  quantity: number
  sum: Tenge
  discount: Tenge
  markup: Tenge
  tax_percent: number
  returned_quantity: number
}

export interface Receipt {
  id: number
  cashbox_id: number
  shift_id: number
  cashier_id: number
  operation: Operation
  original_receipt_id: number | null
  fiscal_mark: string
  created_at: string
  total_sum: Tenge
  payment: Payment
  tendered: Tenge
  change: Tenge
  discount: Tenge
  markup: Tenge
  items?: ReceiptItem[]
}

export interface ReceiptPrint {
  receipt: Receipt
  cashbox: Cashbox
  text: string[]
  paper_width: number
}

export type ReportOperation = 'sell' | 'buy' | 'sell_return' | 'buy_return'

export interface OperationTotal {
  operation: ReportOperation
  count: number
  total: Tiyn
  cash: Tiyn
  card: Tiyn
  mobile: Tiyn
}

export interface CashierTotal extends OperationTotal {
  cashier_id: number
  cashier_name: string
}

export interface TaxTotal {
  operation: ReportOperation
  tax_percent: number
  turnover: Tiyn
  tax_amount: Tiyn
}

export interface Report {
  type: 'X' | 'Z'
  shift: Shift
  cashbox: Cashbox
  totals: OperationTotal[]
  cashiers: CashierTotal[]
  taxes: TaxTotal[]
  deposits: Tiyn
  withdrawals: Tiyn
  cash_balance: Tiyn
  text: string[]
}
