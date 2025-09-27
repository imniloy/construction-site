// app/product-details/[id]/page.tsx
"use client";

import React, { Suspense } from "react";
import ProductDetailsPage from "@/components/productDetails";

export default function ProductPage() {
  return (
    <Suspense
      fallback={<div className="p-4 text-center">Loading product...</div>}
    >
      <ProductDetailsPage />
    </Suspense>
  );
}
