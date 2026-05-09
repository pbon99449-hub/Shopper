import { allProductCategories } from "../data/productCategories";
import { normalizeProduct } from "../utils/productHelpers";

const productSources = [
  {
    label: "DummyJSON Products API",
    type: "dummyjson",
    url: "https://dummyjson.com/products",
    categoriesUrl: "https://dummyjson.com/products/categories",
  },
];

async function fetchJson(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch from ${url}`);
  }

  return response.json();
}

function getProductsUrl(source, searchQuery = "") {
  const trimmedQuery = searchQuery.trim();

  if (source.type === "dummyjson" && trimmedQuery) {
    return `${source.url}/search`;
  }

  return source.url;
}

function createProductsQuery({ searchQuery = "", category = "", limit, skip, select } = {}) {
  const params = new URLSearchParams();

  if (searchQuery.trim()) {
    params.set("q", searchQuery.trim());
  }

  if (typeof limit === "number") {
    params.set("limit", String(limit));
  }

  if (typeof skip === "number") {
    params.set("skip", String(skip));
  }

  if (Array.isArray(select) && select.length) {
    params.set("select", select.join(","));
  }

  const queryString = params.toString();
  return category
    ? `${queryString ? `?${queryString}` : ""}`
    : `${queryString ? `?${queryString}` : ""}`;
}

async function getProductFromSource(source, productId) {
  return fetchJson(`${source.url}/${productId}`);
}

export async function getProducts({
  searchQuery = "",
  category = "",
  limit,
  skip,
  select,
} = {}) {
  let lastError = null;

  for (const source of productSources) {
    try {
      const baseUrl = searchQuery.trim()
        ? getProductsUrl(source, searchQuery)
        : category
          ? `${source.url}/category/${encodeURIComponent(category)}`
          : source.url;
      const requestUrl = `${baseUrl}${createProductsQuery({
        searchQuery,
        category,
        limit,
        skip,
        select,
      })}`;
      const response = await fetchJson(requestUrl);
      const products = source.type === "dummyjson" ? response.products || [] : response;

      return {
        products: products.map(normalizeProduct),
        source: searchQuery.trim() ? `${source.label} Search API` : source.label,
        total: response.total ?? products.length,
        skip: response.skip ?? skip ?? 0,
        limit: response.limit ?? limit ?? products.length,
      };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Failed to fetch products");
}

export async function getProduct(productId) {
  let lastError = null;

  for (const source of productSources) {
    try {
      const product = await getProductFromSource(source, productId);

      if (!product) {
        continue;
      }

      return {
        product: normalizeProduct(product),
        source: source.label,
      };
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error("Failed to fetch product");
}

export async function getCategories() {
  let lastError = null;

  for (const source of productSources) {
    try {
      const response = await fetchJson(source.categoriesUrl);

      return {
        categories: response.map((category) => ({
          slug: category.slug,
          name: category.name,
          url: category.url,
        })),
        source: source.label,
      };
    } catch (error) {
      lastError = error;
    }
  }

  if (allProductCategories.length) {
    return {
      categories: allProductCategories,
      source: "Local categories fallback",
    };
  }

  throw lastError || new Error("Failed to fetch categories");
}
