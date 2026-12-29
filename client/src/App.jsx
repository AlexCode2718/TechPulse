import { Routes, Route } from 'react-router-dom';
import { SiteMetaProvider } from './context/site-meta.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import FeedPage from './pages/FeedPage.jsx';
import ArticlePage from './pages/ArticlePage.jsx';
import HubsPage from './pages/HubsPage.jsx';
import HubPage from './pages/HubPage.jsx';
import AuthorsPage from './pages/AuthorsPage.jsx';
import AuthorPage from './pages/AuthorPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import ContactsPage from './pages/ContactsPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <SiteMetaProvider>
      <Header />
      <main className="container main">
        <Routes>
          <Route index element={<FeedPage />} />
          <Route path="articles/:slug" element={<ArticlePage />} />
          <Route path="hubs" element={<HubsPage />} />
          <Route path="hubs/:slug" element={<HubPage />} />
          <Route path="authors" element={<AuthorsPage />} />
          <Route path="authors/:slug" element={<AuthorPage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="contacts" element={<ContactsPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </SiteMetaProvider>
  );
}
