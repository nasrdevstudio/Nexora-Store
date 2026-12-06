import { NextResponse } from "next/server"
import { getAllCategories, getProducts } from "@/services/productServices"
import { normalizeProductImages } from "@/lib/images"

export async function GET() {
  try {
    const [productsRes, categoriesRes] = await Promise.all([
      getProducts(),
      getAllCategories(),
    ])

    const normalizedProducts = Array.isArray(productsRes?.data)
      ? productsRes.data.map((product) => normalizeProductImages(product))
      : []

    return NextResponse.json(
      {
        products: normalizedProducts,
        categories: categoriesRes?.data || [],
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=120, stale-while-revalidate=300",
        },
      }
    )
  } catch {
    return NextResponse.json({ products: [], categories: [] }, { status: 200 })
  }
}
