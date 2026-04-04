import React from 'react';
import { Button } from '../../components/Button';
import './Hero.css';

export const Hero: React.FC = () => {
  return (
    <section className="hero">
      <div className="hero__container container">
        <div className="hero__content">
          <div className="hero__badge">
            <span className="hero__badge-icon">✨</span>
            <span className="hero__badge-text">New: AI-powered analytics now available</span>
          </div>
          
          <h1 className="hero__title">
            Ship products faster with <span className="hero__title-highlight">intelligent automation</span>
          </h1>
          
          <p className="hero__description">
            Streamline your workflow, automate repetitive tasks, and focus on what matters most. 
            Join thousands of teams who ship 2x faster with SaaSify.
          </p>
          
          <div className="hero__actions">
            <Button variant="primary" size="lg" href="#signup">
              Start Free Trial
              <svg 
                width="20" 
                height="20" 
                viewBox="0 0 20 20" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path 
                  d="M4.16666 10H15.8333M15.8333 10L10 4.16667M15.8333 10L10 15.8333" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </Button>
            <Button variant="outline" size="lg" href="#demo">
              <svg 
                width="20" 
                height="20" 
                viewBox="0 0 20 20" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path 
                  d="M10 18.3333C14.6024 18.3333 18.3333 14.6024 18.3333 10C18.3333 5.39763 14.6024 1.66667 10 1.66667C5.39762 1.66667 1.66666 5.39763 1.66666 10C1.66666 14.6024 5.39762 18.3333 10 18.3333Z" 
                  stroke="currentColor" 
                  strokeWidth="1.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path 
                  d="M8.33334 7.5L12.5 10L8.33334 12.5V7.5Z" 
                  stroke="currentColor" 
                  strokeWidth="1.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
              Watch Demo
            </Button>
          </div>
          
          <div className="hero__trust">
            <span className="hero__trust-text">No credit card required</span>
            <span className="hero__trust-separator">•</span>
            <span className="hero__trust-text">14-day free trial</span>
            <span className="hero__trust-separator">•</span>
            <span className="hero__trust-text">Cancel anytime</span>
          </div>
        </div>
        
        <div className="hero__visual">
          <div className="hero__image-wrapper">
            <div className="hero__image-placeholder">
              <svg 
                width="100%" 
                height="100%" 
                viewBox="0 0 600 400" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
                aria-label="Dashboard preview illustration"
                role="img"
              >
                <rect width="600" height="400" rx="12" fill="var(--color-neutral-100)"/>
                <rect x="20" y="20" width="560" height="40" rx="8" fill="var(--color-neutral-200)"/>
                <rect x="20" y="80" width="160" height="300" rx="8" fill="var(--color-neutral-200)"/>
                <rect x="200" y="80" width="380" height="140" rx="8" fill="var(--color-primary-100)"/>
                <rect x="200" y="240" width="180" height="140" rx="8" fill="var(--color-neutral-200)"/>
                <rect x="400" y="240" width="180" height="140" rx="8" fill="var(--color-neutral-200)"/>
                <circle cx="290" cy="150" r="40" fill="var(--color-primary-500)"/>
                <path d="M275 150L285 160L305 140" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
