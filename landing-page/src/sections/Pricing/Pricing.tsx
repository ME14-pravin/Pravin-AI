import React, { useState } from 'react';
import { Button } from '../../components/Button';
import './Pricing.css';

interface PricingPlan {
  name: string;
  description: string;
  monthlyPrice: number | null;
  yearlyPrice: number | null;
  features: string[];
  cta: string;
  popular?: boolean;
}

const plans: PricingPlan[] = [
  {
    name: 'Starter',
    description: 'Perfect for individuals and small projects',
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: [
      'Up to 3 projects',
      '1 team member',
      'Basic analytics',
      'Email support',
      '1GB storage',
    ],
    cta: 'Get Started',
  },
  {
    name: 'Pro',
    description: 'Best for growing teams and businesses',
    monthlyPrice: 29,
    yearlyPrice: 24,
    features: [
      'Unlimited projects',
      'Up to 10 team members',
      'Advanced analytics',
      'Priority support',
      '50GB storage',
      'Custom integrations',
      'API access',
    ],
    cta: 'Start Free Trial',
    popular: true,
  },
  {
    name: 'Enterprise',
    description: 'For large organizations with custom needs',
    monthlyPrice: null,
    yearlyPrice: null,
    features: [
      'Everything in Pro',
      'Unlimited team members',
      'Custom analytics',
      'Dedicated support',
      'Unlimited storage',
      'SSO & SAML',
      'Custom contracts',
      'SLA guarantee',
    ],
    cta: 'Contact Sales',
  },
];

export const Pricing: React.FC = () => {
  const [isYearly, setIsYearly] = useState(true);

  return (
    <section id="pricing" className="pricing section">
      <div className="pricing__container container">
        <div className="pricing__header">
          <span className="pricing__label">Pricing</span>
          <h2 className="pricing__title">
            Simple, transparent pricing
          </h2>
          <p className="pricing__description">
            Choose the plan that's right for you. All plans include a 14-day free trial.
          </p>
          
          <div className="pricing__toggle">
            <span className={`pricing__toggle-label ${!isYearly ? 'pricing__toggle-label--active' : ''}`}>
              Monthly
            </span>
            <button
              className="pricing__toggle-switch"
              onClick={() => setIsYearly(!isYearly)}
              aria-pressed={isYearly}
              aria-label={`Switch to ${isYearly ? 'monthly' : 'yearly'} billing`}
            >
              <span className={`pricing__toggle-knob ${isYearly ? 'pricing__toggle-knob--yearly' : ''}`} />
            </button>
            <span className={`pricing__toggle-label ${isYearly ? 'pricing__toggle-label--active' : ''}`}>
              Yearly
              <span className="pricing__toggle-badge">Save 20%</span>
            </span>
          </div>
        </div>
        
        <div className="pricing__grid">
          {plans.map((plan, index) => (
            <article 
              key={index} 
              className={`pricing__card ${plan.popular ? 'pricing__card--popular' : ''}`}
            >
              {plan.popular && (
                <div className="pricing__card-badge">Most Popular</div>
              )}
              <div className="pricing__card-header">
                <h3 className="pricing__card-name">{plan.name}</h3>
                <p className="pricing__card-description">{plan.description}</p>
              </div>
              
              <div className="pricing__card-price">
                {plan.monthlyPrice !== null ? (
                  <>
                    <span className="pricing__card-currency">$</span>
                    <span className="pricing__card-amount">
                      {isYearly ? plan.yearlyPrice : plan.monthlyPrice}
                    </span>
                    <span className="pricing__card-period">/month</span>
                  </>
                ) : (
                  <span className="pricing__card-custom">Custom</span>
                )}
              </div>
              
              <ul className="pricing__card-features">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="pricing__card-feature">
                    <svg 
                      width="20" 
                      height="20" 
                      viewBox="0 0 20 20" 
                      fill="none" 
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <path 
                        d="M16.6667 5L7.50001 14.1667L3.33334 10" 
                        stroke="currentColor" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                      />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
              
              <Button 
                variant={plan.popular ? 'primary' : 'outline'} 
                size="lg" 
                fullWidth
              >
                {plan.cta}
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
