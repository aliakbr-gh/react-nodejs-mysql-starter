import type { FC } from "react";
import { useEffect, useState } from "react";
import { httpClient } from "../api/httpClient";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { formatDate } from "../utils/Helpers";

type RecentLogItem = {
  timestamp: string;
  endpoint: string;
  httpMethod: string;
  userId: number | null;
  user: {
    userId: number;
    username: string;
    name: string;
    role: string;
  } | null;
};

const Dashboard: FC = () => {
  useDocumentTitle("Dashboard");
  const [recentLogs, setRecentLogs] = useState<RecentLogItem[]>([]);

  useEffect(() => {
    const fetchRecentLogs = async () => {
      const response = await httpClient.get<{
        count: number;
        logs: RecentLogItem[];
      }>("/users/recent-activity");

      if (response.data) {
        setRecentLogs(response.data.logs);
      }
    };

    void fetchRecentLogs();
  }, []);

  return (
    <div>
      <h1>Dashboard</h1>
      <h2>Recent Activity</h2>
      <table>
        <thead>
          <tr>
            <th>User</th>
            <th>Action</th>
            <th>Timestamp</th>
          </tr>
        </thead>
        <tbody>
          {recentLogs.map((log) => (
            <tr key={`${log.userId ?? "unknown"}-${log.timestamp}`}>
              <td>{log.user?.name || log.user?.username || "Unknown"}</td>
              <td>
                {log.httpMethod} {log.endpoint}
              </td>
              <td>{formatDate(log.timestamp)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Dashboard;
