
// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../utils/supabase';
import Loader from '../components/Loader';

const ProfilePage: React.FC = () => {
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();

  // Fix: Used React.useState and React.useEffect after changing to namespace import.
  const [username, setUsername] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [availableAvatars, setAvailableAvatars] = React.useState<{ name: string, url: string }[]>([]);
  const [selectedAvatarName, setSelectedAvatarName] = React.useState<string | null>(null);
  const [selectedAvatarUrl, setSelectedAvatarUrl] = React.useState<string | null>(null);
  const [isAvatarGridOpen, setIsAvatarGridOpen] = React.useState(false);
  
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
    if (profile) {
      setUsername(profile.username);
      setSelectedAvatarName(profile.avatar_url);
    }
  }, [user, profile, authLoading, navigate]);

  // Fix: Removed non-existent error property from getPublicUrl return value and simplified the logic.
  React.useEffect(() => {
    if (selectedAvatarName) {
      const { data } = supabase.storage
        .from("avatars")
        .getPublicUrl(selectedAvatarName);

      if (data) {
        setSelectedAvatarUrl(data.publicUrl);
      } else {
        setSelectedAvatarUrl(null);
      }
    } else {
      setSelectedAvatarUrl(null);
    }
  }, [selectedAvatarName]);


  React.useEffect(() => {
    const fetchAvatars = async () => {
      const { data, error } = await supabase.storage.from('avatars').list();
      if (error) {
        console.error('Error fetching avatars:', error.message);
        return;
      }

      if (data) {
        const avatarsWithUrls = data
          .filter(file => file.name !== '.emptyFolderPlaceholder')
          .map(file => {
            const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(file.name);
            return { name: file.name, url: urlData ? urlData.publicUrl : null };
          })
          .filter(avatar => avatar.url) as { name: string, url: string }[];
          
        setAvailableAvatars(avatarsWithUrls);
      }
    };
    fetchAvatars();
  }, []);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setError(null);
    setMessage(null);

    const updates = {
      id: user.id,
      username,
      avatar_url: selectedAvatarName,
      updated_at: new Date(),
    };

    const { error: updateError } = await supabase.from('profiles').upsert(updates);
    if (updateError) {
      setError(updateError.message);
    } else {
      setMessage('Profile updated successfully!');
      await refreshProfile();
    }
    setLoading(false);
  };
  
  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if(newPassword.length < 6) {
        setError("Password should be at least 6 characters.");
        return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);

    const { error: passwordError } = await supabase.auth.updateUser({ password: newPassword });

    if (passwordError) {
      setError(passwordError.message);
    } else {
      setMessage('Password updated successfully!');
      setNewPassword('');
      setConfirmPassword('');
    }
    setLoading(false);
  };

  if (authLoading || !profile) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <h1 className="text-4xl font-bold text-text-primary">Profile Settings</h1>
      
      {/* Profile Details Form */}
      <section className="bg-background-secondary p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4 text-accent-hover">Edit Profile</h2>
        <form onSubmit={handleProfileUpdate} className="space-y-6">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex-shrink-0 relative group">
                <button 
                  type="button"
                  onClick={() => setIsAvatarGridOpen(!isAvatarGridOpen)}
                  aria-label="Change avatar"
                  className="rounded-full"
                >
                  <img 
                      src={selectedAvatarUrl || 'https://via.placeholder.com/128'} 
                      alt="Current Avatar" 
                      className="w-32 h-32 rounded-full object-cover border-4 border-background-tertiary transition-all duration-300 group-hover:border-accent"
                  />
                  <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </div>
                </button>
            </div>
            <div className="flex-grow w-full">
              <label htmlFor="username" className="block text-sm font-medium text-text-secondary">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 block w-full px-3 py-2 bg-background-primary border border-background-tertiary rounded-md shadow-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {isAvatarGridOpen && (
            <div className="animate-fade-down">
              <h3 className="text-lg font-medium text-text-secondary mb-3">Choose your Avatar</h3>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-4">
                {availableAvatars.map(avatar => (
                  <button
                    key={avatar.name}
                    type="button"
                    onClick={() => {
                      setSelectedAvatarName(avatar.name)
                      setIsAvatarGridOpen(false)
                    }}
                    className={`rounded-full overflow-hidden border-4 transition-all duration-200 ${selectedAvatarName === avatar.name ? 'border-accent scale-110' : 'border-transparent hover:border-accent'}`}
                  >
                    <img src={avatar.url} alt={avatar.name} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
          
          <div className="text-right">
             <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 border border-transparent rounded-md shadow-sm font-medium text-white bg-accent hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-hover disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </section>

      {/* Password Change Form */}
       <section className="bg-background-secondary p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4 text-accent-hover">Change Password</h2>
         <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-sm">
           <div>
            <label htmlFor="new-password" className="block text-sm font-medium text-text-secondary">New Password</label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-background-primary border border-background-tertiary rounded-md shadow-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
           </div>
           <div>
            <label htmlFor="confirm-new-password" className="block text-sm font-medium text-text-secondary">Confirm New Password</label>
            <input
              id="confirm-new-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 bg-background-primary border border-background-tertiary rounded-md shadow-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
            />
           </div>
           <div className="text-right pt-2">
             <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 border border-transparent rounded-md shadow-sm font-medium text-white bg-accent hover:bg-accent-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-hover disabled:opacity-50"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
         </form>
      </section>

      {error && <p className="text-sm text-red-500 text-center">{error}</p>}
      {message && <p className="text-sm text-green-500 text-center">{message}</p>}
    </div>
  );
};

export default ProfilePage;
