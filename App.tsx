// Fix: Changed React import to a namespace import to solve JSX typing issues.
import * as React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import DetailPage from './pages/DetailPage';
import ListPage from './pages/ListPage';
import VideoPlayerPage from './pages/VideoPlayerPage';
import MangaReaderPage from './pages/MangaReaderPage';
import AuthPage from './pages/AuthPage';
import ProfilePage from './pages/ProfilePage';
import UserListPage from './pages/UserListPage';

const App: React.FC = () => {
  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            
            {/* Search Routes */}
            <Route path="/anime" element={<SearchPage type="anime" />} />
            <Route path="/manga" element={<SearchPage type="manga" />} />

            {/* List Routes */}
            <Route path="/anime/trending" element={<ListPage mediaType="anime" listType="trending" />} />
            <Route path="/anime/popular" element={<ListPage mediaType="anime" listType="popular" />} />
            <Route path="/anime/recent" element={<ListPage mediaType="anime" listType="recent" />} />
            <Route path="/manga/trending" element={<ListPage mediaType="manga" listType="trending" />} />
            <Route path="/manga/popular" element={<ListPage mediaType="manga" listType="popular" />} />
            <Route path="/manga/recent" element={<ListPage mediaType="manga" listType="recent" />} />

            {/* Detail Routes */}
            <Route path="/anime/:id" element={<DetailPage type="anime" />} />
            <Route path="/manga/:id" element={<DetailPage type="manga" />} />

            {/* Player Route */}
            <Route path="/watch/anime/:id" element={<VideoPlayerPage />} />

            {/* Reader Route */}
            <Route path="/read/manga/:id" element={<MangaReaderPage />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={<AuthPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/mylist" element={<UserListPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </HashRouter>
  );
};

export default App;