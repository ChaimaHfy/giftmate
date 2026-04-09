# GiftMate – Vision and MVP

## 1. Simple project description

GiftMate is a web app that helps users create and purchase **personalized gift boxes**.  
The user selects an occasion (birthday, graduation, relaxation…), interests, and a budget.  
The system automatically generates one or more suggested gift boxes, ready for purchase.

The project uses:
- Frontend: **React.js**
- Backend: **Node.js + Express.js**
- Database: **MySQL**
- Communication between microservices: **RabbitMQ**
- Containerization: **Docker + Kubernetes**
- Email confirmations / promotions: **Mailchimp API**
- CI/CD: **GitHub Actions**

## 2. Primary user (target)

Typical user:
- Someone who wants to give a meaningful gift quickly.
- Has little time or few ideas to choose individual products.
- Wants a simple experience: a few questions, a ready-made suggestion, fast checkout.
- Wants instant email confirmation and access to previous orders.

## 3. User scenarios (examples)

### Scenario 1 – Last-minute birthday gift
“I need to make a birthday gift at the last minute.  
I don’t have time to browse multiple stores and I don’t know what to pick.  
I want to answer a few questions (occasion, interests, budget) and immediately get a ready gift box.”

### Scenario 2 – Personalized box based on specific interests
“I want to prepare a personalized gift for a friend who loves tea and reading.  
I want to indicate these interests and my budget, and receive a gift box combining matching items (tea, mug, bookmark, etc.).”

### Scenario 3 – Student with a limited budget
“I am a student with a low budget.  
I want to give something nice but inexpensive.  
I want to set a maximum budget and receive gift boxes that stay within that limit.”

## 4. MVP scope (first version)

The first version of GiftMate must allow:

1. **User registration and login**
   - Create account with email + password  
   - Login and logout

2. **Automated gift box creation**
   - Simple wizard form where the user enters:
     - Occasion  
     - Interests  
     - Budget  
   - System generates a suggested gift box based on these inputs

3. **Product catalog for box adjustments**
   - View each product included in the suggested box
   - Optionally add/remove specific items (first version: minimal editing)

4. **Cart and checkout**
   - Cart summary of the chosen box
   - Shipping information form
   - Payment step (mocked or simplified in the MVP)
   - Order confirmation screen

5. **Email confirmation**
   - Send a confirmation email to the user after a purchase (via Email Service / Mailchimp API)

6. **Order history**
   - List of past orders  
   - Detail page for each order (box content, date, price, status)

## 5. Out of scope for the MVP (later versions)

Not included in the first release:

- Advanced admin/backoffice dashboard  
- Statistics / analytics  
- Refunds or returns  
- Loyalty programs or discounts  
- Full multilingual support (MVP can be in a single language)
