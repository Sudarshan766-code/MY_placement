
import React, { useState, useEffect, useCallback } from 'react';
import { Opportunity, ApplicationStatus, Notification, ViewType } from './types';
import { searchOpportunities } from './services/geminiService';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SearchPortal from './components/SearchPortal';
import NotificationsPanel from './components/NotificationsPanel';
import PortfolioAnalysisView from './components/PortfolioAnalysisView';

const App: React.FC = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [view, setView] = useState<ViewType>('dashboard');
  const [isSearching, setIsSearching] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Load from local storage
  useEffect(() => {
    const savedJobs = localStorage.getItem('placement_pro_jobs');
    if (savedJobs) setOpportunities(JSON.parse(savedJobs));
    
    const savedNotifs = localStorage.getItem('placement_pro_notifs');
    if (savedNotifs) setNotifications(JSON.parse(savedNotifs));
  }, []);

  // Sync with local storage
  useEffect(() => {
    localStorage.setItem('placement_pro_jobs', JSON.stringify(opportunities));
  }, [opportunities]);

  useEffect(() => {
    localStorage.setItem('placement_pro_notifs', JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = useCallback((message: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const newNotif: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      message,
      timestamp: Date.now(),
      read: false,
      type
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, []);

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    addNotification(`Searching for "${query}"...`, 'info');
    try {
      const results = await searchOpportunities(query);
      if (results.length > 0) {
        setOpportunities(prev => {
          const newOnes = results.filter(r => !prev.some(p => p.url === r.url));
          if (newOnes.length > 0) {
            addNotification(`Found ${newOnes.length} new opportunities!`, 'success');
          } else {
            addNotification("No new unique opportunities found.", 'warning');
          }
          return [...prev, ...newOnes];
        });
        setView('dashboard');
      } else {
        addNotification("No opportunities found for this query.", 'warning');
      }
    } catch (err) {
      addNotification("Error searching opportunities.", 'warning');
    } finally {
      setIsSearching(false);
    }
  };

  const updateStatus = (id: string, status: ApplicationStatus) => {
    setOpportunities(prev => prev.map(job => 
      job.id === id ? { ...job, status } : job
    ));
    const job = opportunities.find(j => j.id === id);
    if (job) addNotification(`Status updated: ${job.title} is now ${status}`, 'info');
  };

  const deleteOpportunity = (id: string) => {
    setOpportunities(prev => prev.filter(job => job.id !== id));
    addNotification("Opportunity removed from tracker.", 'info');
  };

  const markAllNotifsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar currentView={view} setView={setView} />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 z-10">
          <h1 className="text-xl font-bold text-slate-800 capitalize">{view.replace('-', ' ')}</h1>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-slate-500 hover:text-indigo-600 transition-colors bg-slate-100 rounded-full"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {notifications.some(n => !n.read) && (
                <span className="absolute top-0 right-0 h-3 w-3 bg-red-500 border-2 border-white rounded-full"></span>
              )}
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-slate-900">Placement Agent</p>
                <p className="text-xs text-slate-500">Free Tier</p>
              </div>
              <img src="https://picsum.photos/40/40" alt="Avatar" className="w-10 h-10 rounded-full border border-slate-200" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-8 max-w-6xl mx-auto">
            {view === 'dashboard' && (
              <Dashboard 
                opportunities={opportunities} 
                updateStatus={updateStatus} 
                deleteOpportunity={deleteOpportunity}
                onSearchRedirect={() => setView('search')}
              />
            )}
            {view === 'search' && (
              <SearchPortal 
                onSearch={handleSearch} 
                isSearching={isSearching}
              />
            )}
            {view === 'portfolio' && (
              <PortfolioAnalysisView 
                onDiscoveryRedirect={(role) => {
                  setView('search');
                  handleSearch(role);
                }}
              />
            )}
            {view === 'applied' && (
              <Dashboard 
                opportunities={opportunities.filter(o => o.status === ApplicationStatus.APPLIED || o.status === ApplicationStatus.INTERVIEWING || o.status === ApplicationStatus.OFFERED)} 
                updateStatus={updateStatus}
                deleteOpportunity={deleteOpportunity}
              />
            )}
            {view === 'wishlist' && (
              <Dashboard 
                opportunities={opportunities.filter(o => o.status === ApplicationStatus.WANT_TO_APPLY)} 
                updateStatus={updateStatus}
                deleteOpportunity={deleteOpportunity}
              />
            )}
          </div>
        </div>

        {showNotifications && (
          <NotificationsPanel 
            notifications={notifications} 
            onClose={() => setShowNotifications(false)}
            onMarkRead={markAllNotifsAsRead}
          />
        )}
      </main>
    </div>
  );
};

export default App;
