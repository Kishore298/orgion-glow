const { ApiError } = require('../utils/apiResponse');

const FIELD_LABELS = {
  name: 'Name',
  fullName: 'Full name',
  email: 'Email address',
  mobile: 'Mobile number',
  password: 'Password',
  currentPassword: 'Current password',
  newPassword: 'New password',
  token: 'Reset token',
  line1: 'Address line 1',
  line2: 'Address line 2',
  landmark: 'Landmark',
  city: 'City',
  state: 'State',
  pincode: 'Pincode',
  productId: 'Product',
  qty: 'Quantity',
  cartItems: 'Cart items',
  cart: 'Cart items',
  code: 'Coupon code',
  couponCode: 'Coupon code',
  coupon_code: 'Coupon code',
  rating: 'Rating',
  comment: 'Review comment',
  subject: 'Subject',
  message: 'Message',
  razorpay_order_id: 'Payment order ID',
  razorpay_payment_id: 'Payment ID',
  razorpay_signature: 'Payment signature',
};

function formatFieldLabel(pathSegments) {
  const parts = Array.isArray(pathSegments)
    ? pathSegments.filter((p) => typeof p === 'string' && !/^\d+$/.test(p))
    : [];
  const key = parts[parts.length - 1];
  if (!key) return 'Field';
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];

  const readable = key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase();
  return readable ? readable.charAt(0).toUpperCase() + readable.slice(1) : 'Field';
}

function formatZodIssueMessage(issue) {
  const msg = String(issue?.message || '').trim();
  const isRawZodInput =
    issue?.code === 'invalid_type' ||
    /^Invalid input:/i.test(msg) ||
    /^Invalid enum value/i.test(msg);

  if (msg && !isRawZodInput) {
    return msg;
  }

  const label = formatFieldLabel(issue?.path);
  if (/received\s+(undefined|null)/i.test(msg) || issue?.received === 'undefined' || issue?.received === 'null') {
    return `${label} is required`;
  }
  if (issue?.code === 'invalid_value' || issue?.code === 'invalid_enum_value') {
    return `Please select a valid ${label.toLowerCase()}`;
  }
  return `Please enter a valid ${label.toLowerCase()}`;
}

function validate(schema, target = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: formatZodIssueMessage(issue),
      }));
      return next(new ApiError(400, details[0]?.message || 'Validation failed', details));
    }
    req[target] = result.data;
    return next();
  };
}

module.exports = { validate, formatZodIssueMessage };
