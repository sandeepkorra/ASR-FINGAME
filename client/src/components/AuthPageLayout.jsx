import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, Leaf, ShieldCheck, Sprout } from 'lucide-react';
import learningIllustration from '../assets/financial-literacy-learning.svg';

const backgroundArt = {
  register: {
    image: learningIllustration,
    alt: 'Students learning budgeting and saving in an Eastern Ghats-inspired financial literacy game',
  },
  login: {
    image: learningIllustration,
    alt: 'Students learning budgeting and saving in an Eastern Ghats-inspired financial literacy game',
  },
};

function AuthBackground({ mode }) {
  const art = backgroundArt[mode] || backgroundArt.login;

  return (
    <>
      <img className="auth-landscape-art" src={art.image} alt={art.alt} />
      <div className="auth-landscape-shade" />
      <div className="auth-finance-visual" aria-hidden="true">
        <span className="auth-finance-rupee">₹</span>
        <span className="auth-finance-copy">
          <strong>Plan · Save · Grow</strong>
          <span className="auth-finance-progress"><i /></span>
          <small>Small steps, brighter goals</small>
        </span>
      </div>
    </>
  );
}

export function AuthPageLayout({ children, mode }) {
  const isRegister = mode === 'register';

  return (
    <section className={`auth-page-shell auth-page-${mode}`}>
      <div className="auth-landscape-panel">
        <AuthBackground mode={mode} />
        <Link className="auth-landscape-brand" to="/" aria-label="ASR FinGame Simulator home">
          <span><Sprout size={19} aria-hidden="true" /></span>
          <strong>ASR FinGame Simulator</strong>
        </Link>
        <div className="auth-landscape-copy">
          <span className="auth-landscape-kicker"><Leaf size={14} aria-hidden="true" /> Learn for life</span>
          <h2>{isRegister ? 'Grow your financial confidence.' : 'Your learning journey grows from here.'}</h2>
          <p>Explore money choices in a safe learning space inspired by the Eastern Ghats.</p>
          <div className="auth-landscape-points">
            <span><ShieldCheck size={16} aria-hidden="true" /> Virtual money, no real-world risk</span>
            <span><BookOpenCheck size={16} aria-hidden="true" /> Learn one decision at a time</span>
          </div>
        </div>
        <p className="auth-landscape-credit">Created by Sahadev, Jagadeesh &amp; Tejesh</p>
      </div>
      <div className="auth-form-side">
        <div className="auth-form-card">{children}</div>
      </div>
    </section>
  );
}
