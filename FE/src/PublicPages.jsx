import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Check, ClipboardList, LayoutGrid, Plus, X, Zap } from "lucide-react";

function Feature({ icon, number, title, copy }) {
  return (
    <article className="feature-card">
      <div className="feature-card-top"><span className="feature-icon">{icon}</span><span className="feature-number">{number}</span></div>
      <h3>{title}</h3><p>{copy}</p>
    </article>
  );
}

function SimplePage({ eyebrow, title, children }) {
  return (
    <main className="simple-page page-width">
      <div className="simple-hero">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
      </div>
      <div className="simple-content">{children}</div>
    </main>
  );
}

export function About() {
  return (
    <SimplePage eyebrow="A small team tool" title={<>Good work needs<br /><em>good conditions.</em></>}>
      <p className="lead">Flow Board is built around a simple belief: teams do their best work when the work is visible, the next step is clear, and the tool gets out of the way.</p>
      <div className="about-grid">
        <div>
          <span className="eyebrow">Our principle</span>
          <h2>Make momentum tangible.</h2>
        </div>
        <p>Not more ceremony. Not another place to update. Just a focused space where your team can see what matters and move it forward together.</p>
      </div>
    </SimplePage>
  );
}

export function FeaturesPage() {
  return (
    <SimplePage eyebrow="A simple operating system" title={<>Everything your team needs.<br /><em>Nothing in the way.</em></>}>
      <p className="lead">Keep projects, priorities, and people in one calm workspace. Flow Board gives your team a clear view of what matters and what happens next.</p>
      <div className="feature-grid">
        <Feature icon={<LayoutGrid />} number="01" title="One clear view" copy="Bring projects, priorities, and people into a workspace that makes sense at a glance." />
        <Feature icon={<Zap />} number="02" title="Less handoff" copy="Cards carry the context. Teammates can pick up the next move without another meeting." />
        <Feature icon={<BarChart3 />} number="03" title="Visible momentum" copy="Move work through a focused flow and see what is actually happening." />
      </div>
      <p className="faq-contact">See how it all fits together? <Link to="/how-it-works">How it works <ArrowRight size={14} /></Link></p>
    </SimplePage>
  );
}

export function HowItWorks() {
  return (
    <SimplePage eyebrow="A rhythm your team can keep" title={<>From first thought<br /><em>to finished work.</em></>}>
      <p className="lead">A simple flow helps everyone understand what is planned, what is moving, and what is done.</p>
      <div className="flow-steps how-steps-panel">
        <article><span className="flow-step-number">01</span><ClipboardList size={21} /><h3>Get it clear</h3><p>Collect ideas and priorities in a shared organization and board.</p></article>
        <article><span className="flow-step-number">02</span><Zap size={21} /><h3>Keep it moving</h3><p>Add cards, set an owner, and move work into progress when it starts.</p></article>
        <article><span className="flow-step-number">03</span><Check size={21} /><h3>Finish with focus</h3><p>Move completed work to Done and make room for what matters next.</p></article>
      </div>
      <p className="faq-contact">Want to try the workflow? <Link to="/signup">Create your free workspace <ArrowRight size={14} /></Link></p>
    </SimplePage>
  );
}

export function Pricing() {
  return (
    <SimplePage eyebrow="Free to use" title={<>Simple tools.<br /><em>No price tag.</em></>}>
      <div className="price-card">
        <div>
          <span className="eyebrow">Flow Board</span>
          <h2>Completely free.</h2>
          <p>Use every available Flow Board feature at no cost. Create a workspace, organize boards, and invite your team.</p>
        </div>
        <div className="price-value">
          <strong>$0</strong>
          <span>always</span>
        </div>
        <Link className="btn btn-primary" to="/signup">Start for free <ArrowRight size={16} /></Link>
      </div>
    </SimplePage>
  );
}

export function FAQ() {
  return (
    <SimplePage eyebrow="Questions, answered" title={<>The short version<br /><em>of how it works.</em></>}>
      <div className="faq-list">
        <Faq q="What is Flow Board?" a="A lightweight workspace for teams to organize projects, keep priorities visible, and move cards from idea to done." />
        <Faq q="Do I need a team to use it?" a="No. Start by creating an organization for your work, then invite teammates when there is something useful to share." />
        <Faq q="How do organizations and boards work?" a="Organizations bring people together. Each organization can have multiple boards, and each board organizes work into cards." />
        <Faq q="Can I move cards between stages?" a="Yes. Every board has Up next, In progress, and Done columns. Drag a card to another column or use its actions menu." />
        <Faq q="Who can invite members or delete boards?" a="Organization administrators can invite and remove members and manage boards. All members can view and update cards." />
        <Faq q="Is Flow Board free?" a="Flow Board is currently available at no cost while the product is in early access." />
      </div>
      <p className="faq-contact">Still have a question? <Link to="/contact">Get in touch <ArrowRight size={14} /></Link></p>
    </SimplePage>
  );
}

function Faq({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`faq-item${open ? " open" : ""}`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{q}</span>
        {open ? <X size={18} /> : <Plus size={18} />}
      </button>
      {open && <p>{a}</p>}
    </div>
  );
}

export function Contact() {
  return (
    <SimplePage eyebrow="Say hello" title={<>Have a good<br /><em>question?</em></>}>
      <div className="contact-card">
        <p>We would love to hear what you are building, what feels stuck, or what would make Flow Board more useful.</p>
        <a className="btn btn-primary" href="mailto:hello@flowboard.local">
          hello@flowboard.local <ArrowRight size={16} />
        </a>
      </div>
    </SimplePage>
  );
}

export function Privacy() {
  return (
    <SimplePage eyebrow="The fine print" title={<>Privacy, in<br /><em>plain language.</em></>}>
      <div className="prose">
        <p>Flow Board uses the information needed to create your account and power your workspace. Your password is encrypted before it is stored. We do not sell your information.</p>
        <h2>What we store</h2>
        <p>Your username, email, password hash, workspace memberships, boards, and cards. Session information is used to keep you signed in securely.</p>
        <h2>Questions</h2>
        <p>For privacy questions, contact the Flow Board team.</p>
      </div>
    </SimplePage>
  );
}

