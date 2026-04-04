import React from 'react';
import './Testimonials.css';

interface Testimonial {
  quote: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
  metric?: string;
}

const testimonials: Testimonial[] = [
  {
    quote: "SaaSify transformed how our team works. We've cut our project delivery time in half and our clients couldn't be happier.",
    author: "Sarah Chen",
    role: "VP of Engineering",
    company: "TechFlow",
    avatar: "SC",
    metric: "50% faster delivery",
  },
  {
    quote: "The automation features alone saved us 20 hours per week. It's like having an extra team member who never sleeps.",
    author: "Marcus Johnson",
    role: "Product Manager",
    company: "Innovate Labs",
    avatar: "MJ",
    metric: "20 hours saved weekly",
  },
  {
    quote: "Finally, a tool that actually understands how modern teams work. The integrations are seamless and the UI is beautiful.",
    author: "Emily Rodriguez",
    role: "Design Lead",
    company: "Creative Studio",
    avatar: "ER",
    metric: "100% team adoption",
  },
];

export const Testimonials: React.FC = () => {
  return (
    <section id="testimonials" className="testimonials section">
      <div className="testimonials__container container">
        <div className="testimonials__header">
          <span className="testimonials__label">Testimonials</span>
          <h2 className="testimonials__title">
            Loved by teams everywhere
          </h2>
          <p className="testimonials__description">
            Don't just take our word for it. Here's what our customers have to say about their experience with SaaSify.
          </p>
        </div>
        
        <div className="testimonials__grid">
          {testimonials.map((testimonial, index) => (
            <article key={index} className="testimonials__card">
              {testimonial.metric && (
                <div className="testimonials__metric">
                  {testimonial.metric}
                </div>
              )}
              <blockquote className="testimonials__quote">
                "{testimonial.quote}"
              </blockquote>
              <div className="testimonials__author">
                <div 
                  className="testimonials__avatar"
                  aria-hidden="true"
                >
                  {testimonial.avatar}
                </div>
                <div className="testimonials__author-info">
                  <cite className="testimonials__author-name">
                    {testimonial.author}
                  </cite>
                  <p className="testimonials__author-role">
                    {testimonial.role} at {testimonial.company}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
