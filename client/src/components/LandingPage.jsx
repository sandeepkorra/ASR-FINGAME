import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  BadgeIndianRupee,
  BookOpenCheck,
  HeartHandshake,
  Leaf,
  PiggyBank,
  ShieldCheck,
  Sparkles,
  Sprout,
  TrendingUp,
  WalletCards,
} from 'lucide-react';
import learningIllustration from '../assets/financial-literacy-learning.svg';
import borraCavesImage from '../assets/borra-caves.jpg';

const features = [
  {
    icon: WalletCards,
    title: 'Budget with confidence',
    description: 'Make a simple plan for income and expenses, then see how everyday choices shape your monthly balance.',
    tone: 'sage',
  },
  {
    icon: PiggyBank,
    title: 'Build a saving habit',
    description: 'Set a goal, save toward it over time, and learn why small, steady steps can add up.',
    tone: 'blue',
  },
  {
    icon: BadgeIndianRupee,
    title: 'Spend wisely',
    description: 'Explore needs, wants, and trade-offs through decisions designed for learning—not real-money risk.',
    tone: 'gold',
  },
  {
    icon: ShieldCheck,
    title: 'Prepare for surprises',
    description: 'Discover how an emergency cushion can help you handle unexpected costs in a learning simulation.',
    tone: 'sage',
  },
  {
    icon: TrendingUp,
    title: 'Explore investing safely',
    description: 'Try simulated assets and learn about risk, patience, and long-term thinking with virtual money.',
    tone: 'blue',
  },
];

const steps = [
  ['01', 'Create your learning space', 'Join as a student or teacher and find the learning tools that fit your role.'],
  ['02', 'Try a real-life scenario', 'Work through budgeting, saving, and decision-making challenges in a safe simulation.'],
  ['03', 'Reflect and grow', 'Review what happened, earn learning progress, and try a new strategy next time.'],
];

const sampleMissions = [
  { title: 'Plan a monthly budget', category: 'Everyday choices', icon: WalletCards },
  { title: 'Save toward a goal', category: 'Small steps, big plans', icon: PiggyBank },
  { title: 'Prepare for the unexpected', category: 'Build a safety net', icon: ShieldCheck },
];

const sampleBadges = ['Thoughtful Planner', 'Steady Saver', 'Ready for Surprises'];

function SectionHeading({ eyebrow, title, description, centered = false }) {
  return (
    <div className={`landing-section-heading${centered ? ' is-centered' : ''}`}>
      <p className="landing-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {description && <p className="landing-section-description">{description}</p>}
    </div>
  );
}

function LandingButton({ to, children, kind = 'primary', className = '' }) {
  return (
    <Link className={`landing-button landing-button-${kind} ${className}`} to={to}>
      {children}
    </Link>
  );
}

function LandscapePhoto() {
  return (
    <img
      className="landing-landscape-art"
      src={learningIllustration}
      alt="Illustration of students learning budgeting and saving in a game inspired by the Eastern Ghats"
      loading="eager"
      decoding="async"
    />
  );
}

function CavePhoto() {
  return (
    <img
      className="landing-cave-art"
      src={borraCavesImage}
      alt="Limestone formations inside Borra Caves in the Araku Valley"
      loading="lazy"
      decoding="async"
    />
  );
}

function FeatureCard({ icon: Icon, title, description, tone }) {
  return (
    <article className="landing-feature-card group rounded-2xl border border-forest-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className={`landing-feature-icon tone-${tone}`}>
        <Icon size={23} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}

function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="landing-footer-inner">
        <div>
          <Link className="landing-footer-brand" to="/">
            <Sprout size={21} aria-hidden="true" /> ASR FinGame Simulator
          </Link>
          <p>Financial learning for confident choices—using virtual money only.</p>
          <p className="landing-credits">Created by Sahadev, Jagadeesh &amp; Tejesh</p>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/#learn">Learn</Link>
          <Link to="/#features">What you’ll learn</Link>
          <Link to="/#missions">Missions</Link>
          <Link to="/login">Log in</Link>
          <Link to="/register">Create account</Link>
        </nav>
        <p className="landing-footer-note">Made for students and educators in the ASR district learning community.</p>
      </div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <div className="landing-page">
      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <span className="landing-pill"><Leaf size={15} aria-hidden="true" /> Financial literacy for ASR District learners</span>
          <h1 id="landing-title">Small money choices.<br /><span>Big future possibilities.</span></h1>
          <p>
            Explore budgeting, saving, and thoughtful spending through friendly financial
            simulations made for learners across Alluri Sitharama Raju District.
          </p>
          <div className="landing-hero-actions">
            <LandingButton to="/register">
              Start Learning <ArrowRight size={17} aria-hidden="true" />
            </LandingButton>
            <a className="landing-text-link" href="#learn">
              Explore the experience <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="landing-hero-note">
            <ShieldCheck size={17} aria-hidden="true" />
            <span>Safe practice with virtual money only</span>
          </div>
        </div>
        <div className="landing-hero-visual">
          <LandscapePhoto />
          <div className="landing-art-caption">
            <span className="landing-caption-dot" />
            Students practise money skills in the ASR learning community
          </div>
          <div className="landing-floating-note">
            <span className="landing-note-icon"><Sprout size={20} aria-hidden="true" /></span>
            <span><strong>Grow a little each day</strong><small>Knowledge is your first investment</small></span>
          </div>
          <div className="landing-petal petal-one" aria-hidden="true" />
          <div className="landing-petal petal-two" aria-hidden="true" />
          <div className="landing-petal petal-three" aria-hidden="true" />
        </div>
        <a className="landing-scroll-cue" href="#learn" aria-label="Scroll to learn about financial literacy">
          <ArrowDown size={17} aria-hidden="true" />
        </a>
      </section>

      <section className="landing-intro landing-section" id="learn">
        <div className="landing-intro-mark"><BookOpenCheck size={25} aria-hidden="true" /></div>
        <SectionHeading
          eyebrow="A skill for every season"
          title="Financial literacy starts with everyday decisions."
          description="Understand how money works by practising real-life choices in a supportive, no-risk learning space. Build confidence one decision at a time."
          centered
        />
      </section>

      <section className="landing-features landing-section" id="features">
        <div className="landing-section-top">
          <SectionHeading
            eyebrow="Your money toolkit"
            title="Practical skills. Room to explore."
            description="Simple lessons and interactive challenges help turn important money ideas into habits you can use."
          />
          <Link className="landing-inline-link" to="/scenarios">
            Explore learning missions <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="landing-feature-grid mx-auto grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => <FeatureCard key={feature.title} {...feature} />)}
        </div>
      </section>

      <section className="landing-how landing-section" id="how-it-works">
        <SectionHeading
          eyebrow="How it works"
          title="Learn by trying, reflecting, and growing."
          description="Move at your own pace. Every activity is designed to make financial ideas easier to understand."
          centered
        />
        <div className="landing-steps mx-auto grid grid-cols-1 gap-5 md:grid-cols-3">
          {steps.map(([number, title, description]) => (
            <article className="landing-step" key={number}>
              <span className="landing-step-number">{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-community landing-section" id="community">
        <div className="landing-community-copy">
          <p className="landing-eyebrow">Learning grows together</p>
          <h2>A place for ASR students, teachers, and curious minds.</h2>
          <p>
            Students can practise everyday money decisions. Teachers can build learning
            scenarios and bring a classroom together around financial confidence.
          </p>
          <div className="landing-community-actions">
            <LandingButton to="/register">Join the learning community <ArrowRight size={16} aria-hidden="true" /></LandingButton>
            <Link className="landing-text-link" to="/classrooms">Visit classrooms</Link>
          </div>
        </div>
        <div className="landing-cave-frame">
          <CavePhoto />
          <div className="landing-cave-label">
            <span><Sparkles size={17} aria-hidden="true" /></span>
            <div>
              <strong>Discover the wonder beneath</strong>
              <small>Visit Borra Caves with local guides and artisans to help tourism support tribal livelihoods.</small>
              <a
                className="landing-photo-credit"
                href="https://commons.wikimedia.org/wiki/File:The_Borra_Caves_or_Borra_Guhalu,_at_Ananthagiri_hills_of_the_Araku_Valley_in_Andhra_Pradesh_04.jpg"
                target="_blank"
                rel="noreferrer"
              >
                Photo: Pinakpani · CC BY 4.0
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-missions landing-section" id="missions">
        <div className="landing-section-top">
          <SectionHeading
            eyebrow="A little challenge, a lot of learning"
            title="Missions that make money ideas memorable."
            description="Try a scenario, see how your choices play out, and collect learning milestones along the way."
          />
          <Link className="landing-inline-link" to="/scenarios">
            View scenarios <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="landing-mission-grid mx-auto grid grid-cols-1 gap-4 md:grid-cols-3">
          {sampleMissions.map(({ title, category, icon: Icon }, index) => (
            <Link className="landing-mission-card" key={title} to="/scenarios">
              <span className={`landing-mission-icon mission-${index}`}><Icon size={21} aria-hidden="true" /></span>
              <span><small>{category}</small><strong>{title}</strong></span>
              <ArrowRight className="landing-mission-arrow" size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
        <div className="landing-badges">
          <div className="landing-badges-intro">
            <HeartHandshake size={20} aria-hidden="true" />
            <span><strong>Celebrate progress, not perfection.</strong><small>Example learning badges</small></span>
          </div>
          <div className="landing-badge-list">
            {sampleBadges.map((badge) => <span key={badge}><Sparkles size={13} aria-hidden="true" />{badge}</span>)}
          </div>
        </div>
      </section>

      <section className="landing-final-cta">
        <div>
          <p className="landing-eyebrow">Your next chapter starts here</p>
          <h2>Ready to make your first money move?</h2>
          <p>Start exploring at your pace—with virtual money and real learning.</p>
        </div>
        <LandingButton to="/register">
          Start Learning <ArrowRight size={17} aria-hidden="true" />
        </LandingButton>
      </section>
      <LandingFooter />
    </div>
  );
}
