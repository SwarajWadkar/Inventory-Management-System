import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchActivityLogs } from '../features/activity/activitySlice';
import { LoadingSkeleton } from '../components/Skeletons';
import { getSocket } from '../socket';

const getActionColor = (action) => {
  const colors = {
    CREATE: 'bg-blue-100 text-blue-800',
    UPDATE: 'bg-yellow-100 text-yellow-800',
    DELETE: 'bg-red-100 text-red-800',
    STOCK_INCREASE: 'bg-green-100 text-green-800',
    STOCK_DECREASE: 'bg-orange-100 text-orange-800',
    ORDER_CREATED: 'bg-purple-100 text-purple-800',
    ORDER_UPDATED: 'bg-indigo-100 text-indigo-800'
  };
  return colors[action] || 'bg-gray-100 text-gray-800';
};

export const ActivityPage = () => {
  const dispatch = useDispatch();
  const socket = getSocket();
  const { logs, pagination, loading } = useSelector((state) => state.activity);
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');

  useEffect(() => {
    dispatch(fetchActivityLogs({ page, limit: 20, action }));
  }, [dispatch, page, action]);

  useEffect(() => {
    if (!socket) return;

    socket.on('activity:new', () => {
      dispatch(fetchActivityLogs({ page, limit: 20, action }));
    });

    return () => {
      socket.off('activity:new');
    };
  }, [socket, dispatch, page, action]);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">Activity Log</h1>

      <select
        value={action}
        onChange={(e) => {
          setAction(e.target.value);
          setPage(1);
        }}
        className="input max-w-xs"
      >
        <option value="">All Actions</option>
        <option value="CREATE">Create</option>
        <option value="UPDATE">Update</option>
        <option value="DELETE">Delete</option>
        <option value="STOCK_INCREASE">Stock Increase</option>
        <option value="STOCK_DECREASE">Stock Decrease</option>
        <option value="ORDER_CREATED">Order Created</option>
        <option value="ORDER_UPDATED">Order Updated</option>
      </select>

      {loading ? (
        <LoadingSkeleton count={5} />
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div key={log._id} className="card">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getActionColor(log.action)}`}>
                      {log.action}
                    </span>
                    <span className="text-sm text-gray-600">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="font-medium">{log.description}</p>
                  <div className="text-sm text-gray-600 mt-2">
                    <p>User: {log.userId?.name} ({log.userId?.role})</p>
                    {log.productId && <p>Product: {log.productId?.name} ({log.productId?.sku})</p>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          {[...Array(pagination.pages)].map((_, i) => (
            <button
              key={i + 1}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded ${
                page === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActivityPage;
