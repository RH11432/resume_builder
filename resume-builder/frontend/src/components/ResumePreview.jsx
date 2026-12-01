const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "2023-04" -> "Apr 2023"
function formatMonth(value) {
  if (!value) return '';
  const [year, month] = value.split('-');
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}

function dateRange(start, end, current) {
  const s = formatMonth(start);
  const e = current ? 'Present' : formatMonth(end);
  if (!s && !e) return '';
  return [s, e].filter(Boolean).join(' – ');
}

// Turns multi-line text into bullet points
function Bullets({ text }) {
  const lines = (text || '')
    .split('\n')
    .map((l) => l.replace(/^[\s•\-*]+/, '').trim())
    .filter(Boolean);
  if (!lines.length) return null;
  return (
    <ul>
      {lines.map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ul>
  );
}

function Section({ title, children }) {
  return (
    <section className="r-section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export default function ResumePreview({ resume }) {
  const p = resume.personal || {};
  const contacts = [p.email, p.phone, p.location, p.website, p.linkedin].filter(Boolean);
  const experience = (resume.experience || []).filter((x) => x.position || x.company);
  const education = (resume.education || []).filter((x) => x.school || x.degree);
  const projects = (resume.projects || []).filter((x) => x.name);
  const skills = resume.skills || [];

  return (
    <div className={`resume-page template-${resume.template || 'classic'}`}>
      <header className="r-header">
        <h1>{p.fullName || 'Your Name'}</h1>
        {p.jobTitle && <p className="r-headline">{p.jobTitle}</p>}
        {contacts.length > 0 && <p className="r-contact">{contacts.join('  •  ')}</p>}
      </header>

      {p.summary && (
        <Section title="Summary">
          <p>{p.summary}</p>
        </Section>
      )}

      {experience.length > 0 && (
        <Section title="Experience">
          {experience.map((x, i) => (
            <div className="r-item" key={x._id || i}>
              <div className="r-item-head">
                <strong>{x.position}</strong>
                <span>{dateRange(x.startDate, x.endDate, x.current)}</span>
              </div>
              <div className="r-item-sub">
                {[x.company, x.location].filter(Boolean).join(' · ')}
              </div>
              <Bullets text={x.description} />
            </div>
          ))}
        </Section>
      )}

      {education.length > 0 && (
        <Section title="Education">
          {education.map((x, i) => (
            <div className="r-item" key={x._id || i}>
              <div className="r-item-head">
                <strong>{[x.degree, x.field].filter(Boolean).join(', ')}</strong>
                <span>{dateRange(x.startDate, x.endDate)}</span>
              </div>
              <div className="r-item-sub">{x.school}</div>
              <Bullets text={x.description} />
            </div>
          ))}
        </Section>
      )}

      {projects.length > 0 && (
        <Section title="Projects">
          {projects.map((x, i) => (
            <div className="r-item" key={x._id || i}>
              <div className="r-item-head">
                <strong>{x.name}</strong>
                {x.link && <span className="r-link">{x.link}</span>}
              </div>
              <Bullets text={x.description} />
            </div>
          ))}
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Skills">
          <ul className="r-skills">
            {skills.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
