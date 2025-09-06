const messageBird = require("messagebird")( process.env.MESSAGE_BIRD_API_KEY);  // MessageBird API key

exports.generateOTP = (otp_length) => {
    // Declare a digits variable
    // which stores all digits
    var digits = "0123456789";
    let OTP = "";
    for (let i = 0; i < otp_length; i++) {
      OTP += digits[Math.floor(Math.random() * 10)];
    }
    return OTP;
  };

exports.message_Bird = async ({contactNumber }, next) => {
try {
    const { phone } = contactNumber;
    const otp = this.generateOTP(6);
    const response = await messageBird.messages.create({
      originator: "MessageBird",
      recipients: [phone],
      body: `Your OTP is ${otp}`
    });
    console.log(response);
    return next();
  }
 catch (error) {
    next(error);
}
};