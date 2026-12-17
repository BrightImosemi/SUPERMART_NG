const { BrevoClient } = require("@getbrevo/brevo");

const brevo = new BrevoClient({
    apiKey: process.env.BREVO_API_KEY
});

const sendEmail = async (email, subject, message) => {
    try {
        const response = await brevo.transactionalEmails.sendTransacEmail({
            sender: {
                name: process.env.BREVO_SENDER_NAME,
                email: process.env.BREVO_SENDER_EMAIL
            },

            to: [
                {
                    email: email
                }
            ],

            subject: subject,
            textContent: message
        });

        return response;

    } catch (error) {
        console.log("Email sending failed:", error.message);
        throw error;
    }
};

module.exports = sendEmail;