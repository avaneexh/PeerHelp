import mongoose from "mongoose";

const loanListingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    kind: {
      type: String,
      enum: ["lend", "borrow"],
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    purpose: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: [
        "working-capital",
        "inventory",
        "medical",
        "education",
        "equipment",
        "short-term",
        "growth",
        "personal",
        "emergency"
      ],
      default: "working-capital"
    },
    amount: {
      type: Number,
      required: true,
      min: 1
    },
    minimumCommitment: {
      type: Number,
      default: 0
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
    riskBand: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium"
    },
    borrowerScoreBand: {
      type: String,
      enum: ["excellent", "strong", "fair", "building"],
      default: "fair"
    },
    fundingSpeed: {
      type: String,
      enum: ["standard", "priority", "urgent"],
      default: "standard"
    },
    collateral: {
      type: String,
      default: ""
    },
    description: {
      type: String,
      default: ""
    },
    city: {
      type: String,
      default: ""
    },
    targetCloseDate: {
      type: Date
    },
    status: {
      type: String,
      enum: ["open", "matched", "closed"],
      default: "open"
    }
  },
  {
    timestamps: true
  }
);

const LoanListing = mongoose.model("LoanListing", loanListingSchema);

export default LoanListing;
