// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-background-secondary text-text-muted py-6 mt-12">
      <div className="container mx-auto px-4 text-center">
        <p>&copy; {new Date().getFullYear()} Animaa Verse. All rights reserved.</p>
        <p className="text-sm mt-2">
          developed by MIAN
        </p>
      </div>
    </footer>
  );
};

export default Footer;
