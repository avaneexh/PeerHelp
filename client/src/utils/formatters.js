export const formatCurrency = (amount, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 2
  }).format(Number(amount || 0));

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    : "-";

export const formatPercent = (value) => `${Number(value || 0).toFixed(1)}%`;

export const formatLabel = (value) =>
  String(value || "-")
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export const getPaymentCount = (tenureMonths, repaymentFrequency) => {
  if (repaymentFrequency === "weekly") {
    return Math.max(1, Math.round(Number(tenureMonths || 0) * 4));
  }

  if (repaymentFrequency === "quarterly") {
    return Math.max(1, Math.ceil(Number(tenureMonths || 0) / 3));
  }

  return Math.max(1, Number(tenureMonths || 1));
};

export const estimateExpectedReturn = (amount, interestRate, tenureMonths) =>
  Number(amount || 0) +
  Number(amount || 0) * (Number(interestRate || 0) / 100) * (Number(tenureMonths || 0) / 12);

export const estimateInstallment = ({
  amount,
  interestRate,
  tenureMonths,
  repaymentFrequency,
  repaymentMode
}) => {
  const expectedReturn = estimateExpectedReturn(amount, interestRate, tenureMonths);

  if (repaymentMode === "bullet") {
    return expectedReturn;
  }

  return expectedReturn / getPaymentCount(tenureMonths, repaymentFrequency);
};

export const buildShareUrl = (sharePath) => {
  if (typeof window === "undefined") {
    return sharePath;
  }

  return `${window.location.origin}${sharePath}`;
};
