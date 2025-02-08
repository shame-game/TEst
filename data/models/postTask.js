import { Schema, model, models } from 'mongoose'

const FeedbackSchema = new Schema({
  _id: { type: Schema.Types.ObjectId, auto: true },
  createBy: { type: Schema.Types.ObjectId, ref: "User" },
  content: { type: String },
  title: { type: String },
  createdAt: { type: Date, default: Date.now }
});

// SubTask Schema
const SubTaskSchema = new Schema({
  name: { type: String },
  status: { type: String, enum: ["pending", "in-progress", "done"], default: "pending" }, // Example status field
  feedback: [FeedbackSchema] // ✅ Make feedback an array of objects
});

const postTask = new Schema({
  name: { type: String },
  project: { type: Schema.Types.ObjectId },
  detail: { type: String },
  doer: { type: Schema.Types.ObjectId },
  checker: { type: Schema.Types.ObjectId },
  startDate: { type: Date },
  endDate: { type: Date },
  notes: { type: String },
  doerDone: { type: Boolean },
  checkerDone: { type: Boolean },
  linkDrive: { type: String },
  taskCategory: { type: Schema.Types.ObjectId },
  foundation: {
    type: Array,
    default: []
  },
  subTask: [SubTaskSchema]
}, { timestamps: true });

const PostTasks = models.task || model('task', postTask)
export default PostTasks
