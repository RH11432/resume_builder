import mongoose from 'mongoose';

const { Schema } = mongoose;

const experienceSchema = new Schema({
  company: { type: String, trim: true, default: '' },
  position: { type: String, trim: true, default: '' },
  location: { type: String, trim: true, default: '' },
  startDate: { type: String, default: '' }, // "2023-01" (from <input type="month">)
  endDate: { type: String, default: '' },
  current: { type: Boolean, default: false },
  description: { type: String, default: '' },
});

const educationSchema = new Schema({
  school: { type: String, trim: true, default: '' },
  degree: { type: String, trim: true, default: '' },
  field: { type: String, trim: true, default: '' },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: '' },
  description: { type: String, default: '' },
});

const projectSchema = new Schema({
  name: { type: String, trim: true, default: '' },
  link: { type: String, trim: true, default: '' },
  description: { type: String, default: '' },
});

const resumeSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, trim: true, default: 'Untitled Resume', maxlength: 120 },
    template: { type: String, enum: ['classic', 'modern'], default: 'classic' },
    personal: {
      fullName: { type: String, default: '' },
      jobTitle: { type: String, default: '' },
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      location: { type: String, default: '' },
      website: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      summary: { type: String, default: '' },
    },
    experience: [experienceSchema],
    education: [educationSchema],
    projects: [projectSchema],
    skills: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

export default mongoose.model('Resume', resumeSchema);
