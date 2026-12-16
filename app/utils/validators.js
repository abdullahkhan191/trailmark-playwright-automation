// utils/validators.js - regular expressions used on the SERVER (Lecture 9, Lab 8).
// The browser checks the same rules in public/js/validate.js, but the server must
// check again, because anyone can skip the browser and send a request directly.

const patterns = {
  name: /^[A-Za-z ]{2,40}$/,                              // letters and spaces, 2 to 40 characters
  email: /^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$/,               // something@domain.com
  phone: /^03\d{2}-\d{7}$/,                               // Pakistani mobile: 0300-1234567
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/       // 8+ chars, lowercase, uppercase and a digit
};

// Checks the register form and returns an object of error messages.
// An empty object means everything is valid.
function validateRegister({ name = '', email = '', phone = '', password = '', confirm = '' }) {
  const errors = {};
  if (!patterns.name.test(name.trim())) errors.name = 'Name must be 2-40 letters.';
  if (!patterns.email.test(email.trim())) errors.email = 'Enter a valid email address.';
  if (!patterns.phone.test(phone.trim())) errors.phone = 'Phone must look like 0300-1234567.';
  if (!patterns.password.test(password)) errors.password = 'Password needs 8+ characters with uppercase, lowercase and a number.';
  if (password !== confirm) errors.confirm = 'Passwords do not match.';
  return errors;
}

// Makes user text safe to use inside a RegExp, e.g. "c++" becomes "c\+\+".
// Uses String.replace with a regex (Lecture 9).
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { patterns, validateRegister, escapeRegex };
