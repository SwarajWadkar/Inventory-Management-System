import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrders, createOrder, updateOrderStatus, cancelOrder } from '../features/orders/orderSlice';
import { fetchProducts } from '../features/products/productSlice';
import { MdEdit, MdAdd, MdClose, MdDelete, MdExpandMore, MdExpandLess, MdCheckCircle } from 'react-icons/md';
import { LoadingSkeleton } from '../components/Skeletons';

export const OrdersPage = () => {
  const dispatch = useDispatch();
  const { items: orders, pagination, loading } = useSelector((state) => state.orders);
  const { items: products } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);
  const { toasts } = useSelector((state) => state.ui);
  
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [expandedOrders, setExpandedOrders] = useState({});
  const [selectedOrderDetail, setSelectedOrderDetail] = useState(null);

  useEffect(() => {
    dispatch(fetchOrders({ page, limit: 10, status }));
    dispatch(fetchProducts({ limit: 100 }));
  }, [dispatch, page, status]);

  const handleAddProduct = () => {
    setSelectedProducts([...selectedProducts, { productId: '', quantity: 1 }]);
  };

  const handleRemoveProduct = (index) => {
    setSelectedProducts(selectedProducts.filter((_, i) => i !== index));
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    if (selectedProducts.length === 0) {
      alert('Please add at least one product');
      return;
    }
    
    const orderData = {
      products: selectedProducts.map((p) => ({
        productId: p.productId,
        quantity: parseInt(p.quantity)
      }))
    };
    
    await dispatch(createOrder(orderData));
    setShowModal(false);
    setSelectedProducts([]);
    dispatch(fetchOrders({ page, limit: 10, status }));
  };

  const handleStatusChange = async (orderId, newStatus) => {
    if (window.confirm(`Change order status to ${newStatus}?`)) {
      await dispatch(updateOrderStatus({ id: orderId, status: newStatus }));
      dispatch(fetchOrders({ page, limit: 10, status }));
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (window.confirm('Cancel this order? Stock will be restored.')) {
      await dispatch(cancelOrder(orderId));
      dispatch(fetchOrders({ page, limit: 10, status }));
    }
  };

  const toggleOrderExpand = (orderId) => {
    setExpandedOrders({
      ...expandedOrders,
      [orderId]: !expandedOrders[orderId]
    });
  };

  const getStatusColor = (status) => {
    const colors = {
      CREATED: 'badge-warning',
      PROCESSED: 'badge-info',
      SHIPPED: 'badge-success',
      DELIVERED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getProductName = (productId) => {
    const product = products.find((p) => p._id === productId);
    return product ? product.name : 'Unknown Product';
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Orders</h1>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <MdAdd /> New Order
        </button>
      </div>

      <select
        value={status}
        onChange={(e) => {
          setStatus(e.target.value);
          setPage(1);
        }}
        className="input max-w-xs"
      >
        <option value="">All Statuses</option>
        <option value="CREATED">Created</option>
        <option value="PROCESSED">Processed</option>
        <option value="SHIPPED">Shipped</option>
        <option value="DELIVERED">Delivered</option>
        <option value="CANCELLED">Cancelled</option>
      </select>

      {loading ? (
        <LoadingSkeleton count={5} />
      ) : orders.length === 0 ? (
        <div className="card text-center py-8 text-gray-500">
          <p>No orders found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order._id} className="card">
              <div className="flex justify-between items-start cursor-pointer" onClick={() => toggleOrderExpand(order._id)}>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-lg">Order #{order._id.slice(-6).toUpperCase()}</p>
                    {expandedOrders[order._id] ? <MdExpandLess size={20} /> : <MdExpandMore size={20} />}
                  </div>
                  <p className="text-sm text-gray-600">
                    Created: {new Date(order.createdAt).toLocaleDateString()} at{' '}
                    {new Date(order.createdAt).toLocaleTimeString()}
                  </p>
                  <p className="text-sm text-gray-600">Items: {order.products.length}</p>
                  <p className="mt-2 font-semibold text-xl">${order.totalPrice.toFixed(2)}</p>
                </div>
                <div className="text-right space-y-2">
                  <select
                    value={order.status}
                    onChange={(e) => {
                      e.stopPropagation();
                      handleStatusChange(order._id, e.target.value);
                    }}
                    className={`px-3 py-1 rounded border-0 text-sm font-medium w-full ${getStatusColor(
                      order.status
                    )}`}
                  >
                    <option value="CREATED">Created</option>
                    <option value="PROCESSED">Processed</option>
                    <option value="SHIPPED">Shipped</option>
                    <option value="DELIVERED">Delivered</option>
                    <option value="CANCELLED">Cancelled</option>
                  </select>
                  {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCancelOrder(order._id);
                      }}
                      className="w-full text-red-600 hover:text-red-800 text-sm font-medium flex items-center justify-center gap-1"
                    >
                      <MdDelete size={16} /> Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* Expanded Order Items */}
              {expandedOrders[order._id] && (
                <div className="mt-4 pt-4 border-t">
                  <h3 className="font-semibold mb-3">Order Items:</h3>
                  <div className="space-y-2">
                    {order.products && order.products.length > 0 ? (
                      order.products.map((item, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded flex justify-between items-center">
                          <div>
                            <p className="font-medium">{getProductName(item.productId)}</p>
                            <p className="text-sm text-gray-600">
                              Quantity: {item.quantity} × ${item.price?.toFixed(2) || 'N/A'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500">No items in this order</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center gap-2">
          {[...Array(pagination.pages)].map((_, i) => (
            <button
              key={i + 1}
              onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded ${
                page === i + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Create Order Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="card max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Create New Order</h2>
            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div className="space-y-3">
                {selectedProducts.length === 0 && (
                  <p className="text-gray-500 text-sm">No products selected. Click "Add Product" to get started.</p>
                )}
                {selectedProducts.map((item, index) => {
                  const selectedProduct = products.find((p) => p._id === item.productId);
                  const isInvalid = selectedProduct && selectedProduct.quantity < item.quantity;

                  return (
                    <div key={index} className="flex gap-2">
                      <select
                        value={item.productId}
                        onChange={(e) => {
                          const newProducts = [...selectedProducts];
                          newProducts[index].productId = e.target.value;
                          setSelectedProducts(newProducts);
                        }}
                        className="input flex-1"
                        required
                      >
                        <option value="">Select Product</option>
                        {products.map((product) => (
                          <option key={product._id} value={product._id}>
                            {product.name} (Stock: {product.quantity})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        max={selectedProduct?.quantity || 999}
                        value={item.quantity}
                        onChange={(e) => {
                          const newProducts = [...selectedProducts];
                          newProducts[index].quantity = e.target.value;
                          setSelectedProducts(newProducts);
                        }}
                        className={`input w-24 ${isInvalid ? 'border-red-500' : ''}`}
                        required
                      />
                      {isInvalid && <span className="text-red-500 text-xs">Exceeds stock</span>}
                      <button
                        type="button"
                        onClick={() => handleRemoveProduct(index)}
                        className="text-red-600 hover:text-red-800 px-2"
                      >
                        <MdClose />
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleAddProduct}
                className="btn-secondary w-full text-sm"
              >
                <MdAdd className="inline mr-1" /> Add Product
              </button>

              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1">
                  <MdCheckCircle className="inline mr-1" /> Create Order
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setSelectedProducts([]);
                  }}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
