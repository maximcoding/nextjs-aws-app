interface CalculateBudgetParams {
  budget: number;
  serviceFee: number;
  numberOfDays?: number;
}

export default ({
  budget,
  serviceFee,
  numberOfDays = 30,
}: CalculateBudgetParams) => {
  // We only use the half of selected budget to purchase ads
  const campaignBudget = Math.floor((budget - serviceFee) / 2);

  const dailyBudget = Math.floor(campaignBudget / numberOfDays);

  return {
    campaignBudget,
    dailyBudget,
  };
};
