// Test accounts. Values come from environment variables; the defaults are the
// public demo accounts that the seed script creates in the throwaway database.
const accounts = {
  customer: {
    email: process.env.CUSTOMER_EMAIL || 'customer@trailmark.test',
    password: process.env.CUSTOMER_PASSWORD || 'Customer@123',
    name: 'Test Customer'
  },
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@trailmark.test',
    password: process.env.ADMIN_PASSWORD || 'Admin@123',
    name: 'Trailmark Admin'
  }
};
module.exports = accounts;
