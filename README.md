# 📧 Newsletter Subscription Backend

A full-featured newsletter backend with double opt-in confirmation, campaign management, and email sending via Nodemailer.

## ✨ Features
- Subscribe with double opt-in (confirmation email)
- Email confirmation via token link
- One-click unsubscribe
- Tag-based subscriber segmentation
- Campaign creation (draft → send)
- Send campaign to all or tagged subscribers
- `{{name}}` template variable support
- Admin routes protected by JWT
- Works with any SMTP provider (Gmail, SendGrid, Ethereal, etc.)

## 🛠 Tech Stack
- Node.js, Express.js, MongoDB + Mongoose, Nodemailer, JWT, UUID

## 📁 Project Structure
```
09-newsletter-backend/
├── src/
│   ├── controllers/newsletter.controller.js
│   ├── middleware/auth.middleware.js
│   ├── models/
│   │   ├── campaign.model.js
│   │   ├── subscriber.model.js
│   │   └── user.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   └── newsletter.routes.js
│   ├── utils/mailer.js
│   └── server.js
├── .env.example
├── package.json
└── README.md
```

## 🚀 Setup & Run
```bash
npm install
cp .env.example .env
# Fill in SMTP credentials (get free test creds at https://ethereal.email)
npm run dev
```

## 📡 API Endpoints

### Public
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/newsletter/subscribe` | Subscribe to newsletter |
| GET | `/api/newsletter/confirm/:token` | Confirm subscription |
| GET | `/api/newsletter/unsubscribe/:email` | Unsubscribe |

### Admin (JWT Required)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/newsletter/subscribers` | List subscribers |
| GET | `/api/newsletter/campaigns` | List campaigns |
| POST | `/api/newsletter/campaigns` | Create campaign |
| POST | `/api/newsletter/campaigns/:id/send` | Send campaign |

## 📋 Request Examples

### Subscribe
```json
POST /api/newsletter/subscribe
{
  "email": "user@example.com",
  "name": "Jane Doe",
  "tags": ["tech", "weekly"],
  "source": "homepage"
}
```

### Create Campaign
```json
POST /api/newsletter/campaigns
Authorization: Bearer <token>
{
  "subject": "🚀 Welcome to our weekly tech digest!",
  "htmlContent": "<h1>Hello {{name}}!</h1><p>Here's what's new...</p>",
  "textContent": "Hello {{name}}! Here's what's new...",
  "tags": ["tech"]
}
```

### Send Campaign
```json
POST /api/newsletter/campaigns/:id/send
Authorization: Bearer <token>
```

## 📬 Testing Emails
Use [Ethereal Email](https://ethereal.email) for free test SMTP credentials — emails are captured and viewable in a web UI without actually being delivered.
