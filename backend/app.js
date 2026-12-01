if(process.env.NODE_ENV != "production"){
    require('dotenv').config({ path: require('path').join(__dirname, '.env') });
}

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";
const path  = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require("./utils/ExpressError.js");
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const flash = require('connect-flash');
const passport = require("passport");
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');
const bookingRoutes = require("./routes/bookings");





const listingRouter = require("./routes/listing.js");
const reviewRouter = require('./routes/review.js');
const userRouter = require("./routes/user.js");

let dbConnectPromise = null;
async function connectDB() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }
    if (!dbConnectPromise) {
        dbConnectPromise = mongoose.connect(dbUrl).then((conn) => {
            console.log("connection succcessful");
            return conn;
        }).catch((err) => {
            dbConnectPromise = null;
            console.log(err);
            throw err;
        });
    }
    return dbConnectPromise;
}

if (!process.env.VERCEL || process.env.ATLASDB_URL) {
    connectDB().catch(() => {});
}

app.set("trust proxy", 1);
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"../frontend/views"));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride("_method"));
app.engine('ejs',ejsMate);
app.use(express.static(path.join(__dirname,"../frontend/public")));

const sessionSecret = process.env.SECRET || "mysecretstring";
let sessionStore;
if (!process.env.VERCEL || process.env.ATLASDB_URL) {
    sessionStore = MongoStore.create({
        mongoUrl: dbUrl,
        crypto: {
            secret: sessionSecret,
        },
        touchAfter: 24 * 3600,
    });
    sessionStore.on("error", (err) => {
        console.log("ERROR in MONGO SESSION STORE", err);
    });
}

const sessionOptions = {
    store: sessionStore,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie:{
        maxAge: 7*24*60*60*1000,
        httpOnly:true,
   }
};

app.use(async (req, res, next) => {
    if (process.env.VERCEL && !process.env.ATLASDB_URL) {
        return next(new ExpressError(500, "Database not configured: set ATLASDB_URL in Vercel Environment Variables."));
    }
    try {
        await connectDB();
        next();
    } catch (err) {
        next(err);
    }
});

app.use(session(sessionOptions));
app.use(flash());



app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());//Used for,When once user autheticated (There is maintened a session for that user)
passport.deserializeUser(User.deserializeUser());//Used for,When user session expired


app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});


// app.get("/demouser",async (req,res)=>{
//     let fakeUser = new User({
//         email: "mrc@gmail.com",
//         username: "delta-student" 
//     });

//     let registeredUser = await User.register(fakeUser,"helloworld");//register is static method
//     res.send(registeredUser);
// });


 
app.get("/",(req,res)=>{
    res.redirect("/listings");
});

app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);
app.use("/bookings", bookingRoutes);





app.get("*",(req,res,next)=>{
    next(new ExpressError(404,"Page not found!"));
});

app.use((err,req,res,next)=>{
    let {statusCode=500,message="Something went wrong!"} = err;
    //res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs",{message});
});

if (!process.env.VERCEL && require.main === module) {
    app.listen(8080,()=>{
        console.log("server is listening on 8080");
    });
}

module.exports = app;
