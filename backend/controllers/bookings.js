const Listing = require("../models/listing");
const Booking = require("../models/booking");

// Create Booking
module.exports.createBooking = async (req, res) => {

    const { checkIn, checkOut } = req.body;

    const start = new Date(checkIn);
    const end = new Date(checkOut);

    const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    if (!Number.isFinite(nights) || nights <= 0) {
        req.flash("error", "Check-out date must be after check-in date.");
        return res.redirect(`/listings/${req.params.id}`);
    }

    const listing = await Listing.findById(req.params.id);
    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listings");
    }

    // Check if dates already booked
    const existingBooking = await Booking.findOne({
        listing: req.params.id,
        checkIn: { $lt: checkOut },
        checkOut: { $gt: checkIn }
    });

    if(existingBooking){
        req.flash("error","These dates are already booked");
        return res.redirect(`/listings/${req.params.id}`);
    }

    const totalPrice = listing.price * nights;

    const booking = new Booking({
        listing: req.params.id,
        user: req.user._id,
        checkIn,
        checkOut,
        totalPrice
    });

    await booking.save();

    req.flash("success", `Booking successful! Total price: ₹${totalPrice}`);

    res.redirect(`/listings/${req.params.id}`);
};


// Show My Bookings
module.exports.myBookings = async (req, res) => {

    const bookings = await Booking.find({ user: req.user._id })
        .populate("listing");

    res.render("bookings/index.ejs", { bookings });

};


// Cancel Booking
module.exports.deleteBooking = async (req,res)=>{

    let {id} = req.params;

    await Booking.findByIdAndDelete(id);

    req.flash("success","Booking cancelled successfully");

    res.redirect("/bookings/my");

};