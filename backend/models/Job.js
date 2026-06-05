const mongoose = require('mongoose');
const { JOB_STATUSES } = require('../config/statuses');

const jobSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: [true, 'Company name is required'],
            trim: true,
        },
        role: {
            type: String,
            required: [true, 'Job role is required'],
            trim: true,
        },
        salary: {
            type: String,
            required: [true, 'Salary is required'],
        },
        description: {
            type: String,
            required: [true, 'Job description is required'],
        },
        deadline: {
            type: Date,
            required: [true, 'Application deadline is required'],
        },
        location: {
            type: String,
            default: 'India',
        },
        type: {
            type: String,
            enum: ['Full-time', 'Internship', 'Part-time', 'Contract'],
            default: 'Full-time',
        },
        companyId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Company',
            default: null,
        },
        companyDomain: {
            type: String,
            default: '',
        },
        companyWebsite: {
            type: String,
            default: '',
        },
        companyLogo: {
            type: String,
            default: '',
        },
        status: {
            type: String,
            enum: JOB_STATUSES,
            default: 'Live',
        },
        skills: {
            type: [String],
            default: [],
        },
        eligibility: {
            type: String,
            default: '',
        },
        postedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
