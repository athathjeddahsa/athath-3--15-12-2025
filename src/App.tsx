import { useEffect, useState, useCallback, lazy, Suspense } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import posts from './data/posts';
import { Language } from './utils/translations';

const ContactPage = lazy(() => import('./pages/ContactPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const PostPage = lazy(() => import('./pages/PostPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const FAQPage = lazy(() => import('./pages/FAQPage'));
const BedroomPage = lazy(() => import('./pages/BedroomPage'));
const KitchenPage = lazy(() => import('./pages/KitchenPage'));
const LivingroomPage = lazy(() => import('./pages/LivingroomPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const ContactButtons = lazy(() => import('./components/ContactButtons'));

function parsePath(pathname: string) {
  if (pathname !== '/' && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
  return pathname;
}

function App() {
  const [currentPath, setCurrentPath] = useState(parsePath(window.location.pathname));
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved as Language) || 'ar';
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('admin_token') === 'authenticated';
  });
  const [allPosts, setAllPosts] = useState<typeof posts>(() => {
    try {
      const saved = localStorage.getItem('admin_posts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Error loading posts from localStorage:', e);
    }
    return posts;
  });

  // Save language preference
  useEffect(() => {
    localStorage.setItem('app_language', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  const navigate = useCallback((to: string) => {
    const normalized = parsePath(to);
    if (normalized !== currentPath) {
      window.history.pushState({}, '', normalized);
      setCurrentPath(normalized);
      window.scrollTo(0, 0);
    }
  }, [currentPath]);

  useEffect(() => {
    const onPop = () => setCurrentPath(parsePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // حفظ جميع المقالات في localStorage عند التحميل الأول
  // وتحديث البيانات إذا كانت المقالات الجديدة موجودة
  useEffect(() => {
    const saved = localStorage.getItem('admin_posts');
    if (!saved) {
      localStorage.setItem('admin_posts', JSON.stringify(posts));
      setAllPosts(posts);
    } else {
      try {
        const parsed = JSON.parse(saved);
        // إذا كان عدد المقالات المحفوظة أقل من المقالات الجديدة، يتم التحديث
        if (Array.isArray(parsed) && parsed.length < posts.length) {
          localStorage.setItem('admin_posts', JSON.stringify(posts));
          setAllPosts(posts);
        }
      } catch (e) {
        localStorage.setItem('admin_posts', JSON.stringify(posts));
        setAllPosts(posts);
      }
    }
  }, []);

  // حفظ المقالات عند أي تعديل
  useEffect(() => {
    localStorage.setItem('admin_posts', JSON.stringify(allPosts));
  }, [allPosts]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  const renderPage = () => {
    if (currentPath === '/' ) return <HomePage navigate={navigate} language={language} />;
    
    return (
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="text-emerald-600">...</div></div>}>
        {currentPath === '/login' && <LoginPage navigate={navigate} onLoginSuccess={handleLoginSuccess} />}
        {currentPath === '/admin' && (isAuthenticated ? <AdminDashboard navigate={navigate} onLogout={handleLogout} posts={allPosts} /> : (() => { navigate('/login'); return null; })())}
        {currentPath === '/blog' && <BlogPage navigate={navigate} posts={allPosts} language={language} />}
        {currentPath === '/contact' && <ContactPage navigate={navigate} language={language} />}
        {currentPath === '/about' && <AboutPage navigate={navigate} language={language} />}
        {currentPath === '/faq' && <FAQPage navigate={navigate} language={language} />}
        {currentPath === '/bedroom' && <BedroomPage navigate={navigate} language={language} />}
        {currentPath === '/kitchen' && <KitchenPage navigate={navigate} language={language} />}
        {currentPath === '/livingroom' && <LivingroomPage navigate={navigate} language={language} />}
        {currentPath === '/privacy' && <PrivacyPage language={language} />}
        {currentPath === '/terms' && <TermsPage language={language} />}
        {currentPath.startsWith('/blog/') && (() => {
          const slug = currentPath.slice(6);
          const exists = allPosts.some(p => p.slug === slug);
          return exists ? <PostPage slug={slug} navigate={navigate} posts={allPosts} language={language} /> : <div className="max-w-4xl mx-auto py-12"><h1>{language === 'ar' ? 'المقال غير موجود' : 'Article not found'}</h1></div>;
        })()}
      </Suspense>
    );
  };

  return (
    <div className={`min-h-screen bg-white ${language === 'ar' ? 'rtl' : 'ltr'}`}>
      {currentPath !== '/login' && currentPath !== '/admin' && (
        <>
          <Header navigate={navigate} currentPath={currentPath} language={language} setLanguage={setLanguage} />
        </>
      )}
      <main className="min-h-screen">
        {renderPage()}
      </main>
      {currentPath !== '/login' && currentPath !== '/admin' && (
        <>
          <Footer navigate={navigate} language={language} />
          <Suspense fallback={null}>
            <ContactButtons language={language} />
          </Suspense>
        </>
      )}
    </div>
  );
}

export default App;