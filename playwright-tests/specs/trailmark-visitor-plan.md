# Trailmark visitor journeys (made by the Planner agent)

## Application Overview

Explored with the Playwright Planner agent: the home page, the feedback form (server side validation, HTTP 422) and the empty cart. These journeys need no login.

## Test Scenarios

### 1. Feedback form

**Seed:** `tests/generated/seed.spec.js`

#### 1.1. empty feedback is rejected with three messages

**File:** `tests/generated/feedback-validation.spec.js`

**Steps:**
  1. Open /feedback and press Send feedback without typing
    - expect: 'Enter a valid email address.' is visible
    - expect: 'Choose a rating.' is visible
    - expect: 'Feedback must be at least 10 characters.' is visible

#### 1.2. valid feedback shows a thank you message

**File:** `tests/generated/feedback-success.spec.js`

**Steps:**
  1. Open /feedback, enter visitor@example.com, choose rating 5, type a message of at least 10 characters and send it
    - expect: 'Thank you for your feedback.' is visible

### 2. Empty cart

**Seed:** `tests/generated/seed.spec.js`

#### 2.1. empty cart leads back to the shop

**File:** `tests/generated/empty-cart.spec.js`

**Steps:**
  1. Open /cart in a fresh session
    - expect: 'Your cart is empty.' is visible
  2. Click 'Go to the shop'
    - expect: The URL ends with /shop
