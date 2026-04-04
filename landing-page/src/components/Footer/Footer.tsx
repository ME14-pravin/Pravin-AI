import React from 'react';
import './Footer.css';

interface FooterLink {
  label: string;
  href: string;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

const footerSections: FooterSection[] = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Integrations', href: '#integrations' },
      { label: 'Changelog', href: '#changelog' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Blog', href: '#blog' },
      { label: 'Careers', href: '#careers' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '#docs' },
      { label: 'Help Center', href: '#help' },
      { label: 'Community', href: '#community' },
      { label: 'API Reference', href: '#api' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '#privacy' },
      { label: 'Terms of Service', href: '#terms' },
      { label: 'Cookie Policy', href: '#cookies' },
      { label: 'Security', href: '#security' },
    ],
  },
];

const socialLinks = [
  {
    name: 'Twitter',
    href: '#twitter',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19.1667 2.5C18.3687 3.06287 17.4851 3.49348 16.55 3.775C16.0481 3.19788 15.381 2.78893 14.6392 2.60329C13.8975 2.41765 13.1162 2.46431 12.4018 2.73704C11.6874 3.00978 11.0737 3.49529 10.6442 4.12918C10.2146 4.76308 9.98973 5.51509 10 6.28333V7.11667C8.53553 7.15541 7.08444 6.82763 5.77588 6.16287C4.46732 5.49811 3.34192 4.51678 2.5 3.30833C2.5 3.30833 -0.833333 10.8333 6.66667 14.1667C4.95044 15.3317 2.90601 15.9158 0.833336 15.8333C8.33334 20 17.5 15.8333 17.5 6.25C17.4992 6.01788 17.4769 5.78634 17.4333 5.55833C18.2838 4.71958 18.8841 3.66062 19.1667 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    name: 'LinkedIn',
    href: '#linkedin',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M13.3333 6.66667C14.6594 6.66667 15.9312 7.19345 16.8689 8.13113C17.8065 9.06881 18.3333 10.3406 18.3333 11.6667V17.5H15V11.6667C15 11.2246 14.8244 10.8007 14.5118 10.4882C14.1993 10.1756 13.7754 10 13.3333 10C12.8913 10 12.4674 10.1756 12.1548 10.4882C11.8423 10.8007 11.6667 11.2246 11.6667 11.6667V17.5H8.33333V11.6667C8.33333 10.3406 8.86012 9.06881 9.79779 8.13113C10.7355 7.19345 12.0073 6.66667 13.3333 6.66667Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M5.00001 7.5H1.66667V17.5H5.00001V7.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M3.33334 5C4.25381 5 5.00001 4.2538 5.00001 3.33333C5.00001 2.41286 4.25381 1.66667 3.33334 1.66667C2.41286 1.66667 1.66667 2.41286 1.66667 3.33333C1.66667 4.2538 2.41286 5 3.33334 5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    name: 'GitHub',
    href: '#github',
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7.5 15.8333C3.33333 17.0833 3.33333 13.75 1.66667 13.3333M13.3333 18.3333V15.1083C13.3647 14.7166 13.3109 14.3228 13.1756 13.9537C13.0403 13.5847 12.8266 13.2492 12.55 12.9708C15.1667 12.6792 17.9167 11.7 17.9167 7.22083C17.9164 6.0306 17.4689 4.88457 16.6667 4.00833C17.0466 2.96314 17.0177 1.81301 16.5833 0.787497C16.5833 0.787497 15.5667 0.495831 13.3333 2.0375C11.4627 1.52395 9.48733 1.52395 7.61667 2.0375C5.38333 0.495831 4.36667 0.787497 4.36667 0.787497C3.93231 1.81301 3.90343 2.96314 4.28333 4.00833C3.47491 4.89098 3.02702 6.04815 3.03333 7.24583C3.03333 11.6917 5.78333 12.6708 8.4 12.9958C8.12655 13.2718 7.91458 13.6033 7.77895 13.968C7.64332 14.3328 7.58709 14.7222 7.61333 15.1083V18.3333" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__container container">
        <div className="footer__top">
          <div className="footer__brand">
            <a href="/" className="footer__logo" aria-label="SaaSify Home">
              <svg
                width="32"
                height="32"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect width="32" height="32" rx="8" fill="var(--color-primary-600)" />
                <path
                  d="M10 16L14 20L22 12"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="footer__logo-text">SaaSify</span>
            </a>
            <p className="footer__tagline">
              Empowering teams to ship faster and work smarter.
            </p>
            <div className="footer__social">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  className="footer__social-link"
                  aria-label={`Follow us on ${social.name}`}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <div className="footer__links">
            {footerSections.map((section) => (
              <div key={section.title} className="footer__section">
                <h3 className="footer__section-title">{section.title}</h3>
                <ul className="footer__section-list">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="footer__link">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copyright">
            © {currentYear} SaaSify. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
