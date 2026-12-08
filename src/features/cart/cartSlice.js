import { createSlice } from "@reduxjs/toolkit";

function readSavedBag() {
  try {
    const savedBag = JSON.parse(localStorage.getItem("craftestic-creator-bag") || "{}");
    if (!savedBag || typeof savedBag !== "object" || Array.isArray(savedBag)) {
      return {};
    }

    return Object.fromEntries(
      Object.entries(savedBag).filter(
        ([id, quantity]) => typeof id === "string" && typeof quantity === "number" && quantity > 0,
      ),
    );
  } catch (error) {
    console.warn("Unable to restore the saved cart from local storage.", error);
    return {};
  }
}

export function makeLineKey(productId, customization = {}, eventSlug = "") { return `${productId}::${eventSlug || "regular"}::${JSON.stringify(customization || {})}`; }
function readSavedCustomizations() {
 try { const v=JSON.parse(localStorage.getItem("craftestic-creator-customizations")||"{}"); if(!v||typeof v!=="object"||Array.isArray(v))return {}; return Object.fromEntries(Object.entries(v).filter(([,x])=>x&&typeof x==="object"&&!Array.isArray(x)&&x.selections&&typeof x.selections==="object"&&!Array.isArray(x.selections)&&Number.isFinite(Number(x.extra))).map(([k,x])=>[k,{...x,extra:Number(x.extra)}])); } catch { return {}; }
}

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    bag: readSavedBag(),
    customizations: readSavedCustomizations(),
  },
  reducers: {
    addToCart(state, action) {
      const { id, amount = 1, customization, extra = 0, lineId, eventSlug } = action.payload;
      const key = lineId || makeLineKey(id, customization || {}, eventSlug || "");
      const nextQuantity = Math.max(0, (state.bag[key] || 0) + amount);

      if (nextQuantity === 0) {
        delete state.bag[key];
        delete state.customizations[key];
      } else {
        state.bag[key] = Math.min(nextQuantity, Math.max(0, Number(action.payload.stock ?? 20)));
      }
      if (customization || extra) {
        state.customizations[key] = { productId: id, selections: customization || {}, extra, eventSlug, offerPrice: action.payload.offerPrice };
      }
    },
  },
});

export const { addToCart } = cartSlice.actions;
export const selectCartBag = (state) => state.cart.bag;
export default cartSlice.reducer;
