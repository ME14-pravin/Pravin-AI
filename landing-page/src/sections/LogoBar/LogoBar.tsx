import React from 'react';
import './LogoBar.css';

const logos = [
  { name: 'Stripe', width: 80 },
  { name: 'Notion', width: 90 },
  { name: 'Slack', width: 85 },
  { name: 'Vercel', width: 85 },
  { name: 'Linear', width: 80 },
  { name: 'Figma', width: 75 },
];

export const LogoBar: React.FC = () => {
  return (
    <section className="logo-bar" aria-labelledby="logo-bar-title">
      <div className="logo-bar__container container">
        <p id="logo-bar-title" className="logo-bar__title">
          Trusted by innovative teams worldwide
        </p>
        <div className="logo-bar__logos">
          {logos.map((logo) => (
            <div key={logo.name} className="logo-bar__logo-item">
              <svg
                width={logo.width}
                height="32"
                viewBox={`0 0 ${logo.width} 32`}
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-label={`${logo.name} logo`}
                role="img"
              >
                <rect
                  x="0"
                  y="8"
                  width={logo.width}
                  height="16"
                  rx="4"
                  fill="var(--color-neutral-400)"
                />
                <text
                  x={logo.width / 2}
                  y="20"
                  textAnchor="middle"
                  fill="var(--color-neutral-0)"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="var(--font-family-primary)"
                >
                  {logo.name}
                </text>
              </svg>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LogoBar;
