import { useEffect } from "react";
import { useSelector } from "react-redux";
import { selectCartBag } from "./cartSlice";

export function CartPersistence() {
  const bag = useSelector(selectCartBag);
  const customizations = useSelector((state) => state.cart.customizations || {});

  useEffect(() => {
    try {
      localStorage.setItem("craftestic-creator-bag", JSON.stringify(bag));
      localStorage.setItem("craftestic-creator-customizations", JSON.stringify(customizations));
    } catch (error) {
      console.warn("Unable to save the cart to local storage.", error);
    }
  }, [bag, customizations]);

  return null;
}
