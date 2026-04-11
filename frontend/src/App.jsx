import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout/Layout.jsx';
import OrderManagement from './pages/OrderManagement/OrderManagement.jsx';
import SettingsPage from './pages/Settings/SettingsPage.jsx';
import FeaturesPage from './pages/Features/FeaturesPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/all" replace />} />
        <Route path="all" element={<OrderManagement mode="all" />} />
        <Route path="attention" element={<OrderManagement mode="attention" />} />
        <Route path="features" element={<FeaturesPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
