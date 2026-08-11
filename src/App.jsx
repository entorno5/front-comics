import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute/PrivateRoute';
import AdminRoute from './components/AdminRoute/AdminRoute';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Collections from './pages/Collections';
import CollectionDetail from './pages/CollectionDetail';
import ComicDetail from './pages/ComicDetail';
import Admin from './pages/Admin';
import LoginPage from './pages/LoginPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/published/comics" element={<Catalog published />} />
            <Route path="/published/collections" element={<Collections published />} />
            <Route path="/collections/:id" element={<CollectionDetail />} />
            <Route path="/comics/:id" element={<ComicDetail />} />
            <Route path="/published/comics/:id" element={<ComicDetail published />} />
            <Route path="/published/collections/:id" element={<CollectionDetail published />} />
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<Admin />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
