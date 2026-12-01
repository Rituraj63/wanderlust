const express = require("express");
const router = express.Router();
const bookingsController = require("../controllers/bookings");
const { isLoggedIn } = require("../middleware");

// show my bookings
router.get("/my", isLoggedIn, bookingsController.myBookings);

// create booking
router.post("/:id", isLoggedIn, bookingsController.createBooking);

// delete booking
router.delete("/:id", isLoggedIn, bookingsController.deleteBooking);

module.exports = router;