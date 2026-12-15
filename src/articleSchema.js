const mongoose = require('mongoose')

const articleSchema = new mongoose.Schema({
    pid: {
        type: Number,
        },
    author: {
        type: String,
        },
    text: {
        type: String,
        },
    date: {
        type: Date,
        },
    comments: {
        type: Array
        },
    img: {
        type: String,   // url of img
        default: null
    }
});

module.exports = mongoose.model('Article', articleSchema)
