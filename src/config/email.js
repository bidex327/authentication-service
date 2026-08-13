const nnodemailer = require("nodemailer");

const transport = nnodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.EMAIL_PASS,
  },
  tls:{
    rejectUnauthorized: false,
  }
});

module.exports = transport;
