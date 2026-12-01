const express = require('express');
const router = express.Router();

//Index route
router.get("/",(req,res)=>{
    res.send("GET for posts");
});

//show route
router.get("/:id",(req,res)=>{
    res.send("GET for show post id");
});

//post route
router.post("/",(req,res)=>{
    res.send("POST for posts");
});

//delete route
router.delete("/",(req,res)=>{
    res.send("GET for post");
});

module.exports = router;
