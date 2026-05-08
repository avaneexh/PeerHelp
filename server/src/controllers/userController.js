import asyncHandler from "../utils/asyncHandler.js";
import User from "../models/User.js";

const updatableFields = [
  "name",
  "role",
  "city",
  "occupation",
  "monthlyIncome",
  "investmentCapacity",
  "riskAppetite",
  "kycStatus",
  "companyName",
  "companyEmail",
  "companyAddress",
  "companyPhone",
  "companyTaxId",
  "bankAccountName",
  "bankAccountNumber",
  "bankIfsc"
];

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await User.findById(req.user._id);
  res.json(profile);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  updatableFields.forEach((field) => {
    if (field in req.body) {
      user[field] = req.body[field];
    }
  });

  const updatedUser = await user.save();
  res.json(updatedUser);
});
