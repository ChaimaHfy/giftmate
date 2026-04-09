// src/config/mailchimp.js

// Mailchimp configuration for:
// - Marketing API (audience / newsletter)
// - Transactional API (Mandrill) for individual emails

const mailchimp = require('@mailchimp/mailchimp_marketing');

let mailchimpTransactional = null;
if (process.env.MAILCHIMP_TRANSACTIONAL_API_KEY) {
  mailchimpTransactional = require('@mailchimp/mailchimp_transactional')(
    process.env.MAILCHIMP_TRANSACTIONAL_API_KEY
  );
}

// Configure the Marketing API (for lists / audience)
mailchimp.setConfig({
  apiKey: process.env.MAILCHIMP_API_KEY,
  server: process.env.MAILCHIMP_SERVER_PREFIX, // e.g. 'us13'
});

module.exports = {
  marketing: mailchimp,
  transactional: mailchimpTransactional,
};
