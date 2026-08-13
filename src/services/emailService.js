const transport = require("../config/email");

const nodemailer = require("nodemailer")


const sendMail = async ({ to, subject, text, html})=>{
    const mailOption={
        from: process.env.EMAIL,
        to,
        subject,
        text,
        html,
    };
    const info = await transport.sendMail(mailOption);
    return info;

}

module.exports = sendMail;