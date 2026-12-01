const express = require('express');
// const router = express();
const router = express.Router();


//Index route
router.get("/users",(req,res)=>{
    res.send("GET for users");
});

//show route
router.get("/users/:id",(req,res)=>{
    res.send("GET for show users id");
});

//post route
router.post("/users",(req,res)=>{
    res.send("POST for users");
});

//delete route
router.delete("/users",(req,res)=>{
    res.send("GET for users");
});


module.exports = router;