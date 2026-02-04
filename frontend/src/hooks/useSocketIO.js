import { useEffect } from 'react';
import { initializeSocket, getSocket } from '../socket';
import { useDispatch, useSelector } from 'react-redux';
import { updateProductStock } from '../features/products/productSlice';
import { addActivityLog } from '../features/activity/activitySlice';
import { addToast } from '../features/ui/uiSlice';

export const useSocketIO = () => {
  const dispatch = useDispatch();
  const { accessToken } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!accessToken) return;

    const socket = initializeSocket(accessToken);

    // Inventory update event
    socket.on('inventory:update', (data) => {
      dispatch(
        updateProductStock({
          productId: data.productId,
          quantity: data.quantity
        })
      );
    });

    // Low stock notification
    socket.on('inventory:low-stock', (data) => {
      dispatch(
        addToast({
          id: Date.now(),
          type: 'warning',
          message: `⚠️ Low stock alert: ${data.name} (${data.quantity}/${data.threshold})`
        })
      );
    });

    // Activity log update
    socket.on('activity:new', (log) => {
      dispatch(addActivityLog(log));
    });

    // Order created notification
    socket.on('order:created', (data) => {
      dispatch(
        addToast({
          id: Date.now(),
          type: 'info',
          message: `📦 New order created: $${data.totalPrice.toFixed(2)}`
        })
      );
    });

    return () => {
      socket.off('inventory:update');
      socket.off('inventory:low-stock');
      socket.off('activity:new');
      socket.off('order:created');
    };
  }, [accessToken, dispatch]);

  return getSocket();
};

export default useSocketIO;
