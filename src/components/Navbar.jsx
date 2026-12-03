import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight, LayoutDashboard } from 'lucide-react';
import { FundoraLogo } from './FundoraLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const Navbar = ({ onSignIn, onGetStarted, onOpenWorkspace }) => {
  const { isAuthenticated, user } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Product', href: '#product' },
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'AI Agents', href: '#ai-agents' },
    { label: 'Governance', href: '#trust' },
  ];

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-[#E5E7EB] shadow-subtle py-3.5'
          : 'bg-white/40 backdrop-blur-sm border-b border-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <a
            href="#"
            className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg"
            aria-label="Fundora Home"
          >
            <FundoraLogo size="md" />
          </a>

          <nav
            className="hidden md:flex items-center gap-1 bg-[#F7F8FA]/90 backdrop-blur-md px-3 py-1.5 rounded-full border border-[#E5E7EB]/80 shadow-subtle"
            onMouseLeave={() => setHoveredIndex(null)}
          >
            {navLinks.map((link, idx) => (
              <a
                key={link.label}
                href={link.href}
                onMouseEnter={() => setHoveredIndex(idx)}
                className="relative text-sm font-medium text-[#667085] hover:text-[#111827] px-3.5 py-1.5 rounded-full transition-colors duration-150 z-10"
              >
                {hoveredIndex === idx && (
                  <motion.div
                    layoutId="nav-hover-pill"
                    className="absolute inset-0 bg-white rounded-full shadow-subtle -z-10"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onOpenWorkspace}
              type="button"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-blue-700 bg-blue-50/70 hover:bg-blue-100/70 border border-blue-200/60 px-3 py-2 rounded-xl transition-all"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{isAuthenticated ? 'Open Workspace' : 'Explore Platform'}</span>
            </motion.button>

            {isAuthenticated ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenWorkspace}
                type="button"
                className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-[#111827] hover:bg-[#1f2937] px-3.5 py-2 rounded-xl shadow-sm"
              >
                <span>{user?.name?.split(' ')[0] || 'Dashboard'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            ) : (
              <>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onSignIn}
                  type="button"
                  className="text-sm font-medium text-[#667085] hover:text-[#111827] px-3 py-2 rounded-lg transition-colors duration-150"
                >
                  Sign In
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.03, boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.2)' }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onGetStarted}
                  type="button"
                  className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-white bg-[#111827] hover:bg-[#1f2937] px-4 py-2 rounded-xl shadow-sm transition-all duration-200 group"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </motion.button>
              </>
            )}
          </div>

          <div className="flex md:hidden">
            <motion.button
              whileTap={{ scale: 0.9 }}
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-[#667085] hover:text-[#111827] hover:bg-[#F7F8FA]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
              className="md:hidden overflow-hidden mt-3 border-t border-[#E5E7EB] bg-white rounded-2xl p-4 shadow-elevated"
            >
              <div className="flex flex-col space-y-2">
                {navLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium text-[#667085] hover:text-[#111827] px-3 py-2 rounded-lg hover:bg-[#F7F8FA] transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="pt-3 border-t border-[#E5E7EB] flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenWorkspace && onOpenWorkspace();
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-sm font-semibold text-[#2563EB] bg-blue-50 border border-blue-200 rounded-lg"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Explore Platform</span>
                  </button>
                  {!isAuthenticated && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onSignIn && onSignIn();
                        }}
                        className="w-full text-center py-2 text-sm font-medium text-[#111827] border border-[#E5E7EB] rounded-lg hover:bg-[#F7F8FA]"
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onGetStarted && onGetStarted();
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium text-white bg-[#111827] hover:bg-[#1f2937] rounded-lg shadow-sm"
                      >
                        <span>Get Started</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
};
