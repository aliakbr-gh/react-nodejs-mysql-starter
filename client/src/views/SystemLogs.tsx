import { useEffect, useState } from "react";
import { httpClient } from "../api/httpClient";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { formatDate } from "../utils/Helpers";

type SystemLogItem = {
  logId: number;
  timestamp: string;
  endpoint: string;
  httpMethod: string;
  ipAddress: string;
  userAgent: string | null;
  userId: number | null;
  requestData: string | null;
};

const SystemLogs = () => {
  useDocumentTitle("System Logs");
  const [logs, setLogs] = useState<SystemLogItem[]>([]);

  useEffect(() => {
    const fetchLogs = async () => {
      const response = await httpClient.get<{
        count: number;
        logs: SystemLogItem[];
      }>("/users/system-logs");

      if (response.data) {
        setLogs(response.data.logs);
      }
    };

    void fetchLogs();
  }, []);

  return (
    <div>
      <h2>System Logs</h2>
      <table>
        <thead>
          <tr>
            <th>Log ID</th>
            <th>Timestamp</th>
            <th>Endpoint</th>
            <th>Method</th>
            <th>IP Address</th>
            <th>User ID</th>
            <th>User Agent</th>
            <th>Request Data</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.logId}>
              <td>{log.logId}</td>
              <td>{formatDate(log.timestamp)}</td>
              <td>{log.endpoint}</td>
              <td>{log.httpMethod}</td>
              <td>{log.ipAddress}</td>
              <td>{log.userId ?? "-"}</td>
              <td>{log.userAgent || "-"}</td>
              <td>{log.requestData || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default SystemLogs;
