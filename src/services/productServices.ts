import { ProductI } from "@/interfaces/product"
import { allCategoriesI } from "@/interfaces/allcategories"
import { BrandsI } from "@/interfaces/allbrands"
import { BrandItemI } from "@/interfaces/branditem"
import { CategoryItemI } from "@/interfaces/categoryitem"
import { SubcategoryI } from "@/interfaces/subcategory"
import { getApiBaseUrl } from "@/lib/env"
import { isValidObjectId } from "@/lib/validators"

interface PaginatedProductsResponse {
  results?: number
  metadata?: {
    currentPage?: number
    numberOfPages?: number
    limit?: number
    nextPage?: number
  }
  data: ProductI[]
}

interface DataResponse<T> {
  data: T
}

async function safeFetchJson<T>(url: string, revalidateSeconds = 120): Promise<T | null> {
  try {
    const response = await fetch(url, {
      method: "GET",
      next: { revalidate: revalidateSeconds },
      signal: AbortSignal.timeout(15000),
    })
    if (!response.ok) {
      return null
    }
    return (await response.json()) as T
  } catch {
    return null
  }
}

export async function getProducts(): Promise<PaginatedProductsResponse> {
  const baseUrl = getApiBaseUrl()
  const firstPage = await safeFetchJson<PaginatedProductsResponse>(
    `${baseUrl}/products?limit=50&page=1`,
    120
  )

  if (!firstPage || !Array.isArray(firstPage.data)) {
    return { results: 0, data: [] }
  }

  const totalPages = firstPage.metadata?.numberOfPages ?? 1
  if (totalPages <= 1) {
    return firstPage
  }

  const pageNumbers: number[] = []
  for (let page = 2; page <= totalPages; page++) {
    pageNumbers.push(page)
  }

  const remainingPages = await Promise.all(
    pageNumbers.map((page) =>
      safeFetchJson<PaginatedProductsResponse>(
        `${baseUrl}/products?limit=50&page=${page}`,
        120
      )
    )
  )

  const seenIds = new Set<string>()
  const merged: ProductI[] = []

  const addItems = (items?: ProductI[]) => {
    if (!Array.isArray(items)) return
    for (const item of items) {
      if (item && item._id && !seenIds.has(item._id)) {
        seenIds.add(item._id)
        merged.push(item)
      }
    }
  }

  addItems(firstPage.data)
  for (const pageRes of remainingPages) {
    addItems(pageRes?.data)
  }

  return {
    ...firstPage,
    results: merged.length,
    data: merged,
  }
}

export async function getSpecificProduct(id: string): Promise<DataResponse<ProductI | null>> {
  if (!isValidObjectId(id)) {
    return { data: null }
  }
  return (
    (await safeFetchJson<DataResponse<ProductI | null>>(
      `${getApiBaseUrl()}/products/${id.trim()}`,
      120
    )) || { data: null }
  )
}

export async function getAllCategories(): Promise<DataResponse<allCategoriesI[]>> {
  return (
    (await safeFetchJson<DataResponse<allCategoriesI[]>>(
      `${getApiBaseUrl()}/categories`,
      300
    )) || { data: [] }
  )
}

export async function getAllBrands(): Promise<DataResponse<BrandsI[]>> {
  return (
    (await safeFetchJson<DataResponse<BrandsI[]>>(
      `${getApiBaseUrl()}/brands?limit=60`,
      300
    )) || { data: [] }
  )
}

export async function getSpecificBrand(brandId: string): Promise<DataResponse<BrandItemI | null>> {
  if (!isValidObjectId(brandId)) {
    return { data: null }
  }
  return (
    (await safeFetchJson<DataResponse<BrandItemI | null>>(
      `${getApiBaseUrl()}/brands/${brandId.trim()}`,
      120
    )) || { data: null }
  )
}

export async function getSpecificCategory(
  categoryId: string
): Promise<DataResponse<CategoryItemI | null>> {
  if (!isValidObjectId(categoryId)) {
    return { data: null }
  }
  return (
    (await safeFetchJson<DataResponse<CategoryItemI | null>>(
      `${getApiBaseUrl()}/categories/${categoryId.trim()}`,
      120
    )) || { data: null }
  )
}

export async function getAllSubCategories(): Promise<DataResponse<SubcategoryI[]>> {
  return (
    (await safeFetchJson<DataResponse<SubcategoryI[]>>(
      `${getApiBaseUrl()}/subcategories`,
      300
    )) || { data: [] }
  )
}
