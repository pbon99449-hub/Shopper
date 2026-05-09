import { useEffect, useState } from "react";
import { getProduct, getProducts } from "../services/productApi";

export function useProducts(options = {}) {
  const {
    searchQuery = "",
    category = "",
    limit,
    skip,
    select = [],
  } = options;
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [source, setSource] = useState("");
  const [total, setTotal] = useState(0);
  const [pageMeta, setPageMeta] = useState({ skip: 0, limit: 0 });

  useEffect(() => {
    let ignore = false;

    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");
        const data = await getProducts({ searchQuery, category, limit, skip, select });

        if (!ignore) {
          setProducts(data.products);
          setSource(data.source);
          setTotal(data.total || 0);
          setPageMeta({
            skip: data.skip || 0,
            limit: data.limit || 0,
          });
        }
      } catch {
        if (!ignore) {
          setError("We couldn't load the collection right now. Please try again.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    return () => {
      ignore = true;
    };
  }, [category, limit, searchQuery, select.join(","), skip]);

  return {
    products,
    loading,
    error,
    source,
    total,
    skip: pageMeta.skip,
    limit: pageMeta.limit,
  };
}

export function useProduct(productId) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [source, setSource] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");
        const data = await getProduct(productId);

        if (!ignore) {
          setProduct(data.product);
          setSource(data.source);
        }
      } catch {
        if (!ignore) {
          setError("We couldn't find this product. Please head back to the shop.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => {
      ignore = true;
    };
  }, [productId]);

  return { product, loading, error, source };
}
