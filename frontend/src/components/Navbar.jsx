import { FiMenu, FiX } from 'react-icons/fi';
import { MdLogout, MdDashboard } from 'react-icons/md';
import { useDispatch, useSelector } from 'react-redux';
import { toggleSidebar } from '../features/ui/uiSlice';
import { logout } from '../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

export const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { sidebarOpen } = useSelector((state) => state.ui);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md p-4">
      <div className="flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-4">
          <button onClick={() => dispatch(toggleSidebar())} className="text-xl md:hidden">
            {sidebarOpen ? <FiX /> : <FiMenu />}
          </button>
          <div className="flex items-center gap-2 text-blue-600 font-bold text-lg">
            <MdDashboard />
            <span>Inventory System</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <p className="font-medium text-sm">{user?.name}</p>
            <p className="text-xs text-gray-500 uppercase">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="btn-secondary flex items-center gap-2 px-3 py-2"
          >
            <MdLogout />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
