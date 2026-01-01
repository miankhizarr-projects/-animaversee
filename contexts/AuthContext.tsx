// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
// Fix: Use `import type` for Session and User as they are types, not values, to fix module resolution errors.
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../utils/supabase';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
  profile: Profile | null;
  refreshProfile: () => Promise<void>;
}

export interface Profile {
    id: string;
    username: string;
    avatar_url: string;
}

// Fix: Used React.createContext after changing to namespace import.
const AuthContext = React.createContext<AuthContextType | undefined>(undefined);

// Fix: Used React.ReactNode after changing to namespace import.
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Fix: Used React.useState and React.useEffect after changing to namespace import.
  const [session, setSession] = React.useState<Session | null>(null);
  const [user, setUser] = React.useState<User | null>(null);
  const [profile, setProfile] = React.useState<Profile | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const getSession = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);

        const { data: authListener } = supabase.auth.onAuthStateChange(
          async (event, session) => {
            setSession(session);
            setUser(session?.user ?? null);
            setLoading(false);
          }
        );
  
        return () => {
          authListener?.subscription.unsubscribe();
        };
    };
    getSession();
  }, []);

  const fetchProfile = async (userId: string) => {
    if (!userId) return;
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('id, username, avatar_url')
            .eq('id', userId)
            .single();

        if (error) {
            console.error('Error fetching profile:', error);
            setProfile(null);
        }
        if (data) {
            setProfile(data as Profile);
        }
    } catch (error) {
        console.error('Exception fetching profile', error);
    }
  };

  React.useEffect(() => {
    if (user?.id) {
        fetchProfile(user.id);
    } else {
        setProfile(null);
    }
  }, [user]);

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };
  
  const refreshProfile = async () => {
    if (user?.id) {
        await fetchProfile(user.id);
    }
  };

  const value = {
    session,
    user,
    loading,
    signOut,
    profile,
    refreshProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  // Fix: Used React.useContext after changing to namespace import.
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
