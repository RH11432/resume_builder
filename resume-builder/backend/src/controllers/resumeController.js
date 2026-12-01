import Resume from '../models/Resume.js';

// Fields a client is allowed to set (never `user`, `_id`, timestamps)
const EDITABLE = ['title', 'template', 'personal', 'experience', 'education', 'projects', 'skills'];

function pickEditable(body = {}) {
  const data = {};
  for (const key of EDITABLE) {
    if (body[key] !== undefined) data[key] = body[key];
  }
  return data;
}

// GET /api/resumes  -> list (summary only)
export async function listResumes(req, res, next) {
  try {
    const resumes = await Resume.find({ user: req.user.id })
      .select('title template personal.fullName personal.jobTitle updatedAt createdAt')
      .sort({ updatedAt: -1 });
    res.json({ resumes });
  } catch (err) {
    next(err);
  }
}

// GET /api/resumes/:id
export async function getResume(req, res, next) {
  try {
    const resume = await Resume.findOne({ _id: req.params.id, user: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json({ resume });
  } catch (err) {
    next(err);
  }
}

// POST /api/resumes
export async function createResume(req, res, next) {
  try {
    const resume = await Resume.create({ ...pickEditable(req.body), user: req.user.id });
    res.status(201).json({ resume });
  } catch (err) {
    next(err);
  }
}

// PUT /api/resumes/:id
export async function updateResume(req, res, next) {
  try {
    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: pickEditable(req.body) },
      { new: true, runValidators: true }
    );
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json({ resume });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/resumes/:id
export async function deleteResume(req, res, next) {
  try {
    const resume = await Resume.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!resume) return res.status(404).json({ message: 'Resume not found' });
    res.json({ message: 'Resume deleted', id: resume._id });
  } catch (err) {
    next(err);
  }
}

// POST /api/resumes/:id/duplicate
export async function duplicateResume(req, res, next) {
  try {
    const original = await Resume.findOne({ _id: req.params.id, user: req.user.id }).lean();
    if (!original) return res.status(404).json({ message: 'Resume not found' });

    const { _id, createdAt, updatedAt, __v, ...rest } = original;
    const strip = (items = []) => items.map(({ _id: _ignored, ...item }) => item);

    const copy = await Resume.create({
      ...rest,
      title: `${original.title} (Copy)`,
      experience: strip(rest.experience),
      education: strip(rest.education),
      projects: strip(rest.projects),
    });
    res.status(201).json({ resume: copy });
  } catch (err) {
    next(err);
  }
}
