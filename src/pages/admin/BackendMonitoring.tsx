import { useEffect, useState } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Activity,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Database,
  Mail,
} from "lucide-react";

/* ===================== TYPES ===================== */

interface TestResult {
  name: string;
  status: string;
  message?: string;
  duration?: number;
}

interface BackendTestResponse {
  success: boolean;
  message: string;
  timestamp: string;
  tests: TestResult[];
  summary: {
    total_tests: number;
    passed: number;
    failed: number;
    skipped: number;
    health_score: string;
    overall_status: string;
  };
}

/* ===================== COMPONENT ===================== */

export default function BackendMonitoring() {
  const [data, setData] = useState<BackendTestResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /* ===================== ACTIONS ===================== */

  const runBackendTests = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("http://82.165.27.160:3001/api/test-all");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json: BackendTestResponse = await response.json();
      setData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run tests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runBackendTests();
  }, []);

  /* ===================== HELPERS ===================== */

  const getStatusIcon = (status: string) => {
    if (status.toUpperCase().includes("PASS")) {
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    }
    if (status.toUpperCase().includes("FAIL")) {
      return <XCircle className="h-5 w-5 text-red-500" />;
    }
    if (status.toUpperCase().includes("SKIP")) {
      return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    }
    return <Activity className="h-5 w-5 text-gray-400" />;
  };

  const health =
    data && data.summary.total_tests > 0
      ? (data.summary.passed / data.summary.total_tests) * 100
      : 0;

  /* ===================== RENDER ===================== */

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Backend Monitoring
            </h1>
            <p className="text-gray-300">
              Real-time backend health checks
            </p>
          </div>

          <Button
            onClick={runBackendTests}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Running…
              </>
            ) : (
              "Run Backend Tests"
            )}
          </Button>
        </div>

        {/* Error */}
        {error && (
          <Card className="border-red-500">
            <CardContent className="text-red-500 py-4">
              {error}
            </CardContent>
          </Card>
        )}

        {/* Health Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              System Health
            </CardTitle>
            <CardDescription>
              Overall backend test status
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span>Overall Health</span>
              <Badge
                variant={health === 100 ? "secondary" : "destructive"}
              >
                {health.toFixed(0)}%
              </Badge>
            </div>
            <Progress value={health} />
          </CardContent>
        </Card>

        {/* Test Results */}
        <Card>
          <CardHeader>
            <CardTitle>Test Results</CardTitle>
            <CardDescription>
              Latest backend diagnostics
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!data ? (
              <div className="text-gray-400 text-center py-6">
                No test results yet.
              </div>
            ) : (
              <div className="space-y-3">
                {data.tests.map((test, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-3 border rounded-lg"
                  >
                    {getStatusIcon(test.status)}
                    <div className="flex-1">
                      <div className="font-medium">
                        {test.name}
                      </div>
                      {test.message && (
                        <div className="text-sm text-gray-400">
                          {test.message}
                        </div>
                      )}
                    </div>
                    {test.duration && (
                      <div className="text-xs text-gray-500">
                        {test.duration}ms
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Services */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Database
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Badge className="bg-green-600">Online</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                External Services
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Badge className="bg-green-600">Operational</Badge>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
