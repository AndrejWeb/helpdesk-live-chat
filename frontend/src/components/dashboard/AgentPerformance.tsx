import type { AgentPerformanceRow } from '../../types';

interface AgentPerformanceProps {
  agents: AgentPerformanceRow[];
}

export function AgentPerformance({ agents }: AgentPerformanceProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Agent Performance</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-500">Agent</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Resolved</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Avg Response</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">CSAT</th>
              <th className="text-left py-3 px-4 font-medium text-gray-500">Active Chats</th>
            </tr>
          </thead>
          <tbody>
            {agents.map((row) => (
              <tr key={row.agent.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-medium">
                      {row.agent.name.charAt(0)}
                    </div>
                    <span className="font-medium text-gray-900">{row.agent.name}</span>
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-700">{row.ticketsResolved}</td>
                <td className="py-3 px-4 text-gray-700">{row.avgResponseTime}m</td>
                <td className="py-3 px-4 text-gray-700">{row.csatScore}%</td>
                <td className="py-3 px-4 text-gray-700">{row.activeChats}</td>
              </tr>
            ))}
            {agents.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-gray-400">No agent data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
