import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { env } from '../utils/env';
import './Portfolio.css';

/**
 * Portfolio Page Component
 * Showcases the student's developer profile, technical skills,
 * featured projects, and contact details integrated with SkillForge progress.
 */
function Portfolio() {
  const { completedCoursesCount, overallProgress, notesCount } = useApp();

  const skills = [
    { name: 'HTML5 & Semantic Markup', level: 90, tier: 'Advanced' },
    { name: 'CSS3 (Flexbox, Grid, Responsive UI)', level: 85, tier: 'Advanced' },
    { name: 'JavaScript (ES6+, Async/Await)', level: 82, tier: 'Advanced' },
    { name: 'React.js (Hooks, Router, Context)', level: 80, tier: 'Intermediate' },
    { name: 'Testing (Vitest & React Testing Library)', level: 75, tier: 'Intermediate' },
    { name: 'Git, GitHub & REST APIs', level: 74, tier: 'Intermediate' },
  ];

  const projects = [
    {
      title: 'SkillForge Learning Platform',
      badge: 'Featured Capstone',
      description:
        'A full-featured React learning platform with interactive courses, MCQ assessments, study notes CRUD, tested dashboard analytics, and route-based code splitting.',
      tech: ['React 18', 'React Router', 'Context API', 'Vitest'],
      link: '/dashboard',
      linkLabel: 'Open Dashboard →',
    },
    {
      title: 'GitHub Developer Explorer',
      badge: 'REST API App',
      description:
        'Live GitHub profile & repository explorer featuring debounced search, language filtering, sorting, error/retry handling, and IntersectionObserver infinite scrolling.',
      tech: ['Fetch API', 'useDebounce', 'Infinite Scroll', 'Tabs'],
      link: '/github',
      linkLabel: 'Try Explorer →',
    },
    {
      title: 'Interactive MCQ Assessment Engine',
      badge: 'EdTech Tool',
      description:
        'Timed subject-wise quiz engine with question navigation palette, flag-for-review, automated scoring, mastery badges, and detailed answer explanations.',
      tech: ['React', 'useState', 'useEffect', 'useMemo'],
      link: '/quiz',
      linkLabel: 'Take a Quiz →',
    },
  ];

  return (
    <div className="portfolio-page page-container">
      {/* Page Header */}
      <header className="page-header">
        <span className="page-tag">👤 Developer Portfolio</span>
        <h1 className="page-title">{env.studentName}&apos;s Portfolio</h1>
        <p className="page-subtitle">
          Frontend engineering skills, featured web applications, and live
          learning milestones.
        </p>
      </header>

      {/* Hero Profile Card */}
      <section className="portfolio-hero-card">
        <div className="portfolio-hero-banner"></div>
        <div className="portfolio-hero-body">
          <div className="intro-avatar" aria-hidden="true">
            {env.studentName.charAt(0).toUpperCase()}
          </div>

          <div className="intro-content">
            <div className="intro-top-row">
              <div>
                <h2 className="intro-name">{env.studentName}</h2>
                <p className="intro-role">
                  B.Tech CSE Student &bull; Frontend &amp; React Developer
                </p>
              </div>
              <span className="intro-availability-badge">
                ● Open to Projects &amp; Internships
              </span>
            </div>

            <p className="intro-bio">
              Computer Science undergraduate focused on crafting fast,
              accessible, and thoroughly tested web applications with React,
              modern JavaScript, and responsive CSS architecture.
            </p>

            <div className="portfolio-hero-actions">
              <Link to="/github" className="dash-btn-primary">
                🐙 View GitHub Explorer
              </Link>
              <Link to="/courses" className="dash-btn-secondary">
                📚 Explore Courses
              </Link>
            </div>
          </div>
        </div>

        {/* Live SkillForge Metrics Strip */}
        <div className="portfolio-metrics-strip">
          <div className="portfolio-metric">
            <span className="pm-value">{overallProgress}%</span>
            <span className="pm-label">Curriculum Mastery</span>
          </div>
          <div className="portfolio-metric">
            <span className="pm-value">{completedCoursesCount}</span>
            <span className="pm-label">Courses Completed</span>
          </div>
          <div className="portfolio-metric">
            <span className="pm-value">{notesCount}</span>
            <span className="pm-label">Study Notes Written</span>
          </div>
        </div>
      </section>

      {/* Technical Skills Section */}
      <section className="portfolio-section">
        <div className="portfolio-section-head">
          <h2 className="portfolio-section-title">Technical Skills</h2>
          <span className="portfolio-section-sub">
            Core frontend &amp; engineering stack
          </span>
        </div>
        <div className="skills-grid">
          {skills.map((skill) => (
            <div key={skill.name} className="skill-card-item">
              <div className="skill-header">
                <span className="skill-name">{skill.name}</span>
                <span className="skill-tier-badge">{skill.tier}</span>
              </div>
              <div className="skill-bar-row">
                <div className="skill-bar-track">
                  <div
                    className="skill-bar-fill"
                    style={{ width: `${skill.level}%` }}
                  ></div>
                </div>
                <span className="skill-level">{skill.level}%</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Projects Section */}
      <section className="portfolio-section">
        <div className="portfolio-section-head">
          <h2 className="portfolio-section-title">Featured Projects</h2>
          <span className="portfolio-section-sub">
            Interactive modules built in React
          </span>
        </div>
        <div className="projects-grid">
          {projects.map((project) => (
            <article key={project.title} className="project-card">
              <span className="project-badge">{project.badge}</span>
              <h3 className="project-title">{project.title}</h3>
              <p className="project-desc">{project.description}</p>
              <div className="project-tech-list">
                {project.tech.map((t) => (
                  <span key={t} className="project-tech-pill">
                    {t}
                  </span>
                ))}
              </div>
              <Link to={project.link} className="project-card-link">
                {project.linkLabel}
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="portfolio-section portfolio-contact">
        <div className="portfolio-section-head">
          <h2 className="portfolio-section-title">Connect &amp; Contact</h2>
          <span className="portfolio-section-sub">
            Reach out for collaborations or code reviews
          </span>
        </div>
        <div className="contact-grid">
          <a href="mailto:keshav@example.com" className="contact-item">
            <span className="contact-icon" aria-hidden="true">
              📧
            </span>
            <div>
              <span className="contact-label">Email</span>
              <span className="contact-value">keshav@example.com</span>
            </div>
          </a>
          <Link to="/github" className="contact-item">
            <span className="contact-icon" aria-hidden="true">
              🐙
            </span>
            <div>
              <span className="contact-label">GitHub</span>
              <span className="contact-value">github.com/keshav</span>
            </div>
          </Link>
          <div className="contact-item">
            <span className="contact-icon" aria-hidden="true">
              📍
            </span>
            <div>
              <span className="contact-label">Location</span>
              <span className="contact-value">India</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Portfolio;
