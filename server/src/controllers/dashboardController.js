import asyncHandler from "../utils/asyncHandler.js";
import LoanAgreement from "../models/LoanAgreement.js";
import LoanListing from "../models/LoanListing.js";
import User from "../models/User.js";
import {
  calculateProfileCompletion,
  calculateTrustScore
} from "../utils/platformInsights.js";

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const [
    user,
    myListings,
    agreements,
    recentListings,
    recentAgreements
  ] =
    await Promise.all([
      User.findById(req.user._id),
      LoanListing.find({ owner: req.user._id }),
      LoanAgreement.find({
        $or: [{ lender: req.user._id }, { borrower: req.user._id }]
      })
        .populate("lender", "name companyName")
        .populate("borrower", "name companyName")
        .populate("listing"),
      LoanListing.find({ owner: req.user._id })
        .sort({ createdAt: -1 })
        .limit(4),
      LoanAgreement.find({
        $or: [{ lender: req.user._id }, { borrower: req.user._id }]
      })
        .populate("lender", "name companyName")
        .populate("borrower", "name companyName")
        .sort({ createdAt: -1 })
        .limit(4),
    ]);

  const profileCompletion = calculateProfileCompletion(user);
  const trustScore = calculateTrustScore(user);
  const lendingExposure = agreements
    .filter((agreement) => String(agreement.lender?._id || agreement.lender) === String(req.user._id))
    .reduce((sum, agreement) => sum + Number(agreement.remainingBalance || 0), 0);
  const borrowingExposure = agreements
    .filter(
      (agreement) => String(agreement.borrower?._id || agreement.borrower) === String(req.user._id)
    )
    .reduce((sum, agreement) => sum + Number(agreement.remainingBalance || 0), 0);
  const nextThirtyDays = Date.now() + 1000 * 60 * 60 * 24 * 30;

  res.json({
    metrics: {
      activeAgreements: agreements.filter((agreement) => agreement.status === "active")
        .length,
      openListings: myListings.filter((listing) => listing.status === "open").length,
      totalOutstanding: agreements.reduce(
        (sum, agreement) => sum + Number(agreement.remainingBalance || 0),
        0
      ),
      totalRepaid: agreements.reduce(
        (sum, agreement) => sum + Number(agreement.totalPaid || 0),
        0
      ),
      lendingExposure,
      borrowingExposure,
      nextDueSoon: agreements.filter((agreement) => {
        const nextPaymentDate = agreement.nextPaymentDate
          ? new Date(agreement.nextPaymentDate).getTime()
          : null;
        return agreement.status === "active" && nextPaymentDate && nextPaymentDate <= nextThirtyDays;
      }).length
    },
    profileCompletion,
    userSnapshot: {
      role: user.role,
      city: user.city,
      kycStatus: user.kycStatus,
      riskAppetite: user.riskAppetite,
      monthlyIncome: user.monthlyIncome,
      investmentCapacity: user.investmentCapacity,
      trustScore
    },
    marketplacePulse: {
      borrowingRequests: myListings.filter((listing) => listing.kind === "borrow").length,
      lendingOffers: myListings.filter((listing) => listing.kind === "lend").length,
      urgentOpenListings: myListings.filter(
        (listing) => listing.status === "open" && listing.fundingSpeed === "urgent"
      ).length
    },
    recentListings,
    recentAgreements
  });
});
