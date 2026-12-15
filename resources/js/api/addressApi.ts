import { createCrudApi } from "./crudApi"
import type { Address, AddressCreate, AddressUpdate } from "../types/models"

/** /me/addresses: CRUD do que pertence ao usuário do token (o dono nunca vai no corpo) */
export const addressApi = createCrudApi<Address, AddressCreate, AddressUpdate>("me/addresses")
