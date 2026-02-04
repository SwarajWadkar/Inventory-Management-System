import { Link } from 'react-router-dom';
import {
  MdDashboard,
  MdInventory2,
  MdShoppingCart,
  MdHistory,
  MdPeople,
  MdClose
} from 'react-icons/md';
import { useSelector } from 'react-redux';

export const Sidebar = ({ open, onClose }) => {
  const { user } = useSelector((state) => state.auth);

  const menuItems = [
    { icon: MdDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: MdInventory2, label: 'Products', path: '/products' },
    { icon: MdShoppingCart, label: 'Orders', path: '/orders' },
    { icon: MdHistory, label: 'Activity', path: '/activity' }
  ];

  if (user?.role === 'admin') {
    menuItems.push({ icon: MdPeople, label: 'Users', path: '/users' });
  }

  return (
    <aside
      className={`fixed left-0 top-0 h-full w-64 bg-slate-900 text-white transform transition-transform duration-200 z-50 md:relative md:translate-x-0 ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="p-6 flex justify-between items-center md:justify-center">
        <h1 className="text-xl font-bold">WMS</h1>
        <button onClick={onClose} className="md:hidden">
          <MdClose size={24} />
        </button>
      </div>

      <nav className="space-y-2 px-4">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={onClose}
            className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <item.icon size={20} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
