// isme hum logged in user ki information get me api se lenge
const jwt = require('jsonwebtoken');
const tokenBlacklistModel = require('../models/Blacklist.model');


async function authUser(req, res, next) {
    const token = req.cookies?.token;

    if (!token) {
        console.log("AUTH DEBUG: Token missing");
        return res.status(401).json({ message: "Unauthorized" });
    }

    try {
        const isBlackListed = await tokenBlacklistModel.findOne({ token });

        if (isBlackListed) {
            console.log("AUTH DEBUG: Token is blacklisted");
            return res.status(401).json({ message: "Unauthorized" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        console.log("AUTH DEBUG: JWT verified successfully");

        req.user = decoded;
        return next();

    } catch (err) {
        console.log("AUTH DEBUG: JWT/DB error:", err.name, err.message);
        return res.status(401).json({ message: "Unauthorized" });
    }
}



module.exports = {authUser};

