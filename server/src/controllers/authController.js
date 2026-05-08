import asyncHandler from "../utils/asyncHandler.js";
import { generateToken } from "../utils/token.js";
import User from "../models/User.js";

const authPayload = (user) => ({
  token: generateToken(user._id),
  user
});

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email, and password are required.");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(409);
    throw new Error("An account with this email already exists.");
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || "hybrid",
    companyEmail: email
  });

  res.status(201).json(authPayload(user));
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required.");
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password.");
  }

  user.password = undefined;
  res.json(authPayload(user));
});

export const getMe = asyncHandler(async (req, res) => {
  res.json(req.user);
});

