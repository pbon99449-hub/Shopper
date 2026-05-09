export const colorSwatches = {
  Onyx: {
    className: "bg-zinc-900",
    hex: "#18181b",
  },
  Ocean: {
    className: "bg-sky-500",
    hex: "#0ea5e9",
  },
  Rose: {
    className: "bg-rose-400",
    hex: "#fb7185",
  },
  Amber: {
    className: "bg-amber-400",
    hex: "#f59e0b",
  },
};

export const colorOptions = Object.keys(colorSwatches);

export const priceRanges = [
  { value: "all", label: "All Prices" },
  { value: "under-50", label: "Under $50" },
  { value: "50-100", label: "$50 - $100" },
  { value: "100-200", label: "$100 - $200" },
  { value: "200-plus", label: "$200+" },
];

export function getProductColor(product) {
  return colorOptions[(product.id - 1) % colorOptions.length];
}

export function normalizeProduct(product) {
  const normalizedRating =
    typeof product.rating === "number"
      ? {
          rate: product.rating,
          count:
            product.reviews?.length ||
            product.ratingCount ||
            product.stock ||
            0,
        }
      : {
          rate: product.rating?.rate || 0,
          count: product.rating?.count || product.reviews?.length || 0,
        };

  return {
    ...product,
    image: product.thumbnail || product.image || product.images?.[0] || "",
    rating: normalizedRating,
    accentColor: getProductColor(product),
  };
}

export function formatCategoryLabel(value) {
  if (!value) {
    return "";
  }

  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function matchesPriceRange(price, range) {
  switch (range) {
    case "under-50":
      return price < 50;
    case "50-100":
      return price >= 50 && price <= 100;
    case "100-200":
      return price > 100 && price <= 200;
    case "200-plus":
      return price > 200;
    default:
      return true;
  }
}
