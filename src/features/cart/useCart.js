import { useDispatch, useSelector } from "react-redux";
import { useProducts } from "@/features/products/useProducts";
import { addToCart, selectCartBag } from "./cartSlice";

export function useCart() {
  const dispatch = useDispatch();
  const bag = useSelector(selectCartBag);
  const customizations = useSelector((state) => state.cart.customizations || {});
  const { products } = useProducts();
  const lines = Object.entries(bag).map(([key, qty]) => {
    const productId = customizations[key]?.productId || key.split("::")[0];
    const product = products.find((item) => item.id === productId);
    return product ? { key, qty, product, ...(customizations[key] || { selections: {}, extra: 0 }) } : null;
  }).filter(Boolean);
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const total = lines.reduce((sum, line) => sum + (line.product.price + (line.extra || 0)) * line.qty, 0);

  return {
    bag,
    products,
    customizations,
    lines,
    add: (id, amount = 1, customization, extra = 0, lineId, eventSlug) =>
      dispatch(addToCart({ id, amount, customization, extra, lineId, eventSlug })),
    count,
    total,
  };
}
