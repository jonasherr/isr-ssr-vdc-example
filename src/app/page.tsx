import Link from "next/link";
import { TOP_10_PRODUCT_IDS } from "@/lib/products";

export default function Home() {
  // Sample products to display
  const top10Products = TOP_10_PRODUCT_IDS; // All 10
  const nonTop10Samples = ["11", "15", "20", "25"];

  return (
    <div className="min-h-screen p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <h1 className="text-5xl font-bold mb-4">
            ISR & SSR Demo with Vercel Runtime Cache API
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Demonstrating Incremental Static Regeneration and Server-Side
            Rendering with on-demand revalidation using DummyJSON API
          </p>
        </header>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Top 10 Products (ISR) */}
          <section className="bg-green-50 dark:bg-green-950 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-2xl font-bold">Top 10 Products</h2>
              <span className="px-2 py-1 bg-green-600 text-white text-xs font-semibold rounded">
                ISR
              </span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
              Prerendered at build time with{" "}
              <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">
                generateStaticParams()
              </code>
              . Revalidated on-demand only.
            </p>
            <ul className="space-y-2">
              {top10Products.map((id) => (
                <li key={id}>
                  <Link
                    href={`/products/${id}`}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Product {id}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Other Products (SSR with Runtime Cache) */}
          <section className="bg-blue-50 dark:bg-blue-950 rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
              <h2 className="text-2xl font-bold">Other Products</h2>
              <span className="px-2 py-1 bg-blue-600 text-white text-xs font-semibold rounded">
                SSR + Runtime Cache
              </span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
              Rendered on-demand and cached using Vercel Runtime Cache API (
              <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">
                @vercel/functions
              </code>
              ). Revalidated on-demand only.
            </p>
            <ul className="space-y-2">
              {nonTop10Samples.map((id) => (
                <li key={id}>
                  <Link
                    href={`/products/${id}`}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Product {id}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Revalidation Info */}
        <section className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">On-Demand Revalidation</h2>
          <p className="mb-4 text-gray-700 dark:text-gray-300">
            Both caching strategies support on-demand revalidation via the API
            endpoint:
          </p>
          <div className="bg-white dark:bg-gray-800 rounded p-4 font-mono text-sm mb-4">
            <p className="mb-2">GET /api/revalidate?id=1</p>
            <p>POST /api/revalidate (body: {`{ "id": "1" }`})</p>
          </div>
          <ul className="list-disc list-inside space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <li>
              <strong>Top 10 products (1-10):</strong> Uses{" "}
              <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">
                revalidatePath()
              </code>{" "}
              to regenerate the static page
            </li>
            <li>
              <strong>Other products (11+):</strong> Uses{" "}
              <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">
                cache.expireTag()
              </code>{" "}
              from{" "}
              <code className="bg-gray-200 dark:bg-gray-800 px-1 rounded">
                @vercel/functions
              </code>{" "}
              to purge the Runtime Cache entry
            </li>
          </ul>
        </section>

        {/* Architecture Overview */}
        <section className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-4">Architecture Overview</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2 text-green-700 dark:text-green-400">
                ISR (Top 10)
              </h3>
              <ul className="text-sm space-y-1 text-gray-700 dark:text-gray-300">
                <li>• Prerendered at build time</li>
                <li>• Static HTML served from CDN</li>
                <li>• No time-based revalidation</li>
                <li>• On-demand revalidation only</li>
                <li>• Best for popular content</li>
                <li>• Uses Next.js ISR</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-blue-700 dark:text-blue-400">
                SSR + Runtime Cache (Others)
              </h3>
              <ul className="text-sm space-y-1 text-gray-700 dark:text-gray-300">
                <li>• Rendered on first request</li>
                <li>• Cached with Vercel Runtime Cache API</li>
                <li>• Tagged for invalidation</li>
                <li>• No time-based revalidation</li>
                <li>
                  • On-demand revalidation via{" "}
                  <code className="text-xs bg-gray-200 dark:bg-gray-800 px-1 rounded">
                    cache.expireTag()
                  </code>
                </li>
                <li>• Best for long-tail content</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Data Source */}
        <section className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 mt-8">
          <h2 className="text-2xl font-bold mb-4">Data Source</h2>
          <p className="text-gray-700 dark:text-gray-300">
            Product data is fetched from{" "}
            <a
              href="https://dummyjson.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline"
            >
              DummyJSON API
            </a>{" "}
            - a free fake REST API for testing and prototyping.
          </p>
        </section>
      </div>
    </div>
  );
}
