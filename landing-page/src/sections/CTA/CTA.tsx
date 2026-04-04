import React from 'react';
import { Button } from '../../components/Button';
import './CTA.css';

export const CTA: React.FC = () => {
  return (
    <section className="cta section">
      <div className="cta__container container">
        <div className="cta__content">
          <h2 className="cta__title">
            Ready to transform your workflow?
          </h2>
          <p className="cta__description">
            Join thousands of teams who ship faster with SaaSify. Start your free trial today — no credit card required.
          </p>
          <div className="cta__actions">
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
            <Button variant="outline" size="lg" href="#contact">
              Talk to Sales
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
