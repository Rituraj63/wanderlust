const express = require('express');
const app = express();
const users = require("./routes/user.js")
const posts = require("./routes/posts.js");
const session = require('express-session');
const flash = require("connect-flash");
const path = require("path");


app.set("view-engine", "ejs");
app.set("views", path.join(__dirname,"views"));

const sessionOption = ({
    secret:"mysecretstring",
    resave:false,
    saveUninitialized:true,
});

app.use(session(sessionOption));
app.use(flash());

app.use((req,res,next)=>{
    res.locals.successMsg = req.flash("success");
    res.locals.errorMsg = req.flash("error");
    next();
})


app.get("/register",(req,res)=>{
    let {name="anonymouse"} = req.query;
    req.session.name = name;
    if(name==="anonymouse"){
        req.flash("error","some error occured");
    }else {
        req.flash("success","user registered successfully!");
    }
    
    res.redirect("/hello");
});

app.get("/hello",(req,res)=>{
    res.render("page.ejs",{name: req.session.name});
});


// app.get("/reqcount",(req,res)=>{
//     if(req.session.count){
//         req.session.count++;//req.session it checks session and for checking it we create a count variable.
//     }else {
//         req.session.count=1;
//     }    
//     res.send(`You sent a request ${req.session.count} times`);
// });



// app.get("/test",(req,res)=>{
//     res.send("test successful");
// })


app.listen(3000,()=>{
    console.log("server is listening on port 3000");
}); 