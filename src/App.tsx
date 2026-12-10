import { useCallback, useState } from 'react';
import { siteContent } from '@/content';
import { useTheme } from '@/hooks/useTheme';
import { UI_CONFIG } from '@/config/uiConfig';
import { RouterProvider, useRouter } from '@/router';
import type { TeamMember } from '@/types/content';
import { AmbientBackground } from '@/components/AmbientBackground';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import type { ContactPrefill } from '@/components/ContactSection';
import { HomePage } from '@/pages/HomePage';
import { TeamPage } from '@/pages/TeamPage';
import { CareersPage } from '@/pages/CareersPage';
import { BlogPage } from '@/pages/BlogPage';

function AppShell() {
  const { theme, toggleTheme } = useTheme('dark');
  const { pathname } = useRouter();
  const [contactPrefill, setContactPrefill] = useState<ContactPrefill | undefined>(undefined);

  const handleConnectLeader = useCallback((member: TeamMember) => {
    setContactPrefill({
      inquiryType: UI_CONFIG.inquiryOptions[0],
      details: `Inquiry for ${member.name} (${member.role}): `,
      nonce: Date.now(),
    });
  }, []);

  const renderPage = () => {
    if (pathname === '/team') {
      return <TeamPage content={siteContent} onConnectLeader={handleConnectLeader} />;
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
    return <HomePage content={siteContent} contactPrefill={contactPrefill} />;
  };

  return (
    <>
      <AmbientBackground />
      <Navbar
        companyName={siteContent.company.name}
        openRolesCount={siteContent.careers.length}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <main>{renderPage()}</main>
      <Footer company={siteContent.company} />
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
