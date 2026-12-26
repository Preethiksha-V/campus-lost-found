const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "..", ".env")
});

const { getTransporter } = require("../config/mailer");

async function testEmail() {
  try {
    console.log("========================================");
    console.log("VIT Lost & Found - SMTP Test");
    console.log("========================================");

    console.log("SMTP Host:", process.env.EMAIL_HOST);
    console.log("SMTP Port:", process.env.EMAIL_PORT);
    console.log("SMTP User:", process.env.EMAIL_USER);

    const transporter = await getTransporter();

    console.log("\nTesting SMTP connection...");

    if (typeof transporter.verify === "function") {
      await transporter.verify();
      console.log("✅ SMTP connection successful!");
    } else {
      console.log("⚠️ Transporter does not support verify().");
    }

    console.log("\nSending test email...");

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.EMAIL_USER,
      subject: "Campus Lost & Found - SMTP Test",
      text:
        "This is a test email from the VIT Campus Lost & Found Portal.\n\n" +
        "If you received this email, SMTP email configuration is working correctly."
    });

    console.log("✅ Test email sent successfully!");
    console.log("Message ID:", info.messageId);

    console.log("\n========================================");
    console.log("SMTP TEST PASSED");
    console.log("Check your VIT email inbox.");
    console.log("========================================");

  } catch (error) {
    console.error("\n❌ SMTP TEST FAILED");
    console.error("Error:", error.message);

    if (error.code) {
      console.error("Code:", error.code);
    }

    console.error("\nDo NOT share your email password/app password.");
  }
}

testEmail();