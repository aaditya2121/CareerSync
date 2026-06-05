const User = require('../models/User');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const Activity = require('../models/Activity');

const seedBaselineData = async () => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return { seeded: false };
  }

  const admin = await User.create({
    name: 'Admin Officer',
    email: 'admin@careersync.com',
    password: 'admin123',
    role: 'admin',
  });

  const students = await User.create([
    { name: 'Alice Johnson', email: 'alice@student.com', password: 'student123', role: 'student' },
    { name: 'Bob Smith', email: 'bob@student.com', password: 'student123', role: 'student' },
  ]);

  const companies = await Company.create([
    {
      name: 'Google',
      domain: 'google.com',
      website: 'https://careers.google.com',
      logoUrl: 'https://logo.clearbit.com/google.com',
      industry: 'Technology',
      size: '10000+',
      headquarters: 'Mountain View, CA',
      verified: true,
      isHiring: true,
      description: 'Global technology company focused on search, cloud, and AI.',
    },
    {
      name: 'Microsoft',
      domain: 'microsoft.com',
      website: 'https://careers.microsoft.com',
      logoUrl: 'https://logo.clearbit.com/microsoft.com',
      industry: 'Technology',
      size: '10000+',
      headquarters: 'Redmond, WA',
      verified: true,
      isHiring: true,
      description: 'Cloud, productivity, and enterprise solutions leader.',
    },
    {
      name: 'Amazon',
      domain: 'amazon.com',
      website: 'https://www.amazon.jobs',
      logoUrl: 'https://logo.clearbit.com/amazon.com',
      industry: 'E-commerce & Cloud',
      size: '10000+',
      headquarters: 'Seattle, WA',
      verified: true,
      isHiring: true,
      description: 'Customer-centric e-commerce and cloud platform.',
    },
    {
      name: 'Infosys',
      domain: 'infosys.com',
      website: 'https://www.infosys.com/careers',
      logoUrl: 'https://logo.clearbit.com/infosys.com',
      industry: 'IT Services',
      size: '10000+',
      headquarters: 'Bengaluru, India',
      verified: true,
      isHiring: true,
      description: 'Digital transformation and consulting services.',
    },
    {
      name: 'TCS',
      domain: 'tcs.com',
      website: 'https://www.tcs.com/careers',
      logoUrl: 'https://logo.clearbit.com/tcs.com',
      industry: 'IT Services',
      size: '10000+',
      headquarters: 'Mumbai, India',
      verified: true,
      isHiring: true,
      description: 'Global IT and consulting organization.',
    },
  ]);

  const jobs = await Job.create([
    {
      companyName: 'Google',
      companyId: companies[0]._id,
      companyDomain: companies[0].domain,
      companyWebsite: companies[0].website,
      companyLogo: companies[0].logoUrl,
      role: 'Software Engineer',
      salary: 'INR 18 LPA',
      description: 'Build scalable backend systems for Google Cloud products. Strong DSA and system design expected.',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      location: 'Bangalore, India',
      type: 'Full-time',
      status: 'Live',
      skills: ['Node.js', 'Distributed Systems', 'Data Structures'],
      eligibility: 'CSE/ISE with 7.0+ CGPA',
      postedBy: admin._id,
    },
    {
      companyName: 'Microsoft',
      companyId: companies[1]._id,
      companyDomain: companies[1].domain,
      companyWebsite: companies[1].website,
      companyLogo: companies[1].logoUrl,
      role: 'Full Stack Developer',
      salary: 'INR 22 LPA',
      description: 'Work on Azure DevOps platform. React, Node.js, and cloud exposure required.',
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      location: 'Hyderabad, India',
      type: 'Full-time',
      status: 'Live',
      skills: ['React', 'Node.js', 'Azure'],
      eligibility: 'All branches with web project experience',
      postedBy: admin._id,
    },
    {
      companyName: 'Amazon',
      companyId: companies[2]._id,
      companyDomain: companies[2].domain,
      companyWebsite: companies[2].website,
      companyLogo: companies[2].logoUrl,
      role: 'SDE Intern',
      salary: 'INR 85000/month',
      description: 'Summer internship opportunity in the Alexa team with ML-powered voice assistant features.',
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      location: 'Mumbai, India',
      type: 'Internship',
      status: 'Live',
      skills: ['Python', 'Machine Learning', 'APIs'],
      eligibility: '3rd year students with 7.5+ CGPA',
      postedBy: admin._id,
    },
    {
      companyName: 'Infosys',
      companyId: companies[3]._id,
      companyDomain: companies[3].domain,
      companyWebsite: companies[3].website,
      companyLogo: companies[3].logoUrl,
      role: 'Systems Engineer',
      salary: 'INR 4.5 LPA',
      description: 'Join systems engineer program with training in Java, Spring Boot, and cloud technologies.',
      deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      location: 'Pune, India',
      type: 'Full-time',
      status: 'Draft',
      skills: ['Java', 'Spring Boot', 'SQL'],
      eligibility: 'All branches',
      postedBy: admin._id,
    },
    {
      companyName: 'TCS',
      companyId: companies[4]._id,
      companyDomain: companies[4].domain,
      companyWebsite: companies[4].website,
      companyLogo: companies[4].logoUrl,
      role: 'Digital Hire',
      salary: 'INR 7 LPA',
      description: 'Digital transformation projects with full-stack and cloud-first delivery practices.',
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      location: 'Chennai, India',
      type: 'Full-time',
      status: 'Closed',
      skills: ['JavaScript', 'Cloud', 'Problem Solving'],
      eligibility: 'CSE/ECE/EEE with coding round',
      postedBy: admin._id,
    },
  ]);

  await Application.create([
    {
      studentId: students[0]._id,
      jobId: jobs[0]._id,
      status: 'Interview',
      coverLetter: 'Interested in backend architecture and cloud systems.',
      history: [
        { status: 'Applied', changedBy: students[0]._id, note: 'Application submitted' },
        { status: 'Shortlisted', changedBy: admin._id, note: 'Resume shortlisted' },
        { status: 'Interview', changedBy: admin._id, note: 'Interview scheduled for Friday' },
      ],
    },
    {
      studentId: students[1]._id,
      jobId: jobs[1]._id,
      status: 'Applied',
      coverLetter: 'Strong full stack background with internship experience.',
      history: [{ status: 'Applied', changedBy: students[1]._id, note: 'Application submitted' }],
    },
  ]);

  await Activity.create([
    {
      type: 'seed.initialized',
      title: 'Demo workspace initialized',
      description: 'Seeded baseline users, companies, jobs, and applications for local development.',
      actorName: 'System',
      metadata: { seededBy: 'bootstrapDevData' },
    },
  ]);

  return {
    seeded: true,
    credentials: {
      admin: { email: 'admin@careersync.com', password: 'admin123' },
      student: { email: 'alice@student.com', password: 'student123' },
    },
  };
};

module.exports = { seedBaselineData };
