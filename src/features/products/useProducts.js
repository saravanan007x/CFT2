import { useEffect, useState } from "react";
import {
  fetchStorefrontProducts,
  getStorefrontSnapshot,
  subscribeStorefrontProducts,
} from "@/features/admin/api/storefront";

export function useProducts() {
  const [products, setProducts] = useState(getStorefrontSnapshot);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeStorefrontProducts((next) => {
      if (!active) return;
      setProducts(next);
      setLoading(false);
    });

    if (!getStorefrontSnapshot().length) setLoading(true);
    fetchStorefrontProducts()
      .then((next) => {
        if (!active) return;
        setProducts(next);
        setError("");
      })
      .catch((nextError) => {
        if (!active) return;
        setError(nextError.message || "Unable to load products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return {
    products,
    loading,
    error,
    refresh: fetchStorefrontProducts,
    getById: (id) => products.find((product) => product.id === id),
  };
}
