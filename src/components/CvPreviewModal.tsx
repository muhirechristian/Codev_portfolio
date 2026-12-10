import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Download,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { downloadCvPdf, getCvPdfObjectUrl } from '../utils/cvPdf.ts';

interface CvPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  pdfUrl: string;
}

export default function CvPreviewModal({
  isOpen,
  onClose,
  pdfUrl,
}: CvPreviewModalProps) {
  const [viewMode, setViewMode] = useState<'digital' | 'pdf'>('digital');
  const [downloading, setDownloading] = useState(false);
  const [resolvedPdfUrl, setResolvedPdfUrl] = useState<string>('');

  // Pre-resolve verified same-origin blob URL so preview & new-tab open never hit a 403 proxy error
  useEffect(() => {
    let active = true;
    if (isOpen) {
      getCvPdfObjectUrl()
        .then((url) => {
          if (active) setResolvedPdfUrl(url);
        })
        .catch(() => {
          if (active) setResolvedPdfUrl(pdfUrl);
        });
    }
    return () => {
      active = false;
    };
  }, [isOpen, pdfUrl]);

  // Keyboard escape listener & body scroll lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadCvPdf();
    } finally {
      setTimeout(() => setDownloading(false), 600);
    }
  };

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        {/* Backdrop */}
        <motion.div
          className="fixed inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          className="relative w-full max-w-4xl h-[92vh] sm:h-[88vh] bg-[#fafafa] dark:bg-[#0c0d0e] rounded-3xl shadow-2xl border hairline flex flex-col overflow-hidden z-20 my-auto transition-colors duration-300"
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b hairline bg-white dark:bg-neutral-900 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-black dark:text-white shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-white leading-tight">
                  Muhire Bagina Christian &mdash; Official CV
                </h3>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono">
                  Kibuye, Karongi, Rwanda &bull; Full-Stack &amp; AI Developer
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {/* Tab Switcher */}
              <div className="flex items-center bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setViewMode('digital')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'digital'
                      ? 'bg-white dark:bg-neutral-700 text-black dark:text-white shadow-xs font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  Digital View
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('pdf')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'pdf'
                      ? 'bg-white dark:bg-neutral-700 text-black dark:text-white shadow-xs font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  Raw PDF
                </button>
              </div>

              {/* Download Button */}
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors cursor-pointer"
                title="Download Official CV (PDF)"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {downloading ? 'Downloading...' : 'Download'}
                </span>
              </button>

              {/* Open in Tab */}
              {resolvedPdfUrl && (
                <a
                  href={resolvedPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  title="Open PDF in new tab"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 flex items-center justify-center text-neutral-600 dark:text-neutral-300 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-6 md:p-8">
            {viewMode === 'digital' ? (
              /* High-fidelity responsive CV paper layout matching Latest_Software_Developer_CV_5d3cc7ec.pdf */
              <div className="max-w-3xl mx-auto space-y-6">
                {/* Page 1 */}
                <div className="bg-white dark:bg-neutral-900/95 rounded-2xl p-6 sm:p-10 shadow-sm border hairline font-sans text-neutral-900 dark:text-neutral-100 space-y-7">
                  {/* Header */}
                  <div className="border-b-2 border-neutral-900 dark:border-neutral-200 pb-5">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white mb-1.5">
                      MUHIRE BAGINA CHRISTIAN
                    </h1>
                    <p className="text-xs sm:text-sm font-semibold text-teal-700 dark:text-teal-400 leading-snug mb-3">
                      Software Developer | Full-Stack Engineering | Artificial Intelligence
                      <br className="hidden sm:inline" />
                      <span className="sm:hidden"> | </span>
                      Data Science | UI/UX Design
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600 dark:text-neutral-300">
                      <span>Kibuye, Karongi, Rwanda</span>
                      <span aria-hidden="true">|</span>
                      <a
                        href="mailto:christianbagina@gmail.com"
                        className="hover:text-black dark:hover:text-white underline-offset-2 hover:underline"
                      >
                        christianbagina@gmail.com
                      </a>
                      <span aria-hidden="true">|</span>
                      <a
                        href="https://muhire-christian-portfolio.vercel.app"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-black dark:hover:text-white underline-offset-2 hover:underline"
                      >
                        muhire-christian-portfolio.vercel.app
                      </a>
                      <span aria-hidden="true">|</span>
                      <a
                        href="https://github.com/muhirechristian"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-black dark:hover:text-white underline-offset-2 hover:underline font-medium"
                      >
                        github.com/muhirechristian
                      </a>
                    </div>
                  </div>

                  {/* Profile */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6">
                    <div className="md:col-span-3">
                      <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400">
                        PROFILE
                      </h2>
                    </div>
                    <div className="md:col-span-9">
                      <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                        Motivated software developer who builds full-stack web applications, backend services and data-driven products. I work across React, TypeScript, Python and FastAPI, and I am currently building EduPredict Rwanda, an AI platform that applies machine learning to student performance. Interested in applied AI, educational technology and software that contributes to Africa&apos;s growing technology ecosystem.
                      </p>
                    </div>
                  </div>

                  {/* Technical Domains */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6">
                    <div className="md:col-span-3">
                      <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400">
                        TECHNICAL DOMAINS
                      </h2>
                    </div>
                    <div className="md:col-span-9 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                        <div>
                          <p className="font-semibold text-neutral-950 dark:text-white">Full-Stack Engineering</p>
                          <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                            React, TypeScript, Node.js, Express.js, REST APIs
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-neutral-950 dark:text-white">Artificial Intelligence &amp; ML</p>
                          <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                            scikit-learn, SHAP explanations, fairness auditing
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-neutral-950 dark:text-white">Data Science &amp; Analytics</p>
                          <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                            Python, Pandas, NumPy, Plotly, predictive analytics
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-neutral-950 dark:text-white">Backend &amp; API Development</p>
                          <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                            FastAPI, Express.js, REST API design
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-neutral-950 dark:text-white">Frontend Engineering</p>
                          <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                            React.js, TypeScript, Tailwind CSS, HTML5, CSS3
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-neutral-950 dark:text-white">Database Engineering</p>
                          <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                            MySQL, SQLite, SQL and NoSQL databases
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-neutral-950 dark:text-white">Mobile Development</p>
                          <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                            React Native (foundational)
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold text-neutral-950 dark:text-white">UI/UX &amp; Product Design</p>
                          <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                            Figma, responsive interface design
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-neutral-700 dark:text-neutral-300 pt-1">
                        <strong className="text-teal-700 dark:text-teal-400">Currently learning:</strong> Cybersecurity, Cloud and DevOps
                      </p>
                    </div>
                  </div>

                  {/* Technical Experience */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6">
                    <div className="md:col-span-3">
                      <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400">
                        TECHNICAL EXPERIENCE
                      </h2>
                    </div>
                    <div className="md:col-span-9 space-y-3.5 text-xs sm:text-sm">
                      <div>
                        <p className="font-semibold text-neutral-950 dark:text-white">Developer, EduPredict Rwanda</p>
                        <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                          AI-powered educational analytics: machine learning models, a FastAPI backend and a React interface.
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-neutral-950 dark:text-white">Developer, Asaabe Caf&eacute; &amp; Restaurant</p>
                        <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                          Hospitality platform for a Lake Kivu caf&eacute;: digital menu, pre-orders, reservations and loyalty rewards.
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-neutral-950 dark:text-white">Developer, Dream ICT Equipment &amp; Services</p>
                        <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                          Product catalogue with RWF pricing, quotation requests and service bookings for Kigali buyers.
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-neutral-950 dark:text-white">Developer, Codev Management System</p>
                        <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                          Business and inventory platform: stock tracking, reorder alerts, sales analytics and supplier orders.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Education */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6">
                    <div className="md:col-span-3">
                      <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400">
                        EDUCATION
                      </h2>
                    </div>
                    <div className="md:col-span-9 space-y-3 text-xs sm:text-sm">
                      <div>
                        <p className="font-semibold text-neutral-950 dark:text-white">
                          Adventist University of Central Africa (AUCA)
                        </p>
                        <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                          Undergraduate studies, second year <span aria-hidden="true">|</span> 2026 to present
                        </p>
                      </div>
                      <div>
                        <p className="font-semibold text-neutral-950 dark:text-white">
                          Lyc&eacute;e Saint Alexandre Sauli de Muhura
                        </p>
                        <p className="text-neutral-600 dark:text-neutral-300 text-xs mt-0.5">
                          Advanced Level Diploma, Software Development <span aria-hidden="true">|</span> 2022 to 2025
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Page 2: Featured Projects & Technical Stack */}
                <div className="bg-white dark:bg-neutral-900/95 rounded-2xl p-6 sm:p-10 shadow-sm border hairline font-sans text-neutral-900 dark:text-neutral-100">
                  <div className="border-b hairline pb-4 mb-6">
                    <p className="text-sm font-bold tracking-tight text-neutral-950 dark:text-white">
                      MUHIRE BAGINA CHRISTIAN
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Curriculum vitae <span aria-hidden="true">|</span> Featured projects and technical skills
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Featured Projects */}
                    <div className="lg:col-span-7 space-y-6">
                      <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400">
                        FEATURED PROJECTS
                      </h2>

                      {/* Project 1 */}
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">EduPredict Rwanda</h3>
                        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                          AI-powered student performance prediction platform
                        </p>
                        <ul className="list-disc list-inside text-xs text-neutral-700 dark:text-neutral-300 space-y-1 leading-relaxed">
                          <li>Three-class academic-standing prediction model built with scikit-learn, with SHAP explanations for each result</li>
                          <li>FastAPI backend connecting the machine learning pipeline to a React and TypeScript interface</li>
                          <li>Fairness auditing, what-if simulation, experiment tracking and reporting for advisers</li>
                        </ul>
                        <p className="text-[11px] text-neutral-600 dark:text-neutral-400 pt-1">
                          <strong className="text-neutral-900 dark:text-neutral-200">Stack:</strong> Python, FastAPI, React, TypeScript, scikit-learn, SHAP, Pandas, Plotly, Tailwind CSS
                        </p>
                        <div className="flex items-center gap-3 text-xs font-medium text-teal-700 dark:text-teal-400">
                          <a href="https://github.com/muhirechristian" target="_blank" rel="noopener noreferrer" className="hover:underline">
                            GitHub
                          </a>
                          <span aria-hidden="true">|</span>
                          <a href="https://edu-predict-6.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:underline">
                            Live demo
                          </a>
                        </div>
                      </div>

                      {/* Project 2 */}
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">Asaabe Caf&eacute; &amp; Restaurant</h3>
                        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                          Hospitality platform for a caf&eacute; in Rubengera, Karongi
                        </p>
                        <ul className="list-disc list-inside text-xs text-neutral-700 dark:text-neutral-300 space-y-1 leading-relaxed">
                          <li>Digital menu with allergen notes, online pickup pre-orders with payment on collection</li>
                          <li>Table reservations and private-event enquiries, plus an events page and photo gallery</li>
                          <li>Points-based loyalty programme with three reward tiers and newsletter sign-up</li>
                        </ul>
                        <p className="text-[11px] text-neutral-600 dark:text-neutral-400 pt-1">
                          <strong className="text-neutral-900 dark:text-neutral-200">Stack:</strong> React, TypeScript, Tailwind CSS, TanStack Query
                        </p>
                        <a href="https://asaabe-cozy-corner.vercel.app/" target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline">
                          Live site
                        </a>
                      </div>

                      {/* Project 3 */}
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">Dream ICT Equipment &amp; Services</h3>
                        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                          Product and service platform for Kigali buyers
                        </p>
                        <ul className="list-disc list-inside text-xs text-neutral-700 dark:text-neutral-300 space-y-1 leading-relaxed">
                          <li>Product browsing with specifications and RWF pricing</li>
                          <li>Quotation requests and service booking workflows</li>
                          <li>Responsive interface architecture for desktop and mobile</li>
                        </ul>
                        <p className="text-[11px] text-neutral-600 dark:text-neutral-400 pt-1">
                          <strong className="text-neutral-900 dark:text-neutral-200">Stack:</strong> React, TypeScript, Tailwind CSS, Vite
                        </p>
                        <a href="https://dream-webiste.vercel.app/" target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline">
                          Live site
                        </a>
                      </div>

                      {/* Project 4 */}
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-neutral-950 dark:text-white">Codev Management System</h3>
                        <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                          Business and inventory management platform
                        </p>
                        <ul className="list-disc list-inside text-xs text-neutral-700 dark:text-neutral-300 space-y-1 leading-relaxed">
                          <li>Warehouse stock tracking with reorder alerts</li>
                          <li>Sales analytics and supplier order workflows</li>
                          <li>REST APIs connecting a React front end to a MySQL database</li>
                        </ul>
                        <p className="text-[11px] text-neutral-600 dark:text-neutral-400 pt-1">
                          <strong className="text-neutral-900 dark:text-neutral-200">Stack:</strong> React, TypeScript, Node.js, Express.js, MySQL
                        </p>
                        <a href="https://codev-management-system.vercel.app/" target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline">
                          Live site
                        </a>
                      </div>
                    </div>

                    {/* Right Column: Technical Stack & Summary */}
                    <div className="lg:col-span-5 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl p-5 border hairline space-y-5 text-xs">
                      <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400 mb-2">
                          TECHNICAL STACK
                        </h3>
                        <div className="space-y-2.5">
                          <div>
                            <p className="font-semibold text-neutral-950 dark:text-white">Used in projects</p>
                            <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                              Python, FastAPI, React, TypeScript, Node.js, Express.js, HTML5, CSS3, Tailwind CSS, MySQL, SQLite, Vite, TanStack Query
                            </p>
                          </div>
                          <div>
                            <p className="font-semibold text-neutral-950 dark:text-white">Foundational and learning</p>
                            <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                              C, React Native, Cybersecurity, Cloud and DevOps
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400 mb-2">
                          AI &amp; DATA SCIENCE
                        </h3>
                        <div className="space-y-2.5">
                          <div>
                            <p className="font-semibold text-neutral-950 dark:text-white">Machine learning</p>
                            <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                              scikit-learn, SHAP explainability, fairness auditing, model evaluation, predictive analytics
                            </p>
                          </div>
                          <div>
                            <p className="font-semibold text-neutral-950 dark:text-white">Data analysis</p>
                            <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                              Pandas, NumPy, Plotly, data preprocessing and visualisation
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400 mb-2">
                          UI/UX &amp; DESIGN TOOLS
                        </h3>
                        <p className="font-semibold text-neutral-950 dark:text-white">Design and tools</p>
                        <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                          Figma, responsive interface design, Tailwind CSS, component-based UI architecture
                        </p>
                      </div>

                      <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400 mb-2">
                          TOOLS &amp; PLATFORMS
                        </h3>
                        <p className="font-semibold text-neutral-950 dark:text-white">Development</p>
                        <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                          Git and GitHub, Vercel, Postman, Visual Studio Code
                        </p>
                      </div>

                      <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400 mb-2">
                          STRENGTHS
                        </h3>
                        <p className="font-semibold text-neutral-950 dark:text-white">Core strengths</p>
                        <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                          Problem-solving and analytical thinking, independent learning, team collaboration, continuous technical improvement
                        </p>
                      </div>

                      <div>
                        <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-400 mb-2">
                          PROFESSIONAL INTERESTS
                        </h3>
                        <p className="font-semibold text-neutral-950 dark:text-white">Focus areas</p>
                        <p className="text-neutral-600 dark:text-neutral-300 leading-relaxed">
                          AI and machine learning, educational technology, full-stack engineering, data science, open-source software, technology for African development
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Raw PDF Viewer */
              <div className="w-full h-full min-h-[500px] flex flex-col">
                <div className="mb-3 p-3 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
                  <span>
                    Note: If your mobile browser cannot preview raw PDF files directly in an iframe, use the <strong>Digital View</strong> tab above or tap <strong>Download</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="underline font-semibold shrink-0 cursor-pointer"
                  >
                    Download PDF
                  </button>
                </div>
                {resolvedPdfUrl ? (
                  <iframe
                    src={resolvedPdfUrl}
                    title="Muhire Bagina Christian CV PDF"
                    className="w-full flex-1 min-h-[500px] rounded-2xl border hairline bg-white"
                  />
                ) : (
                  <div className="w-full flex-1 min-h-[500px] rounded-2xl border hairline bg-white dark:bg-neutral-900 flex items-center justify-center text-xs text-neutral-500 dark:text-neutral-400">
                    Loading PDF preview...
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
