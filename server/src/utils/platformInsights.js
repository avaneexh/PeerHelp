export const readinessFields = [
  "companyName",
  "companyEmail",
  "companyAddress",
  "companyPhone",
  "companyTaxId",
  "bankAccountName",
  "bankAccountNumber",
  "bankIfsc",
  "city",
  "occupation"
];

const kycBonusMap = {
  pending: 6,
  "in-review": 12,
  verified: 24,
  rejected: -18
};

export const calculateProfileCompletion = (user) => {
  const completedFields = readinessFields.filter((field) => {
    const value = user?.[field];
    return typeof value === "number" ? value > 0 : Boolean(value);
  }).length;

  return Math.round((completedFields / readinessFields.length) * 100);
};

export const calculateTrustScore = (user) => {
  const completionScore = calculateProfileCompletion(user) * 0.38;
  const kycScore = kycBonusMap[user?.kycStatus] ?? kycBonusMap.pending;
  const financeScore =
    (Number(user?.monthlyIncome || 0) > 0 ? 8 : 0) +
    (Number(user?.investmentCapacity || 0) > 0 ? 12 : 0);
  const roleScore = user?.role === "hybrid" ? 10 : 7;

  return Math.max(
    18,
    Math.min(99, Math.round(28 + completionScore + kycScore + financeScore + roleScore))
  );
};
