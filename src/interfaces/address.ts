export interface AddressI {
  _id: string
  name: string
  details: string
  phone: string
  city: string
}

export interface AddressesResponseI {
  status: string
  results?: number
  message?: string
  data: AddressI[]
}

export interface SingleAddressResponseI {
  status: string
  message?: string
  data: AddressI
}
