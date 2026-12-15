const mongoose = require('mongoose')

const profileSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true
  },
  /*
  password: {
    type: String,
    required: true,
  },*/
  headline: {
    type: String,
    default: "status!"
  },
  display: {
    type: String,
    default: ""
  },
  email: {
    type: String,
    default: ""
  },
  phone: {
    type: String,
    default: ""
  },
  zipcode: {
    type: String,
    default: ""
  },
  dob: {
    type: String,
    default: ""
  },
  avatar: {
    type: String,
    default: ""
  },
  following: { //for the users
    type: [String],      
    default: []
  }
})

module.exports = mongoose.model('Profile', profileSchema)