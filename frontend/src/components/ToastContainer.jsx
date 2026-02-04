import { useSelector, useDispatch } from 'react-redux';
import { removeToast } from '../features/ui/uiSlice';
import { useEffect } from 'react';

const Toast = ({ toast, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = {
    success: 'bg-green-100 text-green-800 border-green-300',
    error: 'bg-red-100 text-red-800 border-red-300',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    info: 'bg-blue-100 text-blue-800 border-blue-300'
  }[toast.type] || 'bg-gray-100 text-gray-800';

  return (
    <div className={`${bgColor} border rounded-lg p-4 mb-2 flex justify-between items-center`}>
      <span>{toast.message}</span>
      <button
        onClick={onClose}
        className="text-lg font-bold opacity-50 hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
};

export const ToastContainer = () => {
  const dispatch = useDispatch();
  const { toasts } = useSelector((state) => state.ui);

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          toast={toast}
          onClose={() => dispatch(removeToast(toast.id))}
        />
      ))}
    </div>
  );
};

export default ToastContainer;
