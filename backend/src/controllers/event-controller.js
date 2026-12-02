import mongoose from "mongoose";
import Event from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

const KORUNAN_ALANLAR = ["_id", "createdAt", "updatedAt", "__v", "owner"];

function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

// GET /events (?category=Atölye & ?search=atölye)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) {
      // ( * ? gibi işaretler aramayı bozmasın
      const guvenli = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.title = { $regex: guvenli, $options: "i" };
    }
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (err) {
    if (next) next(err);
    else res.status(500).json({ error: { message: err.message || "Internal server error" } });
  }
}

// GET /events/upcoming (bugün ve sonrası, tarihe ve saate göre artan sıralı)
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event
      .find({ date: { $gte: todayStart() } })
      .sort({ date: 1, time: 1 });
    res.json(events);
  } catch (err) {
    if (next) next(err);
    else res.status(500).json({ error: { message: err.message || "Internal server error" } });
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return notFound(res);
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return notFound(res);
    }

    res.json(event);
  } catch (err) {
    if (err.name === "CastError") {
      return notFound(res);
    }
    if (next) next(err);
    else res.status(500).json({ error: { message: err.message || "Internal server error" } });
  }
}

// POST /events
export async function createEvent(req, res, next) {
  try {
    const event = await Event.create({
      ...req.body,
      owner: req.user.id
    });
    res.status(201).json(event);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({
        error: {
          message: err.message || "Bad Request"
        }
      });
    }
    if (next) next(err);
    else res.status(500).json({ error: { message: err.message || "Internal server error" } });
  }
}

// PATCH /events/:id
export async function updateEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return notFound(res);
    }

    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
      return res.status(400).json({ error: { message: "Body is empty" } });
    }

    const korunan = Object.keys(body).filter((k) => KORUNAN_ALANLAR.includes(k));
    if (korunan.length > 0) {
      return res.status(400).json({ error: { message: `${korunan.join(", ")} cannot be changed` } });
    }

    const existingEvent = await Event.findById(req.params.id);
    if (!existingEvent) {
      return notFound(res);
    }

    if (!existingEvent.owner || existingEvent.owner.toString() !== req.user.id) {
      return res.status(403).json({ error: { message: "Forbidden: you do not own this event" } });
    }

    const event = await Event.findByIdAndUpdate(req.params.id, body, {
      returnDocument: "after",
      runValidators: true
    });

    res.json(event);
  } catch (err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({
        error: {
          message: err.message || "Bad Request"
        }
      });
    }
    if (next) next(err);
    else res.status(500).json({ error: { message: err.message || "Internal server error" } });
  }
}

// DELETE /events/:id
export async function deleteEvent(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return notFound(res);
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return notFound(res);
    }

    if (!event.owner || event.owner.toString() !== req.user.id) {
      return res.status(403).json({ error: { message: "Forbidden: you do not own this event" } });
    }

    await event.deleteOne();

    res.status(204).end();
  } catch (err) {
    if (next) next(err);
    else res.status(500).json({ error: { message: err.message || "Internal server error" } });
  }
}
