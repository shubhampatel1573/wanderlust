const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;

const geocodingClient = mbxGeocoding({ accessToken: mapToken });


module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
    console.log(req.user)
    // if(!req.isAuthenticated()){
    //     req.flash("error", "you must be logged in to create listing");
    //     return  res.redirect("/login");
    // }
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id).populate({ path: "reviews", populate: { path: "author" } }).populate("owner");
    if (!listing) {
        req.flash("error", "Listing Does Not Exist!");
        return res.redirect("/listings");
    }
    // console.log(listing);
    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res, next) => {
    // let {titile, description, image, price, country, location} = req.body;

    // let listings = req.body.listing;
    // console.log(listings);

    // if (!req.body.listing) {
    //     throw new ExpressError(400, "Send Valid data for listing")
    // }

    // let result = listingSchema.validate(req.body);
    // console.log(result);

    // if(result.error) {
    //     throw new ExpressError(400, result.error);
    // }

    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1,
    })
     .send()
    // console.log(response.body.features[0].geometry)

    const url = req.file.path;
    const filename = req.file.filename;

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };

    newListing.geometry= response.body.features[0].geometry;

    savedListing =  await newListing.save();
    console.log(savedListing);
    req.flash("success", "New Listing Created!")
    res.redirect("listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing Does Not Exist!");
        return res.redirect("/listings");
    }

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload/", "/upload/w_250/")
    console.log(originalImageUrl)

    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {

    // if (!req.body.listing) {
    //     throw new ExpressError(400, "Send Valid data for listing")
    // }
    let { id } = req.params;

    // let listing =  await Listing.findById(id);
    // if (!listing.owner._id.equals(res.locals.currUser._id)) {
    //     req.flash("error", "you don't have permission to access edit");
    //     return res.redirect(`/listings/${id}`)
    // }

    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if (typeof req.file !== "undefined") {
        const url = req.file.path;
        const filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated!")
    res.redirect(`/listings/${id}`)
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "Listing Deleted!")
    res.redirect("/listings");
};
