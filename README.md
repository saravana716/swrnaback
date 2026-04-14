# Swarna-Sakhi

## Documentation

- [Augmont Integration Guide](docs/AUGMONT_INTEGRATION.md)
- [PayU Frontend Integration Guide](docs/PAYU_FRONTEND_INTEGRATION.md)
- [API Documentation](http://localhost:5001/api-docs) (when server is running)

## Getting Started

1. Install dependencies: `npm install`
2. Set up environment variables in `.env`
3. Start the server: `npm start`

## Environment Variables

Copy `.env` and update the following:

```env
BACKEND_PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
AUGMONT_EMAIL=your_augmont_email
AUGMONT_PASSWORD=your_augmont_password
PAYU_KEY=your_payu_key
PAYU_SALT=your_payu_salt
BASE_URL=http://your-server-url:5001
```
