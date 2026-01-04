const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: { // For optional local auth later
        type: String,
        select: false
    },
    image: {
        type: String,
        default: "https://ui-avatars.com/api/?name=User&background=random"
    },
    role: {
        type: String,
        enum: ['user', 'admin', 'agent'],
        default: 'user'
    },
    firebaseUid: {
        type: String,
        required: true, // If we strictly use Firebase Auth
        unique: true
    },
    isVerified: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

const User = mongoose.model('User', userSchema);
module.exports = User;
