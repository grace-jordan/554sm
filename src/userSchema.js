const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true
  },
  googleId: {
    type: String 
  },
  password: {
    type: String,
    required: function() { return !this.googleId }
  },
  salt: {
    type: String,
    required: function() { return !this.googleId }
  },
  hash: {
    type: String,
    rrequired: function() { return !this.googleId }
  },
  created: {
    type: Date,
    default: Date.now
  }
})

module.exports = mongoose.model('User', userSchema);
