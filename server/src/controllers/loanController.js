import asyncHandler from "../utils/asyncHandler.js";
import LoanAgreement from "../models/LoanAgreement.js";
import LoanListing from "../models/LoanListing.js";
import {
  calculateClosingDate,
  calculateEstimatedInstallment,
  calculateExpectedReturn,
  nextPaymentForFrequency
} from "../utils/loanMath.js";

export const getListings = asyncHandler(async (req, res) => {
  const query = {};

  if (req.query.kind) {
    query.kind = req.query.kind;
  }

  if (req.query.riskBand) {
    query.riskBand = req.query.riskBand;
  }

  if (req.query.category) {
    query.category = req.query.category;
  }

  if (req.query.status) {
    query.status = req.query.status;
  } else {
    query.status = "open";
  }

  if (req.query.city) {
    query.city = new RegExp(req.query.city, "i");
  }

  if (req.query.search) {
    const pattern = new RegExp(req.query.search, "i");
    query.$or = [
      { title: pattern },
      { purpose: pattern },
      { description: pattern },
      { city: pattern },
      { collateral: pattern }
    ];
  }

  const listings = await LoanListing.find(query)
    .populate(
      "owner",
      "name email companyName companyPhone role city kycStatus riskAppetite"
    )
    .sort({ createdAt: -1 });

  res.json(listings);
});

export const getMyListings = asyncHandler(async (req, res) => {
  const listings = await LoanListing.find({ owner: req.user._id })
    .sort({ createdAt: -1 });

  res.json(listings);
});

export const createListing = asyncHandler(async (req, res) => {
  const {
    kind,
    title,
    purpose,
    category,
    amount,
    minimumCommitment,
    interestRate,
    tenureMonths,
    repaymentFrequency,
    repaymentMode,
    riskBand,
    borrowerScoreBand,
    fundingSpeed,
    collateral,
    description,
    city,
    targetCloseDate
  } = req.body;

  if (!kind || !title || !purpose || !amount || !interestRate || !tenureMonths) {
    res.status(400);
    throw new Error("Kind, title, purpose, amount, interest rate, and tenure are required.");
  }

  if (Number(minimumCommitment || 0) > Number(amount)) {
    res.status(400);
    throw new Error("Minimum commitment cannot be greater than the listing amount.");
  }

  const listing = await LoanListing.create({
    owner: req.user._id,
    kind,
    title,
    purpose,
    category,
    amount,
    minimumCommitment,
    interestRate,
    tenureMonths,
    repaymentFrequency,
    repaymentMode,
    riskBand,
    borrowerScoreBand,
    fundingSpeed,
    collateral,
    description,
    city,
    targetCloseDate
  });

  const populatedListing = await LoanListing.findById(listing._id).populate(
    "owner",
    "name email companyName companyPhone role city kycStatus riskAppetite"
  );

  res.status(201).json(populatedListing);
});

export const matchListing = asyncHandler(async (req, res) => {
  const listing = await LoanListing.findById(req.params.id);

  if (!listing) {
    res.status(404);
    throw new Error("Loan listing not found.");
  }

  if (listing.status !== "open") {
    res.status(409);
    throw new Error("This listing is no longer open for matching.");
  }

  if (String(listing.owner) === String(req.user._id)) {
    res.status(400);
    throw new Error("You cannot match your own listing.");
  }

  const lender = listing.kind === "borrow" ? req.user._id : listing.owner;
  const borrower = listing.kind === "borrow" ? listing.owner : req.user._id;
  const expectedReturn = calculateExpectedReturn(
    listing.amount,
    listing.interestRate,
    listing.tenureMonths
  );
  const agreementDate = new Date();

  const agreement = await LoanAgreement.create({
    listing: listing._id,
    lender,
    borrower,
    principal: listing.amount,
    interestRate: listing.interestRate,
    tenureMonths: listing.tenureMonths,
    repaymentFrequency: listing.repaymentFrequency,
    repaymentMode: listing.repaymentMode,
    agreementDate,
    nextPaymentDate: nextPaymentForFrequency(
      agreementDate,
      listing.repaymentFrequency
    ),
    closingDate: calculateClosingDate(agreementDate, listing.tenureMonths),
    expectedReturn,
    estimatedInstallment: calculateEstimatedInstallment(
      expectedReturn,
      listing.tenureMonths,
      listing.repaymentFrequency,
      listing.repaymentMode
    ),
    remainingBalance: expectedReturn,
    purpose: listing.purpose,
    category: listing.category,
    collateral: listing.collateral,
    lateFeeRate: listing.riskBand === "high" ? 3 : listing.riskBand === "medium" ? 2 : 1
  });

  listing.status = "matched";
  await listing.save();

  const populatedAgreement = await LoanAgreement.findById(agreement._id)
    .populate("listing")
    .populate("lender", "name email companyName companyPhone")
    .populate("borrower", "name email companyName companyPhone");

  res.status(201).json(populatedAgreement);
});

export const getAgreements = asyncHandler(async (req, res) => {
  const agreements = await LoanAgreement.find({
    $or: [{ lender: req.user._id }, { borrower: req.user._id }]
  })
    .populate("listing")
    .populate("lender", "name email companyName companyPhone")
    .populate("borrower", "name email companyName companyPhone")
    .sort({ createdAt: -1 });

  res.json(agreements);
});

export const addRepayment = asyncHandler(async (req, res) => {
  const { amount, method, note, paidOn } = req.body;
  const agreement = await LoanAgreement.findById(req.params.id);

  if (!agreement) {
    res.status(404);
    throw new Error("Loan agreement not found.");
  }

  const isParticipant =
    String(agreement.lender) === String(req.user._id) ||
    String(agreement.borrower) === String(req.user._id);

  if (!isParticipant) {
    res.status(403);
    throw new Error("You are not allowed to update this agreement.");
  }

  if (!amount || Number(amount) <= 0) {
    res.status(400);
    throw new Error("Repayment amount must be greater than zero.");
  }

  agreement.repayments.push({
    amount: Number(amount),
    method,
    note,
    paidOn: paidOn || new Date()
  });

  agreement.totalPaid = Number(agreement.totalPaid) + Number(amount);
  agreement.remainingBalance = Math.max(
    0,
    Number(agreement.expectedReturn) - Number(agreement.totalPaid)
  );
  agreement.status = agreement.remainingBalance === 0 ? "closed" : "active";

  if (agreement.status === "active") {
    agreement.nextPaymentDate = nextPaymentForFrequency(
      agreement.nextPaymentDate || new Date(),
      agreement.repaymentFrequency
    );
  }

  await agreement.save();

  const populatedAgreement = await LoanAgreement.findById(agreement._id)
    .populate("listing")
    .populate("lender", "name email companyName companyPhone")
    .populate("borrower", "name email companyName companyPhone");

  res.json(populatedAgreement);
});
