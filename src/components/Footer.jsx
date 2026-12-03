import React from 'react';
import { ArrowUp } from 'lucide-react';
import { FundoraLogo } from './FundoraLogo.jsx';

export const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="about" className="bg-[#F7F8FA] border-t border-[#E5E7EB] pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#E5E7EB]">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <FundoraLogo size="lg" showTagline={true} />

            <p className="text-sm text-[#667085] leading-relaxed max-w-sm pt-1">
              Fundora is the AI-powered fundraising platform helping founders discover suitable investors,
              prepare personalized outreach, and navigate their entire fundraising journey with confidence.
            </p>

            <div className="pt-2 text-xs text-[#667085] space-y-1">
              <div>Orchestrated via Deep Seek Harness multi-agent runtime.</div>
              <div>Strict human-in-the-loop oversight guaranteed.</div>
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827] mb-4">
              Product
            </h4>
            <ul className="space-y-2.5 text-sm text-[#667085]">
              <li>
                <a href="#product" className="hover:text-[#111827] transition-colors">
                  Autonomous Flow
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#111827] transition-colors">
                  Investor Discovery
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#111827] transition-colors">
                  Compatibility Matching
                </a>
              </li>
              <li>
                <a href="#trust" className="hover:text-[#111827] transition-colors">
                  Human Oversight
                </a>
              </li>
            </ul>
          </div>

          {/* Features Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827] mb-4">
              Features
            </h4>
            <ul className="space-y-2.5 text-sm text-[#667085]">
              <li>
                <a href="#features" className="hover:text-[#111827] transition-colors">
                  AI Investor Matching
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#111827] transition-colors">
                  Fundraising CRM
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#111827] transition-colors">
                  AI Outreach Assistant
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#111827] transition-colors">
                  Pitch Pilot & DataRoom
                </a>
              </li>
              <li>
                <a href="#ai-agents" className="hover:text-[#111827] transition-colors">
                  Multi-Agent Workforce
                </a>
              </li>
            </ul>
          </div>

          {/* About Us & Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#111827] mb-4">
              About Us
            </h4>
            <ul className="space-y-2.5 text-sm text-[#667085]">
              <li>
                <a href="#about" className="hover:text-[#111827] transition-colors">
                  Company Vision
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#111827] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="mailto:contact@fundora.ai" className="hover:text-[#111827] transition-colors">
                  contact@fundora.ai
                </a>
              </li>
              <li>
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium text-xs bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  All Systems Operational
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright & attribution */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#667085]">
          <div>
            © {new Date().getFullYear()} Fundora. All rights reserved. Fundraising, Reimagined.
          </div>
          <div className="flex items-center gap-6">
            <span className="hover:text-[#111827] transition-colors cursor-pointer">
              Privacy Policy
            </span>
            <span className="hover:text-[#111827] transition-colors cursor-pointer">
              Terms of Service
            </span>
            <span className="hover:text-[#111827] transition-colors cursor-pointer">
              Security Overview
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
