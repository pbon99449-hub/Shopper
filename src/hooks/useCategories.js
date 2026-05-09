import { useEffect, useState } from "react";
import { getCategories } from "../services/productApi";

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [source, setSource] = useState("");

  useEffect(() => {
    let ignore = false;

    async function fetchCategories() {
      try {
        setLoading(true);
        setError("");
        const data = await getCategories();

        if (!ignore) {
          setCategories(data.categories);
          setSource(data.source);
        }
      } catch {
        if (!ignore) {
          setError("We couldn't load the categories right now. Please try again.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchCategories();

    return () => {
      ignore = true;
    };
  }, []);

  return { categories, loading, error, source };
}
