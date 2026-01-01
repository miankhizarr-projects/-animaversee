// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="flex justify-center items-center py-20">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-accent"></div>
    </div>
  );
};

export default Loader;
