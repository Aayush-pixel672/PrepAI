// isme hum logged in user ki information get me api se lenge
const jwt = require('jsonwebtoken');
const tokenBlacklistModel = require('../models/Blacklist.model');

async function authUser(req,res,next){
    const token = req.cookies.token;
    if(!token){
        return res.status(401).json({message: 'Unauthorized'});
    }
    // agar token mil gaya to usko verify karenge usse pehle check karenge ki kahi wo blacklist toh nahi hai
    const isBlackListed = await tokenBlacklistModel.findOne({token});
    if(isBlackListed){
        return res.status(401).json({message: 'Unauthorized'});
    }
    try{
        const decoded = jwt.verify(token,process.env.JWT_SECRET)
        req.user = decoded;
        next();
    }catch(err){
        return res.status(401).json({message: 'Unauthorized'});  
    }
    console.log('auth middleware called');
}


module.exports = {authUser};

