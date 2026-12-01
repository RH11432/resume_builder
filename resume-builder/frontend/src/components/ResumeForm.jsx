import { useState } from 'react';

// --- Field configuration for the repeatable sections ---
const SECTIONS = {
  experience: {
    title: 'Work experience',
    addLabel: 'Add position',
    empty: { company: '', position: '', location: '', startDate: '', endDate: '', current: false, description: '' },
    fields: [
      { name: 'position', label: 'Job title' },
      { name: 'company', label: 'Company' },
      { name: 'location', label: 'Location' },
      { name: 'startDate', label: 'Start', type: 'month' },
      { name: 'endDate', label: 'End', type: 'month', hideWhen: 'current' },
      { name: 'current', label: 'I currently work here', type: 'checkbox' },
      { name: 'description', label: 'Achievements (one per line)', type: 'textarea' },
    ],
  },
  education: {
    title: 'Education',
    addLabel: 'Add education',
    empty: { school: '', degree: '', field: '', startDate: '', endDate: '', description: '' },
    fields: [
      { name: 'school', label: 'School / University' },
      { name: 'degree', label: 'Degree' },
      { name: 'field', label: 'Field of study' },
      { name: 'startDate', label: 'Start', type: 'month' },
      { name: 'endDate', label: 'End', type: 'month' },
      { name: 'description', label: 'Details (optional)', type: 'textarea' },
    ],
  },
  projects: {
    title: 'Projects',
    addLabel: 'Add project',
    empty: { name: '', link: '', description: '' },
    fields: [
      { name: 'name', label: 'Project name' },
      { name: 'link', label: 'Link (optional)' },
      { name: 'description', label: 'Description (one point per line)', type: 'textarea' },
    ],
  },
};

const PERSONAL_FIELDS = [
  { name: 'fullName', label: 'Full name' },
  { name: 'jobTitle', label: 'Job title / headline' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Phone' },
  { name: 'location', label: 'City, Country' },
  { name: 'website', label: 'Website / Portfolio' },
  { name: 'linkedin', label: 'LinkedIn URL' },
];

function Field({ field, value, onChange }) {
  if (field.type === 'textarea') {
    return (
      <label className="full">
        {field.label}
        <textarea rows={4} value={value || ''} onChange={(e) => onChange(e.target.value)} />
      </label>
    );
  }
  if (field.type === 'checkbox') {
    return (
      <label className="checkbox full">
        <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
        {field.label}
      </label>
    );
  }
  return (
    <label>
      {field.label}
      <input type={field.type || 'text'} value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function ListSection({ config, items, onChange }) {
  const updateItem = (index, key, value) =>
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  const add = () => onChange([...items, { ...config.empty }]);
  const remove = (index) => onChange(items.filter((_, i) => i !== index));
  const move = (index, dir) => {
    const next = [...items];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <fieldset className="section">
      <legend>{config.title}</legend>
      {items.map((item, index) => (
        <div className="list-item" key={item._id || index}>
          <div className="list-item-actions">
            <button type="button" onClick={() => move(index, -1)} disabled={index === 0} title="Move up">↑</button>
            <button type="button" onClick={() => move(index, 1)} disabled={index === items.length - 1} title="Move down">↓</button>
            <button type="button" className="danger" onClick={() => remove(index)} title="Remove">✕</button>
          </div>
          <div className="fields">
            {config.fields
              .filter((f) => !(f.hideWhen && item[f.hideWhen]))
              .map((f) => (
                <Field key={f.name} field={f} value={item[f.name]} onChange={(v) => updateItem(index, f.name, v)} />
              ))}
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-ghost" onClick={add}>+ {config.addLabel}</button>
    </fieldset>
  );
}

function SkillsSection({ skills, onChange }) {
  // Keep the raw text locally so typing commas/spaces feels natural
  const [text, setText] = useState((skills || []).join(', '));
  return (
    <fieldset className="section">
      <legend>Skills</legend>
      <label className="full">
        Comma-separated (e.g. React, Node.js, SQL)
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            onChange(e.target.value.split(',').map((s) => s.trim()).filter(Boolean));
          }}
        />
      </label>
    </fieldset>
  );
}

export default function ResumeForm({ resume, onChange }) {
  const setPersonal = (key, value) =>
    onChange((prev) => ({ ...prev, personal: { ...prev.personal, [key]: value } }));
  const setList = (key) => (items) => onChange((prev) => ({ ...prev, [key]: items }));

  return (
    <form className="stack" onSubmit={(e) => e.preventDefault()}>
      <fieldset className="section">
        <legend>Personal details</legend>
        <div className="fields">
          {PERSONAL_FIELDS.map((f) => (
            <Field key={f.name} field={f} value={resume.personal?.[f.name]} onChange={(v) => setPersonal(f.name, v)} />
          ))}
          <Field
            field={{ name: 'summary', label: 'Professional summary', type: 'textarea' }}
            value={resume.personal?.summary}
            onChange={(v) => setPersonal('summary', v)}
          />
        </div>
      </fieldset>

      <ListSection config={SECTIONS.experience} items={resume.experience || []} onChange={setList('experience')} />
      <ListSection config={SECTIONS.education} items={resume.education || []} onChange={setList('education')} />
      <ListSection config={SECTIONS.projects} items={resume.projects || []} onChange={setList('projects')} />
      <SkillsSection skills={resume.skills} onChange={setList('skills')} />
    </form>
  );
}
