import { Schema, model, models } from 'mongoose'

const posttaskmore = new Schema({
  name: {
    type: String,
  },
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
    type: Date,
  },
  status: {
    type: String,
  },
  checker: {
    type: Object
  },
  request: {
    type: String,
  },
  interest: {
    type: String
  }
})

const Posttaskmore = models.taskmore || model('taskmore', posttaskmore)

export default Posttaskmore