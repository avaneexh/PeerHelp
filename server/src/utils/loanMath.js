export const calculateExpectedReturn = (principal, interestRate, tenureMonths) =>
  principal + principal * (interestRate / 100) * (tenureMonths / 12);

export const getPaymentCount = (tenureMonths, frequency) => {
  if (frequency === "weekly") {
    return Math.max(1, Math.round(tenureMonths * 4));
  }

  if (frequency === "quarterly") {
    return Math.max(1, Math.ceil(tenureMonths / 3));
  }

  return Math.max(1, tenureMonths);
};

export const calculateEstimatedInstallment = (
  expectedReturn,
  tenureMonths,
  frequency,
  repaymentMode
) => {
  if (repaymentMode === "bullet") {
    return expectedReturn;
  }

  return expectedReturn / getPaymentCount(tenureMonths, frequency);
};

export const nextPaymentForFrequency = (fromDate, frequency) => {
  const nextDate = new Date(fromDate);

  if (frequency === "weekly") {
    nextDate.setDate(nextDate.getDate() + 7);
    return nextDate;
  }

  if (frequency === "quarterly") {
    nextDate.setMonth(nextDate.getMonth() + 3);
    return nextDate;
  }

  nextDate.setMonth(nextDate.getMonth() + 1);
  return nextDate;
};

export const calculateClosingDate = (fromDate, tenureMonths) => {
  const closingDate = new Date(fromDate);
  closingDate.setMonth(closingDate.getMonth() + Number(tenureMonths || 0));
  return closingDate;
};
