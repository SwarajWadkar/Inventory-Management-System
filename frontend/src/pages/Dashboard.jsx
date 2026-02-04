import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, fetchLowStockProducts, fetchCategories } from '../features/products/productSlice';
import { fetchOrderStats } from '../features/orders/orderSlice';
import { MdInventory2, MdWarning, MdTrendingUp, MdShoppingCart, MdRefresh } from 'react-icons/md';
import { CardSkeleton } from '../components/Skeletons';
import { getSocket } from '../socket';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="card flex items-center gap-4">
    <div className={`p-4 rounded-lg ${color}`}>
      <Icon size={32} className="text-white" />
    </div>
    <div>
      <p className="text-gray-600 text-sm">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  </div>
);

export const Dashboard = () => {
  const dispatch = useDispatch();
  const { items: products, lowStockProducts } = useSelector((state) => state.products);
  const { stats } = useSelector((state) => state.orders);
  const { toasts } = useSelector((state) => state.ui);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDashboard = async () => {
    await Promise.all([
      dispatch(fetchProducts({ limit: 100 })),
      dispatch(fetchLowStockProducts()),
      dispatch(fetchOrderStats())
    ]);
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, [dispatch]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    // Listen for real-time inventory updates
    socket.on('inventory:update', () => {
      loadDashboard();
    });

    socket.on('inventory:low-stock', () => {
      dispatch(fetchLowStockProducts());
    });

    socket.on('order:created', () => {
      dispatch(fetchOrderStats());
    });

    return () => {
      socket.off('inventory:update');
      socket.off('inventory:low-stock');
      socket.off('order:created');
    };
  }, [dispatch]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboard();
    setRefreshing(false);
  };

  if (loading) return <CardSkeleton />;

  const totalProducts = products.length;
  const totalRevenue = stats.totalRevenue || 0;
  const ordersToday = stats.todayOrders || 0;
  const lowStockCount = lowStockProducts.length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="btn-secondary flex items-center gap-2"
        >
          <MdRefresh className={refreshing ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={MdInventory2}
          label="Total Products"
          value={totalProducts}
          color="bg-blue-500"
        />
        <StatCard
          icon={MdWarning}
          label="Low Stock Items"
          value={lowStockCount}
          color={lowStockCount > 0 ? 'bg-red-500' : 'bg-yellow-500'}
        />
        <StatCard
          icon={MdTrendingUp}
          label="Total Revenue"
          value={`$${totalRevenue.toFixed(2)}`}
          color="bg-green-500"
        />
        <StatCard
          icon={MdShoppingCart}
          label="Orders Today"
          value={ordersToday}
          color="bg-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Low Stock Products */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <MdWarning className="text-yellow-500" /> Low Stock Products
          </h2>
          {lowStockProducts.length === 0 ? (
            <p className="text-gray-500 text-center py-4">✅ All products well stocked</p>
          ) : (
            <div className="space-y-2">
              {lowStockProducts.slice(0, 5).map((product) => (
                <div
                  key={product._id}
                  className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg border border-yellow-200"
                >
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-gray-600">{product.sku}</p>
                  </div>
                  <div className="text-right">
                    <span className="badge-danger text-xs">{product.quantity} left</span>
                    <p className="text-xs text-gray-500">Threshold: {product.lowStockThreshold}</p>
                  </div>
                </div>
              ))}
              {lowStockProducts.length > 5 && (
                <p className="text-sm text-gray-500 text-center pt-2">
                  +{lowStockProducts.length - 5} more items
                </p>
              )}
            </div>
          )}
        </div>

        {/* Order Statistics */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <MdShoppingCart className="text-purple-500" /> Order Statistics
          </h2>
          <div className="space-y-3">
            {Object.entries(stats.ordersByStatus || {}).length === 0 ? (
              <p className="text-gray-500 text-center py-4">No orders yet</p>
            ) : (
              Object.entries(stats.ordersByStatus || {}).map(([status, count]) => (
                <div
                  key={status}
                  className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <span className="font-medium">{status}</span>
                  <span className="font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded">
                    {count}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Real-time Status */}
      <div className="card bg-blue-50 border border-blue-200">
        <p className="text-sm text-blue-700">
          ✅ Real-time updates enabled. Dashboard auto-refreshes when inventory or orders change.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
