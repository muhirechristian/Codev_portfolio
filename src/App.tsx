import { useState } from 'react';
import { ThemeProvider } from './context/ThemeContext.tsx';
import Navbar from './components/Navbar.tsx';
import Hero from './components/Hero.tsx';
import About from './components/About.tsx';
import Skills from './components/Skills.tsx';
import Projects from './components/Projects.tsx';
import Contact from './components/Contact.tsx';
import CvPreviewModal from './components/CvPreviewModal.tsx';
import { CV_PDF_PATH } from './utils/cvPdf.ts';

function MainApp() {
  const [showCvModal, setShowCvModal] = useState(false);

  return (
    <div className="relative bg-[#fafafa] dark:bg-[#0c0d0e] min-h-screen text-[#0a0a0a] dark:text-[#f5f5f5] selection:bg-black dark:selection:bg-white selection:text-white dark:selection:text-black font-sans transition-colors duration-300">
      {/* Fixed Navigation */}
      <Navbar onOpenResume={() => setShowCvModal(true)} />

      {/* Sticky Hero with Parallax Reveal */}
      <div className="sticky top-0 bg-[#fafafa] dark:bg-[#0c0d0e] transition-colors duration-300">
        <Hero />
      </div>

      {/* Content Wrapper scrolling over sticky Hero */}
      <div className="relative bg-[#fafafa] dark:bg-[#0c0d0e] z-10 shadow-2xl transition-colors duration-300">
        <About onOpenPreview={() => setShowCvModal(true)} />
        <Skills />
        <Projects />
        <Contact />
      </div>

      {/* Shared CV Preview & Download Modal */}
      <CvPreviewModal
        isOpen={showCvModal}
        onClose={() => setShowCvModal(false)}
        pdfUrl={CV_PDF_PATH}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainApp />
    </ThemeProvider>
  );
}
