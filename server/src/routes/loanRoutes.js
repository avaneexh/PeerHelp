import express from "express";
import {
  addRepayment,
  createListing,
  getAgreements,
  getListings,
  getMyListings,
  matchListing
} from "../controllers/loanController.js";
import protect from "../middleware/auth.js";

const router = express.Router();

router.use(protect);
router.route("/listings").get(getListings).post(createListing);
router.get("/listings/mine", getMyListings);
router.post("/listings/:id/match", matchListing);
router.get("/agreements", getAgreements);
router.post("/agreements/:id/repayments", addRepayment);

export default router;

