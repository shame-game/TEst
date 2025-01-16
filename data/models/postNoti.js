import { Schema, model, models } from 'mongoose'

const postnoti = new Schema({
    userId: {
      type: String,
      required: true,
    },
    projectId: {
      type: String,
      required: true,
    },
    frequency: {
      type: String,
      enum: ["day", "week", "month", "none"]
    },
    dayOfWeek: {
      type: String,
      enum: [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
      ],
      required: false,
    },
    dayOfMonth: {
      type: Number,
      min: 1,
      max: 31,
      required: false,
    },
    time: {
      type: String,
      default: "09:00",
    },
  },
  { timestamps: true }
);

const Postnoti = models.noti || model('noti', postnoti)

export default Postnoti