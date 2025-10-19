import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { LoaderPinwheel, Settings, Shield } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { AnalysisResponse } from "@shared/schema";
import { 
  getCurrentTabInfo, 
  getAnalysisForUrl, 
  storeAnalysisResult, 
  isExtensionAvailable,
  showFactCheckOverlay
} from "@/lib/extensionAPI";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isExtension, setIsExtension] = useState(false);
  const [hasCache, setHasCache] = useState(false);

  // Check if running as an extension and if there's a cached result
  useEffect(() => {
    const init = async () => {
      const extensionMode = isExtensionAvailable();
      setIsExtension(extensionMode);
      
      if (extensionMode) {
        try {
          const tabInfo = await getCurrentTabInfo();
          setUrl(tabInfo.url);
          
          // Check if we have a cached analysis for this URL
          const cachedAnalysis = await getAnalysisForUrl(tabInfo.url);
          if (cachedAnalysis && cachedAnalysis.result) {
            setHasCache(true);
          }
        } catch (error) {
          console.error("Error initializing:", error);
        }
      }
    };
    
    init();
  }, []);

  const analyzeArticleMutation = useMutation({
    mutationFn: async (url: string) => {
      setIsLoading(true);
      try {
        // Try to get cached analysis first
        if (isExtension) {
          const cachedAnalysis = await getAnalysisForUrl(url);
          if (cachedAnalysis && cachedAnalysis.result) {
            return cachedAnalysis.result;
          }
        }
        
        // Get article content from the current tab
        const tabInfo = await getCurrentTabInfo();
        if (!tabInfo.content) {
          throw new Error("Could not extract article content from the page.");
        }

        // Send to API for analysis
        const response = await apiRequest("POST", "/api/analyze", {
          url: tabInfo.url,
          title: tabInfo.title,
          content: tabInfo.content,
          source: tabInfo.source || new URL(tabInfo.url).hostname
        });
        
        const result: AnalysisResponse = await response.json();
        
        // Store the result in the extension's cache
        if (isExtension) {
          await storeAnalysisResult(tabInfo.url, result);
        }
        
        return result;
      } finally {
        setIsLoading(false);
      }
    },
    onSuccess: (data) => {
      // If in extension mode, show overlay in the page
      if (isExtension) {
        showFactCheckOverlay(data)
          .then(() => {
            // Close the popup after showing the overlay
            if (typeof window !== 'undefined' && window.close) {
              setTimeout(() => window.close(), 500);
            } else {
              navigate("/analysis");
            }
          })
          .catch(error => {
            console.error("Error showing overlay:", error);
            navigate("/analysis");
          });
      } else {
        // In web app mode, navigate to analysis page
        navigate("/analysis");
      }
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: String(error),
        variant: "destructive"
      });
    }
  });

  const handleAnalyzeCurrentPage = async () => {
    try {
      setIsLoading(true);
      const tabInfo = await getCurrentTabInfo();
      if (tabInfo.url) {
        setUrl(tabInfo.url);
        analyzeArticleMutation.mutate(tabInfo.url);
      } else {
        toast({
          title: "Error",
          description: "Could not detect the current page URL.",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to access the current page. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (url) {
      analyzeArticleMutation.mutate(url);
    }
  };
  
  const handleViewCachedResult = async () => {
    try {
      setIsLoading(true);
      const cachedAnalysis = await getAnalysisForUrl(url);
      if (cachedAnalysis && cachedAnalysis.result) {
        // Show the cached result
        if (isExtension) {
          await showFactCheckOverlay(cachedAnalysis.result);
          if (typeof window !== 'undefined' && window.close) {
            setTimeout(() => window.close(), 500);
          }
        } else {
          // Store the result so Analysis page can access it
          await storeAnalysisResult(url, cachedAnalysis.result);
          navigate("/analysis");
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to retrieve cached analysis.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOpenSettings = () => {
    navigate("/settings");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center">
          <Shield className="w-6 h-6 text-primary-500" />
          <h1 className="text-lg font-semibold ml-2">TRUTH-GUARD</h1>
        </div>
        {isExtension && (
          <Button variant="ghost" size="icon" onClick={handleOpenSettings}>
            <Settings className="h-5 w-5" />
          </Button>
        )}
      </div>
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <Card className="w-full">
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-lg">Fake News Detection</CardTitle>
                <CardDescription>
                  Analyze news articles for credibility and detect potential fake news
                </CardDescription>
              </div>
              {isExtension && (
                <Badge variant="outline" className="ml-2 bg-primary-50 text-primary-700 border-primary-200">
                  <Shield className="h-3 w-3 mr-1" />
                  Extension
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <Button 
              className="w-full mb-4" 
              onClick={handleAnalyzeCurrentPage} 
              disabled={isLoading}
            >
              {isLoading ? (
                <LoaderPinwheel className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path>
                </svg>
              )}
              Analyze Current Page
            </Button>
            
            {hasCache && (
              <Button 
                variant="outline" 
                className="w-full mb-4"
                onClick={handleViewCachedResult}
                disabled={isLoading}
              >
                View Cached Analysis
              </Button>
            )}
            
            <div className="text-sm text-center text-gray-500 mb-4">or</div>
            
            <form onSubmit={handleAnalyzeUrl}>
              <div className="flex items-center space-x-2">
                <Input
                  type="url"
                  placeholder="Enter article URL"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  required
                />
                <Button type="submit" disabled={isLoading || !url}>
                  {isLoading ? (
                    <LoaderPinwheel className="h-4 w-4 animate-spin" />
                  ) : (
                    "Analyze"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Footer */}
      <div className="p-4 text-center">
        <p className="text-xs text-gray-500">
          TRUTH-GUARD uses machine learning to evaluate content credibility.<br />
          Results should be used as guidance, not definitive judgment.
        </p>
      </div>
    </div>
  );
}
