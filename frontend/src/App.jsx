import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout/Layout.jsx';
import { OrderManagement } from './pages/OrderManagement/OrderManagement.jsx';
import { Settings } from './pages/Settings/Settings.jsx';
import { Features } from './pages/Features/Features.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<OrderManagement mode="all" />} />
        <Route path="/attention" element={<OrderManagement mode="action" />} />
        <Route path="/features" element={<Features />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
