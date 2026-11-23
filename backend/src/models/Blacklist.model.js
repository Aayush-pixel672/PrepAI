const mongoose = require('mongoose');
const blacklistSchema = new mongoose.Schema({
    token:{
        type:String,
        required:[true,'Token is required'],

    }

});


module.exports = mongoose.model('blacklistToken',blacklistSchema);
