import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { LoaderPinwheel, ArrowLeft, Clock, AlertTriangle, CheckCircle, Shield, Info } from "lucide-react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  analyzeHistoryForNewsSources,
  getHistoryAnalysisResult,
  updateLastHistoryAnalysisDate,
  getUserSettings,
  updateUserSettings,
  type HistoryAnalysisResult, 
  type NewsSource,
} from "@/lib/extensionAPI";

export default function HistoryAnalysis() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<HistoryAnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState("reliable");
  const [lastAnalysisDate, setLastAnalysisDate] = useState<string | null>(null);

  // Load any existing history analysis when the component mounts
  useEffect(() => {
    const loadAnalysisResult = async () => {
      setIsLoading(true);
      try {
        // Get existing analysis results
        const result = await getHistoryAnalysisResult();
        setAnalysisResult(result);

        // Get settings to check last analysis date
        const settings = await getUserSettings();
        if (settings.lastHistoryAnalysisDate) {
          setLastAnalysisDate(settings.lastHistoryAnalysisDate);
        }
      } catch (error) {
        console.error("Error loading history analysis:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalysisResult();
  }, []);

  const handleBack = () => {
    navigate("/settings");
  };

  const handleStartAnalysis = async () => {
    setIsLoading(true);
    try {
      // Run new analysis
      const result = await analyzeHistoryForNewsSources();
      setAnalysisResult(result);
      
      // Update last analysis date
      await updateLastHistoryAnalysisDate();
      setLastAnalysisDate(new Date().toISOString());
      
      toast({
        title: "Analysis Complete",
        description: `Analyzed ${result.totalSitesAnalyzed} news sources from your browsing history.`,
        duration: 5000,
      });
    } catch (error) {
      console.error("Error running history analysis:", error);
      toast({
        title: "Analysis Failed",
        description: "There was an error analyzing your browsing history. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  // Calculate summary statistics
  const totalSources = analysisResult ? 
    analysisResult.reliableSources.length + 
    analysisResult.potentiallyMisleadingSources.length + 
    analysisResult.likelyFalseSources.length : 0;
  
  const reliablePercent = totalSources > 0 ? 
    Math.round((analysisResult?.reliableSources.length || 0) / totalSources * 100) : 0;
  
  const misleadingPercent = totalSources > 0 ? 
    Math.round((analysisResult?.potentiallyMisleadingSources.length || 0) / totalSources * 100) : 0;
  
  const falsePercent = totalSources > 0 ? 
    Math.round((analysisResult?.likelyFalseSources.length || 0) / totalSources * 100) : 0;

  // Helper for formatting date
  const formatDate = (dateStr: string): string => {
    if (!dateStr) return "Never";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString() + " " + date.toLocaleTimeString();
    } catch (e) {
      return "Unknown";
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={handleBack} className="mr-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-semibold">TRUTH-GUARD History Analysis</h1>
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 overflow-auto p-4">
        <Card className="mb-4">
          <CardHeader className="pb-2">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-base">Browsing History Analysis</CardTitle>
                <CardDescription>
                  Analyze your browsing history to identify potentially misleading news sources
                </CardDescription>
              </div>
              <Button 
                onClick={handleStartAnalysis} 
                disabled={isLoading}
                size="sm"
              >
                {isLoading ? (
                  <>
                    <LoaderPinwheel className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Shield className="mr-2 h-4 w-4" />
                    {analysisResult ? "Re-analyze" : "Analyze History"}
                  </>
                )}
              </Button>
            </div>
            {lastAnalysisDate && (
              <div className="flex items-center text-xs text-gray-500 mt-1">
                <Clock className="h-3 w-3 mr-1" />
                Last analyzed: {formatDate(lastAnalysisDate)}
              </div>
            )}
          </CardHeader>
          
          {analysisResult && totalSources > 0 ? (
            <CardContent>
              <div className="space-y-4">
                {/* Summary stats */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-md bg-green-50 dark:bg-green-900/20">
                    <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                      {analysisResult.reliableSources.length}
                    </div>
                    <div className="text-xs text-green-800 dark:text-green-300">Reliable</div>
                  </div>
                  <div className="p-2 rounded-md bg-yellow-50 dark:bg-yellow-900/20">
                    <div className="text-lg font-semibold text-yellow-600 dark:text-yellow-400">
                      {analysisResult.potentiallyMisleadingSources.length}
                    </div>
                    <div className="text-xs text-yellow-800 dark:text-yellow-300">Potentially Misleading</div>
                  </div>
                  <div className="p-2 rounded-md bg-red-50 dark:bg-red-900/20">
                    <div className="text-lg font-semibold text-red-600 dark:text-red-400">
                      {analysisResult.likelyFalseSources.length}
                    </div>
                    <div className="text-xs text-red-800 dark:text-red-300">Likely False</div>
                  </div>
                </div>
                
                {/* Progress bar visualization */}
                <div className="space-y-1">
                  <div className="flex text-xs justify-between">
                    <span>News source reliability distribution:</span>
                    <span>{totalSources} sources</span>
                  </div>
                  <div className="flex h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-green-500" 
                      style={{ width: `${reliablePercent}%` }}
                    />
                    <div 
                      className="bg-yellow-500" 
                      style={{ width: `${misleadingPercent}%` }}
                    />
                    <div 
                      className="bg-red-500" 
                      style={{ width: `${falsePercent}%` }}
                    />
                  </div>
                  <div className="flex text-xs justify-between text-gray-500">
                    <span>{reliablePercent}% Reliable</span>
                    <span>{misleadingPercent}% Questionable</span>
                    <span>{falsePercent}% Unreliable</span>
                  </div>
                </div>
                
                {/* Tabs for different source categories */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
                  <TabsList className="grid grid-cols-3 mb-4">
                    <TabsTrigger value="reliable" className="text-xs">
                      Reliable
                    </TabsTrigger>
                    <TabsTrigger value="misleading" className="text-xs">
                      Questionable
                    </TabsTrigger>
                    <TabsTrigger value="false" className="text-xs">
                      Unreliable
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="reliable" className="space-y-2">
                    {analysisResult.reliableSources.length === 0 ? (
                      <Alert variant="default" className="bg-gray-50 dark:bg-gray-900">
                        <Info className="h-4 w-4" />
                        <AlertTitle>No reliable sources found</AlertTitle>
                        <AlertDescription>
                          No reliable news sources were detected in your browsing history.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      analysisResult.reliableSources.map((source, index) => (
                        <SourceItem key={index} source={source} type="reliable" />
                      ))
                    )}
                  </TabsContent>
                  
                  <TabsContent value="misleading" className="space-y-2">
                    {analysisResult.potentiallyMisleadingSources.length === 0 ? (
                      <Alert variant="default" className="bg-gray-50 dark:bg-gray-900">
                        <Info className="h-4 w-4" />
                        <AlertTitle>No questionable sources found</AlertTitle>
                        <AlertDescription>
                          No potentially misleading news sources were detected in your browsing history.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      analysisResult.potentiallyMisleadingSources.map((source, index) => (
                        <SourceItem key={index} source={source} type="misleading" />
                      ))
                    )}
                  </TabsContent>
                  
                  <TabsContent value="false" className="space-y-2">
                    {analysisResult.likelyFalseSources.length === 0 ? (
                      <Alert variant="default" className="bg-gray-50 dark:bg-gray-900">
                        <Info className="h-4 w-4" />
                        <AlertTitle>No unreliable sources found</AlertTitle>
                        <AlertDescription>
                          No likely false news sources were detected in your browsing history.
                        </AlertDescription>
                      </Alert>
                    ) : (
                      analysisResult.likelyFalseSources.map((source, index) => (
                        <SourceItem key={index} source={source} type="false" />
                      ))
                    )}
                  </TabsContent>
                </Tabs>
              </div>
            </CardContent>
          ) : (
            <CardContent>
              {isLoading ? (
                <div className="py-8 text-center">
                  <LoaderPinwheel className="h-6 w-6 animate-spin mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Analyzing your browsing history...</p>
                </div>
              ) : (
                <Alert variant="default" className="bg-gray-50 dark:bg-gray-900">
                  <Info className="h-4 w-4" />
                  <AlertTitle>No analysis results</AlertTitle>
                  <AlertDescription>
                    Click "Analyze History" to scan your browsing history for news sources.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          )}
        </Card>

        <div className="text-xs text-gray-500 mt-4">
          <p className="mb-2">
            <strong>How this works:</strong> TRUTH-GUARD scans your browsing history to identify news websites
            you've visited and analyzes their credibility scores.
          </p>
          <p>
            Your browsing data remains private and is only processed locally on your device. The analysis helps
            you understand which news sources you frequently visit might be less reliable.
          </p>
        </div>
      </div>
    </div>
  );
}

// Component for displaying a source item
interface SourceItemProps {
  source: NewsSource;
  type: 'reliable' | 'misleading' | 'false';
}

function SourceItem({ source, type }: SourceItemProps) {
  const getTypeConfig = () => {
    switch (type) {
      case 'reliable':
        return {
          icon: <CheckCircle className="h-4 w-4 text-green-500" />,
          badgeClass: 'bg-green-100 text-green-800 hover:bg-green-200',
          credibilityClass: 'text-green-600'
        };
      case 'misleading':
        return {
          icon: <AlertTriangle className="h-4 w-4 text-yellow-500" />,
          badgeClass: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
          credibilityClass: 'text-yellow-600'
        };
      case 'false':
        return {
          icon: <AlertTriangle className="h-4 w-4 text-red-500" />,
          badgeClass: 'bg-red-100 text-red-800 hover:bg-red-200',
          credibilityClass: 'text-red-600'
        };
    }
  };
  
  const config = getTypeConfig();
  
  return (
    <div className="p-3 border rounded-md flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800">
      <div className="flex items-center">
        {config.icon}
        <div className="ml-3">
          <div className="font-medium">{source.domain}</div>
          <div className="text-xs text-gray-500">
            Visited {source.visitCount} time{source.visitCount !== 1 ? 's' : ''}
          </div>
        </div>
      </div>
      
      <Badge className={config.badgeClass}>
        <span className={config.credibilityClass}>
          {source.credibilityScore}%
        </span>
      </Badge>
    </div>
  );
}