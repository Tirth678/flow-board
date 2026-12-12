// defining schema for user and auth managment
const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
    username: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 30,
        unique: true,
    },

    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    
    role: {
        type: String,
        enum: ['user', 'admin'], // can be only 2 values user and string
        default: 'user'
    },
})

const userModel = mongoose.model('user', userSchema)
module.exports = userModel
