import mongoose from "mongoose";

const repaymentSchema = new mongoose.Schema(
  {
    amount: {
      type: Number,
      required: true,
      min: 1
    },
    paidOn: {
      type: Date,
      default: Date.now
    },
    method: {
      type: String,
      enum: ["upi", "bank-transfer", "cash", "card", "other"],
      default: "bank-transfer"
    },
    note: {
      type: String,
      default: ""
    }
  },
  {
    _id: false
  }
);

const loanAgreementSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LoanListing",
      required: true
    },
    lender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    borrower: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    principal: {
      type: Number,
      required: true,
      min: 1
    },
    interestRate: {
      type: Number,
      required: true,
      min: 0
    },
    tenureMonths: {
      type: Number,
      required: true,
      min: 1
    },
    repaymentFrequency: {
      type: String,
      enum: ["weekly", "monthly", "quarterly"],
      default: "monthly"
    },
    repaymentMode: {
      type: String,
      enum: ["emi", "interest-only", "bullet"],
      default: "emi"
    },
    agreementDate: {
      type: Date,
      default: Date.now
    },
    nextPaymentDate: {
      type: Date
    },
    closingDate: {
      type: Date
    },
    expectedReturn: {
      type: Number,
      required: true
    },
    estimatedInstallment: {
      type: Number,
      default: 0
    },
    totalPaid: {
      type: Number,
      default: 0
    },
    remainingBalance: {
      type: Number,
      required: true
    },
    purpose: {
      type: String,
      default: ""
    },
    category: {
      type: String,
      default: ""
    },
    collateral: {
      type: String,
      default: ""
    },
    lateFeeRate: {
      type: Number,
      default: 0,
      min: 0
    },
    status: {
      type: String,
      enum: ["active", "closed", "overdue"],
      default: "active"
    },
    repayments: [repaymentSchema]
  },
  {
    timestamps: true
  }
);

const LoanAgreement = mongoose.model("LoanAgreement", loanAgreementSchema);

export default LoanAgreement;
