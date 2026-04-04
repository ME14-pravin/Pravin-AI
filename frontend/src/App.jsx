import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import OrderManagement from './pages/OrderManagement';
import Settings from './pages/Settings';
import { initSocket, disconnectSocket } from './services/socket';

export default function App() {
  useEffect(() => {
    initSocket();
    
    return () => {
      disconnectSocket();
    };
  }, []);

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<OrderManagement />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Layout>
  );
}
