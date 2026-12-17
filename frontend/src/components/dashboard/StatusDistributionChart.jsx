import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { STATUS_META } from '../../utils/constants';

export default function StatusDistributionChart({ data = [] }) {
  const nonZero = data.filter((item) => item.count > 0);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Application Status Distribution
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Breakdown across all pipeline stages
        </p>
      </div>

      {nonZero.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-slate-500">
          Add applications to see your status breakdown.
        </div>
      ) : (
        <>
          <div className="h-56 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={nonZero}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {nonZero.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_META[entry.status]?.color || '#64748b'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} applications`, name]}
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100">
            {data.map((item) => {
              const meta = STATUS_META[item.status];
              return (
                <div
                  key={item.status}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs"
                >
                  <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${meta?.dotClass || 'bg-slate-400'}`}
                    />
                    {item.status}
                  </span>
                  <span className="font-semibold text-slate-900">{item.count}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
