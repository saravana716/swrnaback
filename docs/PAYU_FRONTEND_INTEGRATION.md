# PayU Payment Gateway Frontend Integration Guide

## Overview

This guide explains how to integrate PayU payment gateway with your React Native app. The backend now properly handles PayU responses, including hash verification.

## Key Changes (Fixed Issues)

1. **Response Handling**: PayU now sends responses to backend endpoints instead of PayU's default pages
2. **Hash Verification**: Backend verifies PayU response hashes to prevent tampering
3. **Proper URLs**: Success/Failure URLs point to your server

## API Endpoints

### 1. Create Transaction
**Endpoint:** `POST /api/payu/create-transaction`

**Request Body:**
```json
{
  "amount": "100.00",
  "productinfo": "Gold Purchase",
  "firstname": "John",
  "email": "john@example.com",
  "phone": "9999999999",
  "surl": "https://yourapp.com/payment-success",  // Optional - frontend redirect URL
  "furl": "https://yourapp.com/payment-failed"    // Optional - frontend redirect URL
}
```

**Response:**
```json
{
  "success": true,
  "message": "Transaction created successfully",
  "transaction": {
    "txnid": "TXN1713012345678900",
    "amount": "100.00",
    "productinfo": "Gold Purchase",
    "firstname": "John",
    "email": "john@example.com"
  },
  "action": "https://test.payu.in/_payment",
  "fields": {
    "key": "lvL4u3",
    "txnid": "TXN1713012345678900",
    "amount": "100.00",
    "productinfo": "Gold Purchase",
    "firstname": "John",
    "email": "john@example.com",
    "phone": "9999999999",
    "surl": "http://13.63.202.142:5001/api/payu/payment-success",
    "furl": "http://13.63.202.142:5001/api/payu/payment-failure",
    "udf1": "",
    "udf2": "",
    "udf3": "",
    "udf4": "",
    "udf5": "",
    "hash": "generated_hash_here",
    "service_provider": "payu_paisa"
  }
}
```

### 2. Generate Hash Only
**Endpoint:** `POST /api/payu/generate-hash`

Use this if you already have a transaction ID.

### 3. Get Sandbox Payload
**Endpoint:** `POST /api/payu/sandbox-payload`

Similar to create-transaction but requires you to provide txnid.

## Frontend Integration Steps

### Step 1: Create Transaction
Call the backend to create a transaction and get the form data:

```javascript
const createPayUPayment = async (paymentData) => {
  try {
    const response = await fetch('http://13.63.202.142:5001/api/payu/create-transaction', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: paymentData.amount,
        productinfo: paymentData.productInfo,
        firstname: paymentData.firstName,
        email: paymentData.email,
        phone: paymentData.phone,
      }),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error creating PayU transaction:', error);
    throw error;
  }
};
```

### Step 2: Submit Form to PayU
Use the returned `action` URL and `fields` to create and submit a form:

```javascript
const submitToPayU = (actionUrl, formFields) => {
  // Create a form element
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = actionUrl;

  // Add all fields as hidden inputs
  Object.keys(formFields).forEach(key => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = formFields[key];
    form.appendChild(input);
  });

  // Append to body and submit
  document.body.appendChild(form);
  form.submit();
};
```

### For React Native WebView
If using WebView for payment, use the sample component `PayUWebView.jsx` in the root directory, which includes comprehensive debugging:

```javascript
import PayUWebView from './PayUWebView';

// In your navigation
navigation.navigate('PayUWebView', {
  actionUrl: response.action,
  formFields: response.fields
});
```

The sample component includes:
- Console message logging from WebView
- Navigation state monitoring
- Error handling for HTTP and JavaScript errors
- Automatic detection of success/failure redirects

## Response Handling

### Backend Response Endpoints
The backend now has these endpoints that PayU calls:

- `POST /api/payu/payment-success` - Handles successful payments
- `POST /api/payu/payment-failure` - Handles failed payments

These endpoints:
1. Verify the hash from PayU
2. Update transaction status in database
3. Return appropriate responses

### Frontend Response Handling
Since PayU redirects to backend endpoints, you need to handle the redirect back to your frontend.

**Option 1: Custom Success/Failure URLs**
Set `surl` and `furl` in the request to point to your frontend:

```javascript
{
  "surl": "https://yourapp.com/payment-success?txnid={txnid}",
  "furl": "https://yourapp.com/payment-failed?txnid={txnid}"
}
```

**Option 2: Poll Backend for Status**
After payment, poll your backend for transaction status:

```javascript
const checkPaymentStatus = async (txnid) => {
  try {
    const response = await fetch(`http://13.63.202.142:5001/api/transactions/${txnid}/status`);
    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error checking payment status:', error);
    throw error;
  }
};
```

## Environment Variables

Make sure your backend has these environment variables set:

```env
PAYU_KEY=lvL4u3
PAYU_SALT=Bec0Yfzi4Z7buQhgQdveFSz9CQeRRq3Z
BASE_URL=http://13.63.202.142:5001
```

## Testing

1. Use test card details from PayU documentation
2. Monitor server logs for hash verification messages
3. Check that success/failure endpoints are called correctly

### Official PayU Test Card:
```
Number: 4111 1111 1111 1111
Name: Any (but should match your firstname field)
CVV: Any 3 digits
Expiry: Any future date
```

## Debugging

### Backend Logs to Check:

1. **Hash String Generation**: Look for `PayU Hash String:` in logs
   - Should be: `lvL4u3|TXN...|100.00|Gold Purchase|John|john@example.com|||||||||||Bec0Yfzi4Z7buQhgQdveFSz9CQeRRq3Z`

2. **Response Verification**: When PayU calls back, check for:
   - `PayU Success Response:` or `PayU Failure Response:`
   - `Expected response hash string:` if verification fails

### Common Issues:

1. **Amount Format**: Ensure amount always has 2 decimal places (e.g., `100.00` not `100`)
2. **HTTPS URLs**: PayU may block HTTP redirects during 3DS. Use HTTPS for production.
3. **Test Card**: Only use the official test card `4111 1111 1111 1111`

### Frontend WebView Debugging:

Add these props to your WebView for better error handling:

```javascript
<WebView
  // ... other props
  onError={(syntheticEvent) => {
    const { nativeEvent } = syntheticEvent;
    console.error('WebView error: ', nativeEvent);
  }}
  onHttpError={(syntheticEvent) => {
    const { nativeEvent } = syntheticEvent;
    console.error('WebView HTTP error: ', nativeEvent);
  }}
  onMessage={(event) => {
    console.log('WebView Message:', event.nativeEvent.data);
  }}
/>
```

## Error Handling

- **Hash Verification Failed**: Check that PAYU_SALT matches your PayU account
- **Invalid Transaction**: Ensure txnid is unique and properly formatted
- **Network Issues**: Implement retry logic for API calls

## Security Notes

- Never expose PAYU_SALT in frontend code
- Always validate payment amounts on backend
- Use HTTPS in production
- Implement proper transaction logging</content>
<parameter name="filePath">/workspaces/Swarna-Sakhi/docs/PAYU_FRONTEND_INTEGRATION.md