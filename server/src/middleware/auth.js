import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401);
    return next(new Error("Authorization token missing."));
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      res.status(401);
      return next(new Error("User associated with this token was not found."));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    next(new Error("Invalid or expired token."));
  }
};

export default protect;

