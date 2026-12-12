const mongoose = require('mongoose');

const boardSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String,
    },
    orgId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'org',
        required: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    }
}, {timestamps: true})

boardSchema.index({ orgId: 1 });

const boardModel = mongoose.model("board", boardSchema);

module.exports = boardModel
