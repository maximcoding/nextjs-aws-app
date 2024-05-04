export const discountCalc = (mediaBudget: number) => {
  let discountMultiplier = 0;
  switch (true) {
    case mediaBudget <= 200 && mediaBudget >= 150:
      discountMultiplier = 0.011;
      break;
    case mediaBudget <= 700 && mediaBudget >= 200:
      discountMultiplier = 0.024;
      break;
    case mediaBudget <= 1000 && mediaBudget >= 700:
      discountMultiplier = 0.028;
      break;
    case mediaBudget <= 1500 && mediaBudget >= 1000:
      discountMultiplier = 0.03;
      break;
    case mediaBudget <= 5000 && mediaBudget >= 1500:
      discountMultiplier = 0.032;
      break;
    case mediaBudget <= 100:
    default:
      discountMultiplier = 0;
  }
  return Math.round(mediaBudget * discountMultiplier);
};
