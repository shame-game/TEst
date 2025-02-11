import { Schema, model, models } from 'mongoose'
const CheckdoneSchema = new Schema({
  checkBy: { type: Schema.Types.ObjectId },
  checkAt: { type: Date, default: Date.now },
  status: { type: Boolean }
});
const posttaskmore = new Schema({
  name: {
    type: String,
  },
  status: { type: Boolean },
  type: {
    type: String,
  },
  deadline: {
    type: Date,
  },
  contact: {
    type: String,
  },
  link: {
    type: String
  },
  description: {
    type: String,
  },
  done: { type: Boolean },
  checkdone: [CheckdoneSchema],
  checker: {
    type: Schema.Types.ObjectId
  },
  createdBy: {
    type: Schema.Types.ObjectId
  },
  doer: {
    type: Schema.Types.ObjectId
  },
  request: {
    type: String,
  },
  point: {
    type: Number, default: 0
  },
  interest: {
    type: String
  }
}, { timestamps: true })

const Posttaskmore = models.taskmore || model('taskmore', posttaskmore)

export default Posttaskmore