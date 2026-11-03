import express from "express";

import {
  getTrackingRequests,
  createTrackingRequest,
  updateTrackingRequest,
  getLiveLocations,
  updateLiveLocation,
  deleteLiveLocation,
} from "../controllers/visitTrackingController.js";

const router = express.Router();

router.get("/requests", getTrackingRequests);
router.post("/requests", createTrackingRequest);
router.put("/requests/:id", updateTrackingRequest);

router.get("/locations", getLiveLocations);
router.post("/locations", updateLiveLocation);
router.delete("/locations/:requestId", deleteLiveLocation);

export default router;