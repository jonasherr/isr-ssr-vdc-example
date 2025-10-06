import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProduct, isTop10Product, TOP_10_PRODUCT_IDS } from "@/lib/products";

interface ProductPageProps {
  params: Promise<{
    id: string;
  }>;
}

// Generate static params for the top 10 products at build time
export async function generateStaticParams() {
  // Return the top 10 product IDs to be prerendered
  return TOP_10_PRODUCT_IDS.map((id) => ({
    id,
  }));
}

// Products 1-10 are still prerendered at build time via generateStaticParams (ISR)
// Products 11+ are rendered dynamically at runtime (SSR)
export const dynamicParams = true; // Allow non-prerendered params (SSR fallback)

// Generate metadata for the product page
export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  return {
    title: product.title,
    description: product.description,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    notFound();
  }

  const isPopular = isTop10Product(id);
  const cacheStrategy = isPopular
    ? "ISR (Prerendered)"
    : "SSR with Runtime Cache";

  return (
    <div className="min-h-screen p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="mb-4">
          <a href="/" className="text-blue-600 hover:underline">
            ← Back to Home
          </a>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          <div className="mb-4">
            <span
              className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                isPopular
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                  : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
              }`}
            >
              {cacheStrategy}
            </span>
            {isPopular && (
              <span className="ml-2 inline-block px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                Top 10
              </span>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-6">
            <div>
              <Image
                src={product.thumbnail}
                alt={product.title}
                width={400}
                height={400}
                className="rounded-lg w-full object-cover"
                priority
              />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-4">{product.title}</h1>

              <div className="mb-4">
                <p className="text-3xl font-semibold text-green-600 dark:text-green-400">
                  ${product.price.toFixed(2)}
                </p>
                {product.discountPercentage > 0 && (
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {product.discountPercentage}% off
                  </p>
                )}
              </div>

              <div className="mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-yellow-500">★</span>
                  <span className="font-medium">
                    {product.rating.toFixed(1)}
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">/ 5</span>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Stock:</strong> {product.stock} units available
                </p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Description</h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-2">Details</h2>
            <dl className="grid grid-cols-2 gap-4">
              <div>
                <dt className="font-medium text-gray-600 dark:text-gray-400">
                  Product ID
                </dt>
                <dd className="text-gray-900 dark:text-gray-100">
                  {product.id}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600 dark:text-gray-400">
                  Brand
                </dt>
                <dd className="text-gray-900 dark:text-gray-100">
                  {product.brand}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600 dark:text-gray-400">
                  Category
                </dt>
                <dd className="text-gray-900 dark:text-gray-100">
                  {product.category}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600 dark:text-gray-400">
                  Rating
                </dt>
                <dd className="text-gray-900 dark:text-gray-100">
                  {product.rating} / 5
                </dd>
              </div>
            </dl>
          </div>

          <div className="border-t pt-6 mt-6">
            <h3 className="text-lg font-semibold mb-3">Cache Information</h3>
            <div className="bg-gray-50 dark:bg-gray-900 rounded p-4 space-y-2 text-sm">
              {isPopular ? (
                <>
                  <p>
                    <strong>Strategy:</strong> Incremental Static Regeneration
                    (ISR)
                  </p>
                  <p>
                    <strong>Behavior:</strong> This page was prerendered at
                    build time as one of the top 10 products.
                  </p>
                  <p>
                    <strong>Revalidation:</strong> On-demand only via{" "}
                    <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">
                      /api/revalidate?id={id}
                    </code>
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>Strategy:</strong> Server-Side Rendering (SSR) with
                    Vercel Runtime Cache API
                  </p>
                  <p>
                    <strong>Behavior:</strong> This page is rendered on-demand
                    and cached using Vercel's Runtime Cache API (
                    <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">
                      @vercel/functions
                    </code>
                    ) with tag:{" "}
                    <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">
                      product-{id}
                    </code>
                  </p>
                  <p>
                    <strong>Revalidation:</strong> On-demand only via{" "}
                    <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">
                      /api/revalidate?id={id}
                    </code>
                  </p>
                </>
              )}
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Generated at: {new Date().toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
