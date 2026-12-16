// public/js/validate.js - checks the register form in the browser with regular
// expressions BEFORE it is sent (Lecture 9, Lab 8). The server checks again.

const registerForm = document.getElementById('registerForm');

const rules = {
  name: { pattern: /^[A-Za-z ]{2,40}$/, message: 'Name must be 2-40 letters.' },
  email: { pattern: /^[\w.+-]+@[\w-]+\.[a-zA-Z]{2,}$/, message: 'Enter a valid email address.' },
  phone: { pattern: /^03\d{2}-\d{7}$/, message: 'Phone must look like 0300-1234567.' },
  password: { pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/, message: 'Password needs 8+ characters with uppercase, lowercase and a number.' }
};

function showError(field, message) {
  registerForm.querySelector(`[data-error-for="${field}"]`).textContent = message;
  registerForm.elements[field].classList.toggle('is-invalid', message !== '');
}

function validateField(field) {
  const value = registerForm.elements[field].value.trim();
  let message = '';

  if (field === 'confirm') {
    if (registerForm.elements.confirm.value !== registerForm.elements.password.value) message = 'Passwords do not match.';
  } else if (!rules[field].pattern.test(value)) {   // regex.test() returns true or false
    message = rules[field].message;
  }

  showError(field, message);
  return message === '';
}

registerForm.addEventListener('submit', (event) => {
  const fields = ['name', 'email', 'phone', 'password', 'confirm'];
  const results = fields.map(validateField);       // check every field
  if (results.includes(false)) {
    event.preventDefault();                        // stop sending the form
  }
});

// Check a field again as soon as the user leaves it.
registerForm.addEventListener('focusout', (event) => {
  if (event.target.name) validateField(event.target.name);
});

// Format the phone number while typing: "03001234567" -> "0300-1234567" (regex replace).
registerForm.elements.phone.addEventListener('input', (event) => {
  event.target.value = event.target.value.replace(/^(03\d{2})(\d)/, '$1-$2');
});
