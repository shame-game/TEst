import { Schema, model, models } from 'mongoose'

const postGroup = new Schema({
  name: {
    type: String,
  },
  id: {
    type: String,
  },
  link: {
    type: String,
  }
})

const PostGroup = models.group || model('group', postGroup)

export default PostGroup