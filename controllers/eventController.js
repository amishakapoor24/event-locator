const Event = require('../models/Event');

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (organizer/admin)
const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      date,
      endDate,
      location,
      maxAttendees,
      isPaid,
      price,
      tags,
      image,
    } = req.body;

    const event = await Event.create({
      title,
      description,
      category,
      date,
      endDate,
      location,
      maxAttendees,
      isPaid,
      price,
      tags,
      image,
      organizer: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all events with filters & search
// @route   GET /api/events
// @access  Public
const getAllEvents = async (req, res, next) => {
  try {
    const {
      category,
      city,
      country,
      status,
      date,
      search,
      isPaid,
      page = 1,
      limit = 10,
      sortBy = 'date',
      order = 'asc',
    } = req.query;

    const filter = {};

    if (category) filter.category = category;
    if (city) filter['location.city'] = new RegExp(city, 'i');
    if (country) filter['location.country'] = new RegExp(country, 'i');
    if (status) filter.status = status;
    if (isPaid !== undefined) filter.isPaid = isPaid === 'true';

    // Filter by date (events on or after given date)
    if (date) {
      filter.date = { $gte: new Date(date) };
    } else {
      // Default: show only upcoming/ongoing events
      filter.date = { $gte: new Date() };
    }

    // Text search on title, description, tags
    if (search) {
      filter.$text = { $search: search };
    }

    const skip = (page - 1) * limit;
    const sortOrder = order === 'desc' ? -1 : 1;

    const total = await Event.countDocuments(filter);
    const events = await Event.find(filter)
      .populate('organizer', 'name email')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      count: events.length,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email')
      .populate('attendees', 'name email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (organizer who created it / admin)
const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    // Only organizer who created or admin can update
    if (
      event.organizer.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this event.',
      });
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (organizer who created it / admin)
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    if (
      event.organizer.toString() !== req.user.id &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this event.',
      });
    }

    await event.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Event deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    RSVP / Join an event
// @route   POST /api/events/:id/rsvp
// @access  Private
const rsvpEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    if (event.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot RSVP to a cancelled event.',
      });
    }

    // Check if already joined
    const alreadyJoined = event.attendees.includes(req.user.id);
    if (alreadyJoined) {
      return res.status(400).json({
        success: false,
        message: 'You have already RSVP\'d to this event.',
      });
    }

    // Check capacity
    if (
      event.maxAttendees &&
      event.attendees.length >= event.maxAttendees
    ) {
      return res.status(400).json({
        success: false,
        message: 'Event is fully booked.',
      });
    }

    event.attendees.push(req.user.id);
    await event.save();

    res.status(200).json({
      success: true,
      message: 'Successfully RSVP\'d to the event.',
      totalAttendees: event.attendees.length,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel RSVP from an event
// @route   DELETE /api/events/:id/rsvp
// @access  Private
const cancelRsvp = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const index = event.attendees.indexOf(req.user.id);
    if (index === -1) {
      return res.status(400).json({
        success: false,
        message: 'You have not RSVP\'d to this event.',
      });
    }

    event.attendees.splice(index, 1);
    await event.save();

    res.status(200).json({
      success: true,
      message: 'RSVP cancelled successfully.',
      totalAttendees: event.attendees.length,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get events near a location (geospatial)
// @route   GET /api/events/nearby
// @access  Public
const getNearbyEvents = async (req, res, next) => {
  try {
    const { lng, lat, radius = 10 } = req.query; // radius in km

    if (!lng || !lat) {
      return res.status(400).json({
        success: false,
        message: 'Please provide longitude (lng) and latitude (lat).',
      });
    }

    const radiusInRadians = radius / 6378.1; // Earth radius in km

    const events = await Event.find({
      'location.coordinates': {
        $geoWithin: {
          $centerSphere: [[parseFloat(lng), parseFloat(lat)], radiusInRadians],
        },
      },
      date: { $gte: new Date() },
    }).populate('organizer', 'name email');

    res.status(200).json({
      success: true,
      count: events.length,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get event statistics (admin only)
// @route   GET /api/events/stats
// @access  Private/Admin
const getEventStats = async (req, res, next) => {
  try {
    const byCategory = await Event.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);

    const byStatus = await Event.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const total = await Event.countDocuments();
    const upcoming = await Event.countDocuments({ date: { $gte: new Date() } });

    res.status(200).json({
      success: true,
      data: { total, upcoming, byCategory, byStatus },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  rsvpEvent,
  cancelRsvp,
  getNearbyEvents,
  getEventStats,
};
