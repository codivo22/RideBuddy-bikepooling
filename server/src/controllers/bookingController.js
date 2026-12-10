import Booking from '../models/Booking.js';
import Ride from '../models/Ride.js';
import { createNotification } from '../utils/createNotification.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const bookingDetails = (query) => query
  .populate({ path: 'ride', populate: [{ path: 'owner', select: 'name profilePhoto averageRating reviewCount' }, { path: 'bike', select: 'model color' }] })
  .populate('passenger', 'name profilePhoto collegeOrOrganization averageRating reviewCount');

export const createBooking = asyncHandler(async (req, res) => {
  const { rideId, pickupPoint = '', message = '', paymentMethod = 'cash' } = req.body;
  if (!['cash', 'upi', 'wallet', 'later'].includes(paymentMethod)) {
    res.status(400);
    throw new Error('Please choose a valid payment method.');
  }
  const ride = await Ride.findOne({ _id: rideId, status: 'published', departureAt: { $gt: new Date() }, availableSeats: { $gt: 0 } });
  if (!ride) {
    res.status(400);
    throw new Error('This ride is no longer available.');
  }
  if (ride.owner.equals(req.user._id)) {
    res.status(400);
    throw new Error('You cannot request a seat on your own ride.');
  }
  const bookingData = { pickupPoint, message, paymentMethod, status: 'pending', respondedAt: undefined, cancelledAt: undefined };
  // A previously cancelled/rejected request is reopened instead of being blocked by the
  // one-record-per-passenger index. Active requests remain protected from duplicates.
  let booking = await Booking.findOneAndUpdate(
    { ride: ride._id, passenger: req.user._id, status: { $in: ['cancelled', 'rejected'] } },
    { $set: bookingData },
    { new: true }
  );
  if (!booking) {
    try {
      booking = await Booking.create({ ride: ride._id, passenger: req.user._id, ...bookingData });
    } catch (error) {
      if (error?.code === 11000) {
        res.status(409);
        throw new Error('You already have an active request for this ride.');
      }
      throw error;
    }
  }
  await createNotification({ recipient: ride.owner, type: 'booking_request', title: 'New ride request', message: `${req.user.name} requested a seat on your ride.`, relatedRide: ride._id, relatedBooking: booking._id });
  res.status(201).json({ booking: await bookingDetails(Booking.findById(booking._id)) });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingDetails(Booking.find({ passenger: req.user._id }).sort('-createdAt'));
  res.json({ bookings });
});

export const getReceivedBookings = asyncHandler(async (req, res) => {
  const rides = await Ride.find({ owner: req.user._id }).select('_id');
  const bookings = await bookingDetails(Booking.find({ ride: { $in: rides.map((ride) => ride._id) } }).sort('-createdAt'));
  res.json({ bookings });
});

export const respondToBooking = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['accepted', 'rejected'].includes(status)) {
    res.status(400);
    throw new Error('Status must be accepted or rejected.');
  }
  const existing = await Booking.findById(req.params.bookingId).populate('ride');
  if (!existing || !existing.ride.owner.equals(req.user._id)) {
    res.status(404);
    throw new Error('Booking request not found.');
  }
  if (existing.status !== 'pending') {
    res.status(400);
    throw new Error('This request has already been handled.');
  }
  if (status === 'rejected') {
    const booking = await Booking.findOneAndUpdate({ _id: existing._id, status: 'pending' }, { $set: { status, respondedAt: new Date() } }, { new: true });
    if (!booking) { res.status(409); throw new Error('This request is being updated. Please try again.'); }
    await createNotification({ recipient: booking.passenger, type: 'booking_rejected', title: 'Ride request declined', message: `Your request for the ride to ${existing.ride.destination.label} was declined.`, relatedRide: existing.ride._id, relatedBooking: booking._id });
    return res.json({ booking: await bookingDetails(Booking.findById(booking._id)) });
  }

  // Lock the request before consuming a seat so duplicate acceptance clicks cannot
  // decrement capacity twice. The seat decrement itself is an atomic MongoDB update.
  const lockedBooking = await Booking.findOneAndUpdate({ _id: existing._id, status: 'pending' }, { $set: { status: 'processing' } }, { new: true });
  if (!lockedBooking) { res.status(409); throw new Error('This request is being updated. Please try again.'); }
  try {
    const updatedRide = await Ride.findOneAndUpdate({ _id: existing.ride._id, availableSeats: { $gt: 0 }, status: 'published' }, { $inc: { availableSeats: -1 } }, { new: true });
    if (!updatedRide) {
      await Booking.updateOne({ _id: lockedBooking._id, status: 'processing' }, { $set: { status: 'pending' } });
      res.status(409);
      throw new Error('No seats remain on this ride.');
    }
    if (updatedRide.availableSeats === 0) {
      updatedRide.status = 'full';
      await updatedRide.save();
    }
  } catch (error) {
    if (lockedBooking.status === 'processing') await Booking.updateOne({ _id: lockedBooking._id, status: 'processing' }, { $set: { status: 'pending' } });
    throw error;
  }
  const booking = await Booking.findOneAndUpdate({ _id: lockedBooking._id, status: 'processing' }, { $set: { status: 'accepted', respondedAt: new Date() } }, { new: true });
  await createNotification({
    recipient: booking.passenger, type: status === 'accepted' ? 'booking_accepted' : 'booking_rejected',
    title: status === 'accepted' ? 'Ride request accepted' : 'Ride request declined',
    message: status === 'accepted' ? `Your seat on the ride to ${booking.ride.destination.label} is confirmed.` : `Your request for the ride to ${booking.ride.destination.label} was declined.`,
    relatedRide: booking.ride._id, relatedBooking: booking._id
  });
  res.json({ booking: await bookingDetails(Booking.findById(booking._id)) });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.bookingId, passenger: req.user._id, status: { $in: ['pending', 'accepted'] } },
    { $set: { status: 'cancelled', cancelledAt: new Date() } },
    // Return the prior state so we know whether this cancellation must restore a seat.
    { new: false }
  ).populate('ride');
  if (!booking) {
    res.status(400);
    throw new Error('This booking cannot be cancelled.');
  }
  const wasAccepted = booking.status === 'accepted';
  if (wasAccepted && !['completed', 'cancelled'].includes(booking.ride.status)) {
    await Ride.findOneAndUpdate(
      { _id: booking.ride._id, status: { $in: ['published', 'full'] }, $expr: { $lt: ['$availableSeats', '$totalSeats'] } },
      { $inc: { availableSeats: 1 }, $set: { status: 'published' } }
    );
  }
  booking.status = 'cancelled';
  booking.cancelledAt = new Date();
  await createNotification({ recipient: booking.ride.owner, type: 'booking_cancelled', title: 'Booking cancelled', message: `${req.user.name} cancelled their ride request.`, relatedRide: booking.ride._id, relatedBooking: booking._id });
  res.json({ booking });
});
