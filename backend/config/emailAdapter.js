
const nodemailer = require('nodemailer');

module.exports = {
    sendMail: async (options) => {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: {
          user: "hikmathamadou@gmail.com",
          pass: "wbbxiapilxllztim",
        },
      });

      console.log("OPTIONS:", options); 
  
      const mailOptions = {
        from: "TaskApp@gmail.com",
        to: options.to,
        subject: 'Activation de votre compte TaskApp',
        text: options.text,
      };
  
      return transporter.sendMail(mailOptions);
    },
};
