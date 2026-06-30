const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require("./db.js");
const app = require("./server.js");

app.post("/signup", async (req, res) => {
    try{
        const {name, email, password, role} = req.body;

        const existuser = await User.findOne({email});
        if(existuser) return res.status(400).json({mdg:"already existing user"});

        const hashedpassword = await bcrypt.hash(password, 10);

        const newUser = new User({name, email,  password: hashedpassword, role: role || "user"});
        await newUser.save();
        res.status(201).json({msg: "user created succesfully"});
    }
    catch(err){
        res.status(500).json({error: err.message});
    }
});

app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({email});
    if(!user) return res.status(400).json({msg: "user not found"});

    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch) return res.status(400).json({msg: "invalid credintial"});

    const token = jwt.sign({id: user._id}, "secretkey", {expiresIn: "1h"});
    res.json({msg: "login successful", token});
});

function auth(req, res, next){
    const token = req.header("Authorization")?.replace("Bearer ","");
    if(!token) return res.status(401).json({msg:"No Token, access denied"});

    if(blackList.includes(token)) return res.status(401).json({msg:"token expired logging again"});

    try{
        const verified = jwt.verify(token, "secretkey");
        req.user = verified;
        next();
    }
    catch(err){
        res.status(400).json({msg:"invalid token"});
    }
}

function onlyAdmin(req, res, next){
    if(req.user.role != "admin") return res.status(403).json({msg:"access denied! only admin"});
    next();
}

app.get('/profile', auth, async (req, res) => {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
});

app.get('/admin', auth, onlyAdmin, (req, res) => {
   res.json({msg:"Welcome Admin"}); 
}); 

app.get('/user', async (req, res) => {
    const user = await User.find();
    res.json(user);
});
const blackList = [];

app.post('/logout', auth, (req, res) => {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    blackList.push(token);
    res.json({msg: "logged out"});
});
