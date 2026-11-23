const express = require('express');
const router = express.Router();

const {registerUserController,loginUser,logoutUser,getMeController,isEmailDomainValid,verifyEmailOtp,resendOtpController} = require('../controllers/auth.controller');
const {authUser} = require('../middlewares/auth.middleware')

router.post('/register', registerUserController);
router.post('/verify-otp', verifyEmailOtp);
router.post('/resend-otp', resendOtpController);
router.post('/login', loginUser);

router.get('/logout', logoutUser);

router.get('/get-me',authUser,getMeController);

module.exports = router;