import { Switch, Route } from "wouter";
import { useEffect, useState } from "react";
import Home from "@/pages/Home";
import Analysis from "@/pages/Analysis";
import Settings from "@/pages/Settings";
import HistoryAnalysis from "@/pages/HistoryAnalysis";
import NotFound from "@/pages/not-found";
import { getUserSettings } from "@/lib/extensionAPI";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/analysis/:id?" component={Analysis} />
      <Route path="/settings" component={Settings} />
      <Route path="/history-analysis" component={HistoryAnalysis} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  
  // Load theme settings when the app starts
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const settings = await getUserSettings();
        setTheme(settings.theme);
      } catch (error) {
        console.error("Failed to load theme settings:", error);
      }
    };
    
    loadTheme();
  }, []);
  
  // Apply theme based on settings
  useEffect(() => {
    const html = document.documentElement;
    
    if (theme === 'dark') {
      html.classList.add('dark');
    } else if (theme === 'light') {
      html.classList.remove('dark');
    } else if (theme === 'system') {
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (systemPrefersDark) {
        html.classList.add('dark');
      } else {
        html.classList.remove('dark');
      }
    }
  }, [theme]);

  return (
    <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 w-[360px] h-[500px] overflow-y-auto">
      <Router />
    </div>
  );
}

export default App;
