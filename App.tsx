
import React, { useState, useEffect, useCallback } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { loadSkills, saveSkills, clearData } from './services/storageService';
import { Skill, Entry, ProgressLevel } from './types';
import { Dashboard } from './pages/Dashboard';
import { SkillDetail } from './pages/SkillDetail';
import { Analytics } from './pages/Analytics';
import { Settings } from './pages/Settings';
import { Sidebar } from './components/layout/Sidebar';
import { Menu, X } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';

// Global Context Definition
interface AppContextType {
  skills: Skill[];
  addSkill: (name: string) => void;
  deleteSkill: (id: string) => void;
  updateSkill: (id: string, name: string) => void;
  addEntry: (skillId: string, entry: Omit<Entry, 'id'>) => void;
  addBulkEntries: (skillId: string, module: string, topics: string[]) => void;
  updateEntry: (skillId: string, entryId: string, entry: Omit<Entry, 'id'>) => void;
  deleteEntry: (skillId: string, entryId: string) => void;
  resetApp: () => void;
}

export const AppContext = React.createContext<AppContextType | null>(null);

const App: React.FC = () => {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Initial Load
  useEffect(() => {
    const data = loadSkills();
    setSkills(data);
  }, []);

  // Save on Change
  useEffect(() => {
    saveSkills(skills);
  }, [skills]);

  const addSkill = (name: string) => {
    const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#3b82f6'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newSkill: Skill = {
      id: crypto.randomUUID(),
      name,
      entries: [],
      createdAt: new Date().toISOString(),
      themeColor: randomColor
    };
    setSkills(prev => [...prev, newSkill]);
    toast.success('Skill added successfully!');
  };

  const deleteSkill = (id: string) => {
    setSkills(prev => prev.filter(s => s.id !== id));
    toast.success('Skill deleted.');
  };

  const updateSkill = (id: string, name: string) => {
    setSkills(prev => prev.map(s => s.id === id ? { ...s, name } : s));
    toast.success('Skill updated.');
  };

  const addEntry = (skillId: string, entryData: Omit<Entry, 'id'>) => {
    const newEntry: Entry = { ...entryData, id: crypto.randomUUID() };
    setSkills(prev => prev.map(skill => {
      if (skill.id === skillId) {
        return { ...skill, entries: [newEntry, ...skill.entries] };
      }
      return skill;
    }));
    toast.success('Entry saved!');
  };

  const addBulkEntries = (skillId: string, module: string, topics: string[]) => {
    const newEntries: Entry[] = topics.map(topic => ({
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      topic: topic.trim(),
      subject: '',
      module: module.trim(),
      progress: ProgressLevel.NotStarted,
      videoUrl: '',
      websiteUrl: '',
      otherUrl: '',
      docsUrl: ''
    }));

    setSkills(prev => prev.map(skill => {
      if (skill.id === skillId) {
        return { ...skill, entries: [...newEntries, ...skill.entries] };
      }
      return skill;
    }));
    toast.success(`${newEntries.length} entries added to module "${module}"!`);
  };

  const updateEntry = (skillId: string, entryId: string, entryData: Omit<Entry, 'id'>) => {
    setSkills(prev => prev.map(skill => {
      if (skill.id === skillId) {
        return {
          ...skill,
          entries: skill.entries.map(e => e.id === entryId ? { ...entryData, id: entryId } : e)
        };
      }
      return skill;
    }));
    toast.success('Entry updated!');
  };

  const deleteEntry = (skillId: string, entryId: string) => {
    setSkills(prev => prev.map(skill => {
      if (skill.id === skillId) {
        return { ...skill, entries: skill.entries.filter(e => e.id !== entryId) };
      }
      return skill;
    }));
    toast.success('Entry deleted.');
  };

  const resetApp = () => {
    clearData();
    setSkills([]);
    toast.success('All data reset.');
  };

  return (
    <AppContext.Provider value={{ skills, addSkill, deleteSkill, updateSkill, addEntry, addBulkEntries, updateEntry, deleteEntry, resetApp }}>
      <Router>
        <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden">
          {/* Mobile Sidebar Overlay */}
          {isSidebarOpen && (
            <div 
              className="fixed inset-0 bg-slate-900/50 z-20 lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          {/* Sidebar */}
          <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <Sidebar onCloseMobile={() => setIsSidebarOpen(false)} />
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col h-full overflow-hidden w-full">
            <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-8 flex-shrink-0">
              <div className="flex items-center">
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="mr-4 p-2 rounded-md hover:bg-slate-100 lg:hidden text-slate-600"
                >
                  <Menu size={24} />
                </button>
                <HeaderTitle />
              </div>
            </header>

            <main className="flex-1 overflow-auto p-4 lg:p-8">
              <div className="max-w-7xl mx-auto">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/skill/:id" element={<SkillDetail />} />
                  <Route path="/analytics" element={<Analytics />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </div>
            </main>
          </div>
        </div>
        <Toaster position="top-right" />
      </Router>
    </AppContext.Provider>
  );
};

// Helper to show dynamic header titles
const HeaderTitle: React.FC = () => {
  const location = useLocation();
  const context = React.useContext(AppContext);
  
  if (location.pathname === '/') return <h1 className="text-xl font-semibold text-slate-800">Dashboard</h1>;
  if (location.pathname === '/analytics') return <h1 className="text-xl font-semibold text-slate-800">Analytics</h1>;
  if (location.pathname === '/settings') return <h1 className="text-xl font-semibold text-slate-800">Settings</h1>;
  
  if (location.pathname.startsWith('/skill/')) {
    const id = location.pathname.split('/')[2];
    const skill = context?.skills.find(s => s.id === id);
    return <h1 className="text-xl font-semibold text-slate-800">{skill ? skill.name : 'Skill Details'}</h1>;
  }

  return <h1 className="text-xl font-semibold text-slate-800">SkillFlow</h1>;
};

export default App;
