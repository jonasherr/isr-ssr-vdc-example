import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isTop10Product } from "@/lib/products";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productId, secret } = body;

    const REVALIDATE_SECRET = process.env.REVALIDATE_SECRET;
    if (REVALIDATE_SECRET && secret !== REVALIDATE_SECRET) {
      return NextResponse.json(
        { message: "Invalid secret token" },
        { status: 401 },
      );
    }

    if (!productId) {
      return NextResponse.json(
        { message: "Missing product id in request body" },
        { status: 400 },
      );
    }

    const isTopProduct = isTop10Product(productId);

    revalidateTag(`product-${productId}`);
    revalidatePath(`/products/${productId}`);

    return NextResponse.json({
      revalidated: true,
      productId,
      strategy: isTopProduct ? "ISR" : "SSR",
      message: `Expired cache for product ${productId}`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Revalidation error:", error);
    return NextResponse.json(
      {
        message: "Error revalidating",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
