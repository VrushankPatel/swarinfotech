import { siteContent } from '@/content';
import { useTheme } from '@/hooks/useTheme';
import { RouterProvider, useRouter } from '@/router';
import { AmbientBackground } from '@/components/AmbientBackground';
import { Navbar } from '@/components/Navbar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Footer } from '@/components/Footer';
import { HomePage } from '@/pages/HomePage';
import { TeamPage } from '@/pages/TeamPage';
import { CareersPage } from '@/pages/CareersPage';
import { BlogPage } from '@/pages/BlogPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function AppShell() {
  const { theme, toggleTheme } = useTheme('light');
  const { pathname } = useRouter();

  const renderPage = () => {
    if (pathname === '/') {
      return <HomePage content={siteContent} />;
    }
    if (pathname === '/team') {
      return <TeamPage content={siteContent} />;
    }
    if (pathname === '/careers') {
      return <CareersPage content={siteContent} />;
    }
    if (pathname === '/blog') {
      return <BlogPage content={siteContent} />;
    }
    if (pathname.startsWith('/blog/')) {
      const slug = pathname.slice('/blog/'.length);
      return <BlogPage content={siteContent} slug={slug} />;
    }
    return <NotFoundPage content={siteContent} />;
  };

  const openRolesCount = siteContent.careers.filter((role) => role.status !== 'closed').length;

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AmbientBackground />
      <Navbar companyName={siteContent.company.name} openRolesCount={openRolesCount} />
      <main id="main-content">{renderPage()}</main>
      <Footer company={siteContent.company} />
      <ThemeToggle theme={theme} onToggleTheme={toggleTheme} />
    </>
  );
}

export function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}

export default App;
