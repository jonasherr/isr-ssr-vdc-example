import { cache } from "react";

// Product type based on DummyJSON API structure
export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
}

// List of top 10 most popular product IDs (for static generation with ISR)
export const TOP_10_PRODUCT_IDS = Array.from({ length: 10 }, (_, i) =>
  String(i + 1),
);

// Fetch a product from DummyJSON API
// All products use Next.js fetch cache with tags for revalidation
// Wrapped with React's cache() to deduplicate calls within the same request
export const getProduct = cache(async (id: string): Promise<Product | null> => {
  const response = await fetch(`https://dummyjson.com/products/${id}`, {
    cache: "force-cache",
    next: { tags: [`product-${id}`] },
  });

  if (!response.ok) {
    return null;
  }

  const product: Product = await response.json();

  return product;
});

// Fetch all products (used for generating static params)
export async function getAllProducts(): Promise<Product[]> {
  try {
    const response = await fetch("https://dummyjson.com/products?limit=10");
    const data = await response.json();
    return data.products;
  } catch (error) {
    console.error("Error fetching all products:", error);
    return [];
  }
}

// Helper to check if a product is in the top 10
export function isTop10Product(id: string): boolean {
  return TOP_10_PRODUCT_IDS.includes(id);
}
