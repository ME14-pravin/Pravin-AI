import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout/Layout.jsx';
import OrderManagement from './pages/OrderManagement/OrderManagement.jsx';
import SettingsPage from './pages/Settings/SettingsPage.jsx';
import FeaturesPage from './pages/Features/FeaturesPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<OrderManagement mode="all" />} />
        <Route path="/attention-required" element={<OrderManagement mode="attention" />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/configuration" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
