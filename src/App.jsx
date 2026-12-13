import React, { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './styles/index.css';
import './styles/App.css';

// Reusable Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PageLoader from './components/PageLoader';
import ErrorBoundary from './components/ErrorBoundary';

// Eagerly loaded landing page for instant First Contentful Paint
import Home from './pages/Home';

// Route-based Code Splitting with React.lazy()
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Courses = lazy(() => import('./pages/Courses'));
const CourseDetails = lazy(() => import('./pages/CourseDetails'));
const QuizPage = lazy(() => import('./pages/QuizPage'));
const Progress = lazy(() => import('./pages/Progress'));
const Notes = lazy(() => import('./pages/Notes'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const About = lazy(() => import('./pages/About'));
const Register = lazy(() => import('./pages/Register'));
const GitHubViewer = lazy(() => import('./pages/GitHubViewer'));
const NotFound = lazy(() => import('./pages/NotFound'));

/**
 * ScrollToTop Component
 * Ensures page scrolls to top on navigation.
 * Demonstrates: useEffect hook listening to route pathname changes.
 */
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

/**
 * Main App Component
 *
 * Concepts Demonstrated:
 * 1. React Router SPA routing with <Routes> & <Route>
 * 2. All global state is managed via Context API (AppContext)
 *    - No props are drilled from App to pages
 *    - Each page calls useApp() to read/write shared state
 * 3. Component Composition: Wrapping dynamic pages inside consistent Navbar and Footer
 * 4. Dynamic route parameters (:id) for CourseDetails and Quiz pages
 * 5. Catch-all 404 route for invalid URLs
 *
 * Why no state here?
 * - Previously, App.jsx had its own completedLessons and quizScores state AND
 *   AppContext had the same state separately. This caused data conflicts.
 * - Now ALL shared state lives in AppContext (src/context/AppContext.jsx).
 * - Pages use the useApp() hook to access context directly.
 */
export function AppLayout() {
  return (
    <>
      <ScrollToTop />
      <div className="app-wrapper">
        {/* Navigation Bar */}
        <Navbar />

        {/* Dynamic Route Content with ErrorBoundary & Suspense Code Splitting */}
        <main className="main-content">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader message="Loading view..." />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/courses/:id" element={<CourseDetails />} />
                <Route path="/quiz" element={<QuizPage />} />
                <Route path="/quiz/:id" element={<QuizPage />} />
                <Route path="/progress" element={<Progress />} />
                <Route path="/notes" element={<Notes />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/github" element={<GitHubViewer />} />
                <Route path="/register" element={<Register />} />
                <Route path="/about" element={<About />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>

        {/* Site Footer */}
        <Footer />
      </div>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}

export default App;
