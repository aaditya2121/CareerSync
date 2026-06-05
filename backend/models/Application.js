const mongoose = require('mongoose');
const { APPLICATION_STATUSES } = require('../config/statuses');

const applicationSchema = new mongoose.Schema(
    {
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        jobId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Job',
            required: true,
        },
        status: {
            type: String,
            enum: APPLICATION_STATUSES,
            default: 'Applied',
        },
        appliedDate: {
            type: Date,
            default: Date.now,
        },
        coverLetter: {
            type: String,
            default: '',
        },
        history: [
            {
                status: {
                    type: String,
                    enum: APPLICATION_STATUSES,
                    required: true,
                },
                changedAt: {
                    type: Date,
                    default: Date.now,
                },
                changedBy: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: 'User',
                    default: null,
                },
                note: {
                    type: String,
                    default: '',
                },
            },
        ],
    },
    { timestamps: true }
);

// Prevent duplicate applications (unique combo of student + job)
applicationSchema.index({ studentId: 1, jobId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
