import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false
    },
    role: {
      type: String,
      enum: ["lender", "borrower", "hybrid"],
      default: "hybrid"
    },
    city: {
      type: String,
      trim: true,
      default: ""
    },
    occupation: {
      type: String,
      trim: true,
      default: ""
    },
    monthlyIncome: {
      type: Number,
      default: 0,
      min: 0
    },
    investmentCapacity: {
      type: Number,
      default: 0,
      min: 0
    },
    riskAppetite: {
      type: String,
      enum: ["conservative", "balanced", "aggressive"],
      default: "balanced"
    },
    kycStatus: {
      type: String,
      enum: ["pending", "in-review", "verified", "rejected"],
      default: "pending"
    },
    companyName: {
      type: String,
      trim: true,
      default: ""
    },
    companyEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: ""
    },
    companyAddress: {
      type: String,
      default: ""
    },
    companyPhone: {
      type: String,
      default: ""
    },
    companyTaxId: {
      type: String,
      default: ""
    },
    bankAccountName: {
      type: String,
      default: ""
    },
    bankAccountNumber: {
      type: String,
      default: ""
    },
    bankIfsc: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.password;
        return ret;
      }
    }
  }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = function matchPassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;
