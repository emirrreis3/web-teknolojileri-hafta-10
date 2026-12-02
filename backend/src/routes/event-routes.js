import { Router } from "express";
import authenticate from "../middleware/auth.js";
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getUpcomingEvents,
  updateEvent
} from "../controllers/event-controller.js";

const router = Router();

router.get("/", getEvents);
router.get("/upcoming", getUpcomingEvents); // /:id'den ÖNCE gelmeli
router.get("/:id", getEventById);
router.post("/", authenticate, createEvent);
router.patch("/:id", authenticate, updateEvent);
router.put("/:id", authenticate, updateEvent);
router.delete("/:id", authenticate, deleteEvent);

export default router;
