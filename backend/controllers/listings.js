const Booking = require("../models/booking");
const Listing = require("../models/listing");


module.exports.index = async (req,res,next)=>{
    let allListings = await Listing.find({});
    res.render("listings/index.ejs",{allListings});
};


module.exports.renderNewForm = (req,res)=>{
    res.render("listings/new.ejs");
};


module.exports.newListing = async (req,res,next)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({
        path:"reviews",
        populate:{
            path:"author",
        },
    })
    .populate("owner");
    if(!listing){
        req.flash("error","Listing you requested for does not exsist!");
        return res.redirect("/listings");
    }


const bookings = await Booking.find({ listing: req.params.id });

let bookedDates = [];

bookings.forEach(b => {

    let start = new Date(b.checkIn);
    let end = new Date(b.checkOut);

    for(let d = new Date(start); d <= end; d.setDate(d.getDate()+1)){
        bookedDates.push(d.toISOString().split("T")[0]);
    }

});


    console.log(listing);
   res.render("listings/show.ejs",{listing, bookedDates: bookedDates || []});
};


module.exports.createListing = async (req,res,next)=>{

        //let {title,description,image,price,country,location} = req.body;
        let url = req.file.path;
        let filename = req.file.filename;
        const newListing = new Listing(req.body.listing);   
        newListing.owner = req.user._id;
        newListing.image = {url,filename};
        await newListing.save();
        req.flash("success","new listing created!");
        res.redirect("/listings");
    
};


module.exports.renderEditForm = async (req,res,next)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested for does not exsist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload","/upload/h_300,w_250");
    res.render("listings/edit.ejs",{listing, originalImageUrl});
};

// module.exports.updateListing = async (req,res,next)=>{
//     let {id} = req.params;
//     await Listing.findByIdAndUpdate(id,{...req.body.listing});
//     req.flash("success","Listing updated!");
//     res.redirect(`/listings/${id}`);
// };

 /*deepseek*/
 module.exports.updateListing = async (req, res, next) => {
    let { id } = req.params;

    // Find the listing by ID
    let listing = await Listing.findById(id);

    // If a new image is uploaded, update the image URL and filename
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
    }

    // Update other fields
    listing.title = req.body.listing.title;
    listing.description = req.body.listing.description;
    listing.price = req.body.listing.price;
    listing.location = req.body.listing.location;
    listing.country = req.body.listing.country;

    // Save the updated listing
    await listing.save();

    req.flash("success", "Listing updated!");
    res.redirect(`/listings/${id}`);
};
 /*deepseek*/


module.exports.destroyListing = async (req,res,next)=>{
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","Listing deleted!");
    res.redirect("/listings");
};