# ISR & SSR Demo with Next.js

A demonstration of Incremental Static Regeneration (ISR) and Server-Side Rendering (SSR) using Next.js 15 with on-demand revalidation.

## Overview

This project showcases two caching strategies working together:

- **Products 1-10**: Prerendered at build time using **ISR** (Incremental Static Regeneration)
- **Products 11+**: Rendered on-demand using **SSR** (Server-Side Rendering)
- **All products**: Use Next.js fetch cache with tags for data caching
- **On-demand revalidation**: Invalidate caches via API endpoint

## Architecture

### Caching Layers

1. **Next.js Fetch Cache** (Data Layer)
   - All product data fetched from DummyJSON API
   - Cached with tags: `product-{id}`
   - Invalidated via `revalidateTag()`

2. **ISR Page Cache** (HTML Layer - Products 1-10 only)
   - Static HTML pages prerendered at build time
   - Stored in CDN
   - Invalidated via `revalidatePath()`

3. **React Request Memoization**
   - Uses React's `cache()` function
   - Deduplicates multiple calls to `getProduct()` within the same request
   - Prevents duplicate fetches in `generateMetadata()` and page component

### Products 1-10 (ISR)

```
Request → ISR Page Cache (HTML) → Next.js Fetch Cache (Data) → DummyJSON API
```

- ✅ Prerendered at build time via `generateStaticParams()`
- ✅ Static HTML served from CDN (fast!)
- ✅ Both cache layers (fetch cache + page cache) invalidated on revalidation
- ✅ No time-based revalidation - only on-demand

### Products 11+ (SSR)

```
Request → Server Render → Next.js Fetch Cache (Data) → DummyJSON API
```

- ✅ Rendered on first request
- ✅ Data cached with fetch cache
- ✅ Only fetch cache invalidated on revalidation
- ✅ No time-based revalidation - only on-demand

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Build for Production

```bash
npm run build
npm run start
```

During build, you'll see products 1-10 being prerendered:

```
○ (Static)   /products/1
○ (Static)   /products/2
...
○ (Static)   /products/10
ƒ (Dynamic)  /products/[id]
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Homepage with product links
│   ├── products/[id]/page.tsx      # Product detail page (ISR + SSR)
│   └── api/revalidate/route.ts     # On-demand revalidation endpoint
└── lib/
    └── products.ts                  # Data fetching functions
```

### Key Files

- **`src/lib/products.ts`**: Data fetching with Next.js fetch cache and React `cache()` wrapper
- **`src/app/products/[id]/page.tsx`**: Product page with `generateStaticParams()` and `force-dynamic` config
- **`src/app/api/revalidate/route.ts`**: Revalidation endpoint that handles both cache layers

## On-Demand Revalidation

### API Endpoint

**POST** `/api/revalidate`

```bash
# Revalidate a specific product
curl -X POST http://localhost:3000/api/revalidate \
  -H "Content-Type: application/json" \
  -d '{"productId": "1"}'
```

### With Secret Token (Production)

Set `REVALIDATE_SECRET` environment variable:

```bash
REVALIDATE_SECRET=your-secret-token
```

Then include it in requests:

```bash
curl -X POST https://your-domain.vercel.app/api/revalidate \
  -H "Content-Type: application/json" \
  -d '{"productId": "1", "secret": "your-secret-token"}'
```

### How It Works

**For Products 1-10 (ISR):**
1. `revalidateTag('product-{id}')` - Clears fetch cache (data)
2. `revalidatePath('/products/{id}')` - Clears ISR page cache (HTML)
3. Next request regenerates both caches

**For Products 11+ (SSR):**
1. `revalidateTag('product-{id}')` - Clears fetch cache (data)
2. Next request fetches fresh data from API

## Caching Strategy Details

### Fetch Cache Configuration

```typescript
fetch(`https://dummyjson.com/products/${id}`, {
  cache: "force-cache",
  next: { tags: [`product-${id}`] },
});
```

- `force-cache`: Data is cached indefinitely
- `tags`: Allows targeted invalidation via `revalidateTag()`

### Page Configuration

```typescript
export const dynamicParams = true;
```

- `dynamicParams`: Allows non-prerendered params to be rendered on-demand

### Request Deduplication

```typescript
export const getProduct = cache(async (id: string) => {
  // ... fetch logic
});
```

React's `cache()` ensures that multiple calls to `getProduct(id)` within the same request (e.g., from `generateMetadata()` and the page component) only execute once.

## Data Source

Product data is fetched from [DummyJSON API](https://dummyjson.com) - a free fake REST API for testing and prototyping.

- Endpoint: `https://dummyjson.com/products/{id}`
- Products 1-30 are available in the API

## Environment Variables

### Optional Variables

- `REVALIDATE_SECRET`: Secret token to protect the revalidation endpoint (recommended for production)

## Deployment

### Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-repo)

The app is optimized for Vercel:
- Products 1-10 are prerendered at build time
- ISR pages are served from Vercel's Edge Network
- On-demand revalidation works seamlessly

### Post-Deployment

1. Set `REVALIDATE_SECRET` environment variable in Vercel dashboard
2. Test revalidation endpoint:

```bash
curl -X POST https://your-app.vercel.app/api/revalidate \
  -H "Content-Type: application/json" \
  -d '{"productId": "1", "secret": "your-secret-token"}'
```

## Testing the App

### 1. View Products

- Visit [http://localhost:3000](http://localhost:3000)
- Click on any product link
- Notice the cache strategy badge (ISR for 1-10, SSR for 11+)

### 2. Check Generated Timestamp

Each product page shows "Generated at" timestamp in the cache information section.

### 3. Revalidate a Product

```bash
curl -X POST http://localhost:3000/api/revalidate \
  -H "Content-Type: application/json" \
  -d '{"productId": "1"}'
```

### 4. Refresh the Product Page

The timestamp should update, showing the cache was invalidated and regenerated.

## Key Concepts

### ISR (Incremental Static Regeneration)
- Pages are statically generated at build time
- Served from CDN (fast!)
- Can be regenerated on-demand without rebuilding entire site

### SSR (Server-Side Rendering)
- Pages are generated on each request
- Data can be cached to improve performance
- Useful for long-tail content that doesn't justify prerendering

### On-Demand Revalidation
- Invalidate specific pages/data without waiting for time-based revalidation
- Triggered by webhooks, admin actions, or content updates
- More efficient than time-based revalidation for frequently updated content

## Learn More

- [Next.js ISR Documentation](https://nextjs.org/docs/app/building-your-application/data-fetching/incremental-static-regeneration)
- [Next.js Caching Documentation](https://nextjs.org/docs/app/building-your-application/caching)
- [Revalidating Data](https://nextjs.org/docs/app/building-your-application/data-fetching/fetching-caching-and-revalidating#revalidating-data)
- [DummyJSON API](https://dummyjson.com)

## License

MIT
