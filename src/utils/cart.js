export const getCart = () => {
  return JSON.parse(localStorage.getItem("cart")) || [];
};

export const saveCart = (cart) => {
  localStorage.setItem("cart", JSON.stringify(cart));
};

export const getHistory = () => {
  return JSON.parse(localStorage.getItem("history")) || [];
};

export const saveHistory = (history) => {
  localStorage.setItem("history", JSON.stringify(history));
};
