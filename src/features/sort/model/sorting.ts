export type SortPriceValue = null | "upscale" | "descale";

const getSortingCarwashes = <T extends { price?: number }>(
  carwashes: T[],
  price: SortPriceValue,
): T[] => {
  if (price === null) return [...carwashes];

  return [...carwashes].sort((carwashA, carwashB) => {
    if (carwashA.price === undefined && carwashB.price === undefined) return 0;
    if (carwashA.price === undefined) return 1;
    if (carwashB.price === undefined) return -1;

    return price === "upscale"
      ? carwashA.price - carwashB.price
      : carwashB.price - carwashA.price;
  });
};

export default getSortingCarwashes;