const THOUSAND = 1000;
const MILLION = THOUSAND * THOUSAND;

const convertStatistic = (value: number) => {
  const isInThousands = value >= THOUSAND;
  const isInMillions = value >= MILLION;

  if (isInMillions) {
    return `${Number(value / MILLION).toFixed(2)}M`;
  }

  if (isInThousands) {
    return `${Number(value / THOUSAND).toFixed(2)}K`;
  }

  return `${value}`;
};

const convertCentsToDollars = (value: number) => Number(value / 100);

export { convertCentsToDollars, convertStatistic };
