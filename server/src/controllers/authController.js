import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';

const publicUser = (user) => user.toJSON();
const normaliseEmail = (value) => String(value || '').trim().toLowerCase();
const cleanText = (value) => String(value || '').trim();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const respondWithUser = (res, user, statusCode = 200) => {
  res.status(statusCode).json({ user: publicUser(user), token: generateToken(user._id) });
};

export const register = asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name);
  const email = normaliseEmail(req.body.email);
  const phone = cleanText(req.body.phone);
  const city = cleanText(req.body.city);
  const country = cleanText(req.body.country) || 'India';
  const password = String(req.body.password || '');
  const collegeOrOrganization = cleanText(req.body.collegeOrOrganization);
  const profilePhoto = cleanText(req.body.profilePhoto);
  if (!name || !email || !phone || !city || !password) {
    res.status(400);
    throw new Error('Name, email, phone, city, and password are required.');
  }
  if (!emailPattern.test(email)) {
    res.status(400);
    throw new Error('Enter a valid email address.');
  }
  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters long.');
  }
  const exists = await User.findOne({ email });
  if (exists) {
    res.status(409);
    throw new Error('An account with this email already exists. Please log in instead.');
  }
  const user = await User.create({ name, email, phone, city, country, password, collegeOrOrganization, profilePhoto });
  respondWithUser(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const email = normaliseEmail(req.body.email);
  const password = String(req.body.password || '');
  if (!email || !password) {
    res.status(400);
    throw new Error('Enter the email address and password you used to sign up.');
  }
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Incorrect email or password.');
  }
  if (user.status !== 'active') {
    res.status(403);
    throw new Error('Your account has been suspended.');
  }
  respondWithUser(res, user);
});

export const getMe = asyncHandler(async (req, res) => res.json({ user: publicUser(req.user) }));

export const updateMe = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'city', 'country', 'profilePhoto', 'collegeOrOrganization', 'bio', 'paymentPreference', 'upiId', 'messagePreference'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId).select('-phone -email');
  if (!user) {
    res.status(404);
    throw new Error('User not found.');
  }
  res.json({ user });
});
