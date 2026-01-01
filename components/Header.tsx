// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import ThemeToggleButton from './ThemeToggleButton';
import { useAuth } from '../contexts/AuthContext';

const NavDropdown: React.FC<{
  title: string;
  type: 'anime' | 'manga';
}> = ({ title, type }) => {
  // Fix: Used React.useState and React.useRef after changing to namespace import.
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `block px-4 py-2 text-sm transition-colors duration-200 rounded-md ${
      isActive ? 'text-accent bg-background-tertiary' : 'text-text-secondary hover:bg-background-tertiary hover:text-accent-hover'
    }`;
  
  const handleClose = () => {
    setIsOpen(false);
  }

  // Fix: Used React.useEffect after changing to namespace import.
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="text-lg font-semibold text-text-secondary hover:text-accent-hover transition-colors duration-300 flex items-center gap-1"
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        {title}
        <i className={`ri-arrow-down-s-line transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}></i>
      </button>
      {isOpen && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-background-secondary border border-background-tertiary rounded-lg shadow-xl z-20 animate-fade-down p-1 origin-top">
          <NavLink to={`/${type}/trending`} className={navLinkClasses} onClick={handleClose}>Trending</NavLink>
          <NavLink to={`/${type}/popular`} className={navLinkClasses} onClick={handleClose}>Popular</NavLink>
          <NavLink to={`/${type}/recent`} className={navLinkClasses} onClick={handleClose}>Recent</NavLink>
        </div>
      )}
    </div>
  );
};


const MobileNavAccordion: React.FC<{
  title: string;
  type: 'anime' | 'manga';
  closeMenu: () => void;
}> = ({ title, type, closeMenu }) => {
  // Fix: Used React.useState after changing to namespace import.
  const [isOpen, setIsOpen] = React.useState(false);
  
  const mobileNavLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `block py-2 pl-8 text-lg font-medium transition-colors duration-300 ${
      isActive ? 'text-accent' : 'text-text-secondary hover:text-accent-hover'
    }`;

  return (
    <div>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center py-3 text-xl font-semibold text-text-primary hover:text-accent-hover"
        aria-expanded={isOpen}
      >
        <span>{title}</span>
        <i className={`ri-arrow-down-s-line transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}></i>
      </button>
      {isOpen && (
        <div className="pl-4 border-l-2 border-background-tertiary">
           <NavLink to={`/${type}/trending`} className={mobileNavLinkClasses} onClick={closeMenu}>Trending</NavLink>
           <NavLink to={`/${type}/popular`} className={mobileNavLinkClasses} onClick={closeMenu}>Popular</NavLink>
           <NavLink to={`/${type}/recent`} className={mobileNavLinkClasses} onClick={closeMenu}>Recent</NavLink>
        </div>
      )}
    </div>
  );
};


const Header: React.FC = () => {
  // Fix: Used React.useState and React.useRef after changing to namespace import.
  const [query, setQuery] = React.useState('');
  const [searchType, setSearchType] = React.useState<'anime' | 'manga'>('anime');
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const profileDropdownRef = React.useRef<HTMLDivElement>(null);
  const { session, signOut } = useAuth();

  // Fix: Used React.useEffect after changing to namespace import.
  React.useEffect(() => {
    if (isMenuOpen) {
      setIsMenuOpen(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);
  
  // Fix: Used React.useEffect after changing to namespace import.
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/${searchType}?q=${encodeURIComponent(query.trim())}`);
      setQuery('');
      setIsMenuOpen(false);
    }
  };

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `text-lg font-semibold transition-colors duration-300 ${
      isActive ? 'text-accent' : 'text-text-secondary hover:text-accent-hover'
    }`;
  
  const mobileNavLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `block py-3 text-xl font-semibold transition-colors duration-300 ${
      isActive ? 'text-accent' : 'text-text-primary hover:text-accent-hover'
    }`;


  // Fix: Used React.useEffect after changing to namespace import.
  React.useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMenuOpen]);

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
    closeMenu();
    navigate('/');
  }

  return (
    <>
      <header className="bg-background-secondary/80 backdrop-blur-sm sticky top-0 z-50 shadow-lg shadow-background-tertiary/20">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-accent tracking-wider" onClick={closeMenu}>
            Animaa Verse
          </Link>
          <nav className="hidden md:flex items-center gap-8">
            <NavLink to="/" className={navLinkClasses}>
              Home
            </NavLink>
            <NavDropdown title="Anime" type="anime" />
            <NavDropdown title="Manga" type="manga" />
          </nav>
          <div className="flex items-center gap-2">
             <form onSubmit={handleSearch} className="hidden sm:flex items-center bg-background-primary rounded-full overflow-hidden border-2 border-transparent focus-within:border-accent transition-colors">
              <select 
                value={searchType} 
                onChange={(e) => setSearchType(e.target.value as 'anime' | 'manga')}
                className="bg-transparent text-text-secondary pl-3 pr-2 py-1 text-sm outline-none cursor-pointer"
              >
                <option value="anime" className="bg-background-secondary text-text-primary">Anime</option>
                <option value="manga" className="bg-background-secondary text-text-primary">Manga</option>
              </select>
              <input
                type="text"
                placeholder="Search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="px-4 py-1.5 w-32 md:w-48 bg-transparent text-text-primary placeholder-text-muted outline-none"
              />
              <button type="submit" className="px-3 text-text-muted hover:text-accent text-lg">
                <i className="ri-search-line"></i>
              </button>
            </form>
            <ThemeToggleButton />
             <div className="relative hidden md:block" ref={profileDropdownRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="p-2 rounded-full text-text-secondary hover:text-accent-hover hover:bg-background-tertiary transition-colors"
                aria-label="Toggle profile menu"
                aria-haspopup="true"
                aria-expanded={isProfileOpen}
              >
                <i className="ri-user-3-line text-2xl"></i>
              </button>
              {isProfileOpen && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-background-secondary border border-background-tertiary rounded-lg shadow-xl z-20 animate-fade-down p-1 origin-top-right">
                  {session ? (
                    <>
                       <Link to="/mylist" className="block w-full text-left px-4 py-2 text-sm text-text-secondary hover:bg-background-tertiary hover:text-accent-hover rounded-md transition-colors" onClick={() => setIsProfileOpen(false)}>
                        Your List
                      </Link>
                       <Link to="/profile" className="block w-full text-left px-4 py-2 text-sm text-text-secondary hover:bg-background-tertiary hover:text-accent-hover rounded-md transition-colors" onClick={() => setIsProfileOpen(false)}>
                        Profile
                      </Link>
                      <button onClick={handleSignOut} className="block w-full text-left px-4 py-2 text-sm text-text-secondary hover:bg-background-tertiary hover:text-accent-hover rounded-md transition-colors">
                        Logout
                      </button>
                    </>
                  ) : (
                     <Link to="/login" className="block w-full text-left px-4 py-2 text-sm text-text-secondary hover:bg-background-tertiary hover:text-accent-hover rounded-md transition-colors" onClick={() => setIsProfileOpen(false)}>
                      Login / Sign Up
                    </Link>
                  )}
                </div>
              )}
            </div>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-text-secondary hover:text-accent-hover transition-colors"
              aria-label="Toggle menu"
              aria-expanded={isMenuOpen}
            >
              <i className="ri-menu-line text-2xl"></i>
            </button>
          </div>
        </div>
      </header>
      
      {/* Mobile Menu Overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[55] transition-opacity md:hidden ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={closeMenu}
        aria-hidden="true"
      ></div>

      {/* Mobile Menu Panel */}
      <div 
        className={`fixed top-0 right-0 h-full w-72 bg-background-secondary shadow-2xl z-[60] transform transition-transform md:hidden ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
        role="dialog"
        aria-modal="true"
      >
         <div className="flex justify-between items-center p-4 border-b border-background-tertiary">
          <h2 className="text-xl font-bold text-accent">Menu</h2>
          <button onClick={closeMenu} aria-label="Close menu" className="p-2 text-text-muted hover:text-text-primary">
            <i className="ri-close-line text-2xl"></i>
          </button>
        </div>
        <nav className="flex flex-col p-6 space-y-1">
          <form onSubmit={handleSearch} className="flex sm:hidden items-center bg-background-primary rounded-full overflow-hidden border-2 border-transparent focus-within:border-accent transition-colors mb-4">
              <select 
                value={searchType} 
                onChange={(e) => setSearchType(e.target.value as 'anime' | 'manga')}
                className="bg-transparent text-text-secondary pl-3 pr-2 py-1 text-sm outline-none cursor-pointer"
              >
                <option value="anime" className="bg-background-secondary text-text-primary">Anime</option>
                <option value="manga" className="bg-background-secondary text-text-primary">Manga</option>
              </select>
              <input
                type="text"
                placeholder="Search..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="px-4 py-1.5 w-full bg-transparent text-text-primary placeholder-text-muted outline-none"
              />
            </form>
          <NavLink to="/" className={mobileNavLinkClasses} onClick={closeMenu}>
            Home
          </NavLink>
          <MobileNavAccordion title="Anime" type="anime" closeMenu={closeMenu} />
          <MobileNavAccordion title="Manga" type="manga" closeMenu={closeMenu} />
          <div className="border-t border-background-tertiary mt-4 pt-4 space-y-1">
             {session ? (
              <>
                <Link to="/mylist" className={mobileNavLinkClasses({isActive: false})} onClick={closeMenu}>Your List</Link>
                <Link to="/profile" className={mobileNavLinkClasses({isActive: false})} onClick={closeMenu}>Profile</Link>
                <button onClick={handleSignOut} className={`${mobileNavLinkClasses({ isActive: false })} w-full text-left`}>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className={mobileNavLinkClasses({isActive: false})} onClick={closeMenu}>
                Login / Sign Up
              </Link>
            )}
          </div>
        </nav>
      </div>
    </>
  );
};

export default Header;