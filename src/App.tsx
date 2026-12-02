import React, { useEffect, useState } from 'react';
import { GraphProvider } from './context/GraphContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { ExplorerPage } from './pages/ExplorerPage';
import { GnnSimulatorPage } from './pages/GnnSimulatorPage';
import { AlgorithmsPage } from './pages/AlgorithmsPage';
import { JavaMapPage } from './pages/JavaMapPage';
import { TeamPage } from './pages/TeamPage';
import { AboutPage } from './pages/AboutPage';
import { PageId } from './types/graph';

const VALID_PAGES: PageId[] = [
  'home',
  'playground',
  'explorer',
  'gnn',
  'algorithms',
  'map',
  'team',
  'about',
];

function getInitialPage(): PageId {
  const hash = window.location.hash.replace('#', '').toLowerCase() as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

export const App: React.FC = () => {
  const [activePage, setActivePage] = useState<PageId>(getInitialPage);

  const navigate = (page: PageId) => {
    setActivePage(page);
    try {
      if (window.location.protocol !== 'about:' && window.location.hash !== `#${page}`) {
        window.history.pushState(null, '', `#${page}`);
      }
    } catch {
      // Safe fallback inside sandboxed iframes (e.g. Streamlit components.html)
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPage());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <GraphProvider>
      <Layout activePage={activePage} onNavigate={navigate}>
        {activePage === 'home' && <HomePage onNavigate={navigate} />}
        {activePage === 'playground' && <PlaygroundPage onNavigate={navigate} />}
        {activePage === 'explorer' && <ExplorerPage onNavigate={navigate} />}
        {activePage === 'gnn' && <GnnSimulatorPage onNavigate={navigate} />}
        {activePage === 'algorithms' && <AlgorithmsPage onNavigate={navigate} />}
        {activePage === 'map' && <JavaMapPage />}
        {activePage === 'team' && <TeamPage />}
        {activePage === 'about' && <AboutPage onNavigate={navigate} />}
      </Layout>
    </GraphProvider>
  );
};

export default App;
