import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { ArrowLeft, Moon, Sun, Monitor, Shield, BarChart, ExternalLink } from "lucide-react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { 
  getUserSettings, 
  updateUserSettings, 
  UserSettings as ExtensionSettings,
  isExtensionAvailable
} from "@/lib/extensionAPI";

export default function Settings() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState<ExtensionSettings>({
    enableAutoAnalysis: false,
    showNotifications: true,
    analysisThreshold: 70,
    theme: 'system',
    enableHistoryAnalysis: false,
    historyAnalysisFrequency: 'weekly',
    lastHistoryAnalysisDate: ''
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        setIsLoading(true);
        const userSettings = await getUserSettings();
        setSettings(userSettings);
      } catch (error) {
        console.error("Error loading settings:", error);
        toast({
          title: "Error",
          description: "Failed to load settings. Using defaults.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, [toast]);

  const handleBack = () => {
    navigate("/");
  };

  const handleSettingChange = async (key: keyof ExtensionSettings, value: any) => {
    try {
      const updatedSettings = { ...settings, [key]: value };
      setSettings(updatedSettings);
      
      await updateUserSettings({ [key]: value });
      
      toast({
        title: "Settings Updated",
        description: "Your settings have been saved.",
      });
    } catch (error) {
      console.error("Error updating settings:", error);
      toast({
        title: "Error",
        description: "Failed to update settings.",
        variant: "destructive"
      });
    }
  };

  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    handleSettingChange('theme', theme);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={handleBack} className="mr-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">TRUTH-GUARD Settings</h1>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 overflow-auto p-4">
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-base">Extension Settings</CardTitle>
            <CardDescription>
              Configure how TRUTH-GUARD analyzes and alerts you about articles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-analysis" className="flex-1">
                <div className="font-medium">Automatic Analysis</div>
                <div className="text-sm text-gray-500">
                  Automatically analyze news pages when you visit them
                </div>
              </Label>
              <Switch
                id="auto-analysis"
                checked={settings.enableAutoAnalysis}
                onCheckedChange={(checked) => handleSettingChange('enableAutoAnalysis', checked)}
                disabled={!isExtensionAvailable() || isLoading}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="show-notifications" className="flex-1">
                <div className="font-medium">Show Notifications</div>
                <div className="text-sm text-gray-500">
                  Display notifications when potentially misleading content is detected
                </div>
              </Label>
              <Switch
                id="show-notifications"
                checked={settings.showNotifications}
                onCheckedChange={(checked) => handleSettingChange('showNotifications', checked)}
                disabled={!isExtensionAvailable() || isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <div>
                <Label htmlFor="threshold-slider" className="font-medium">
                  Alert Threshold: {settings.analysisThreshold}%
                </Label>
                <div className="text-sm text-gray-500 mb-2">
                  Show warnings when credibility score is below this threshold
                </div>
              </div>
              <Slider
                id="threshold-slider"
                min={20}
                max={90}
                step={5}
                value={[settings.analysisThreshold]}
                onValueChange={(value) => handleSettingChange('analysisThreshold', value[0])}
                disabled={isLoading}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Low (20%)</span>
                <span>Medium (50%)</span>
                <span>High (90%)</span>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-base">Browsing History Protection</CardTitle>
            <CardDescription>
              Configure ongoing protection by analyzing your browsing history
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="history-analysis" className="flex-1">
                <div className="font-medium">Browsing History Analysis</div>
                <div className="text-sm text-gray-500">
                  Regularly analyze your browsing history to identify potentially misleading news sources
                </div>
              </Label>
              <Switch
                id="history-analysis"
                checked={settings.enableHistoryAnalysis}
                onCheckedChange={(checked) => handleSettingChange('enableHistoryAnalysis', checked)}
                disabled={!isExtensionAvailable() || isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="analysis-frequency" className="font-medium">
                Analysis Frequency
              </Label>
              <div className="text-sm text-gray-500 mb-2">
                How often to analyze your browsing history for news sources
              </div>
              <Select
                disabled={!settings.enableHistoryAnalysis || isLoading}
                value={settings.historyAnalysisFrequency}
                onValueChange={(value) => handleSettingChange('historyAnalysisFrequency', value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="pt-2">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => navigate('/history-analysis')}
                disabled={isLoading}
              >
                <BarChart className="h-4 w-4 mr-2" />
                View History Analysis
                <ExternalLink className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appearance</CardTitle>
            <CardDescription>
              Customize the look and feel of TRUTH-GUARD
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label className="font-medium">Theme</Label>
              <div className="flex items-center space-x-2 mt-2">
                <Button
                  variant={settings.theme === 'light' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleThemeChange('light')}
                  disabled={isLoading}
                  className="flex-1"
                >
                  <Sun className="h-4 w-4 mr-2" />
                  Light
                </Button>
                <Button
                  variant={settings.theme === 'dark' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleThemeChange('dark')}
                  disabled={isLoading}
                  className="flex-1"
                >
                  <Moon className="h-4 w-4 mr-2" />
                  Dark
                </Button>
                <Button
                  variant={settings.theme === 'system' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handleThemeChange('system')}
                  disabled={isLoading}
                  className="flex-1"
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  System
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Footer */}
      <div className="p-4 text-center">
        <p className="text-xs text-gray-500">
          TRUTH-GUARD v1.0.0 | {isExtensionAvailable() ? 'Extension Mode' : 'Web App Mode'}
        </p>
      </div>
    </div>
  );
}