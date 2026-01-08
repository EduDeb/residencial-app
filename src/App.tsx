import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout';
import { ToastProvider } from './components/ui/Toast';
import { LoadingPage } from './components/ui/LoadingPage';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Lazy load all pages for better initial bundle size
const Login = lazy(() => import('./pages/Login').then(m => ({ default: m.Login })));
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const Funcionarios = lazy(() => import('./pages/Funcionarios').then(m => ({ default: m.Funcionarios })));
const Tarefas = lazy(() => import('./pages/Tarefas').then(m => ({ default: m.Tarefas })));
const Alimentacao = lazy(() => import('./pages/Alimentacao').then(m => ({ default: m.Alimentacao })));
const ListaCompras = lazy(() => import('./pages/ListaCompras').then(m => ({ default: m.ListaCompras })));

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingPage />}>
            <Routes>
              {/* Public route */}
              <Route path="/login" element={<Login />} />

              {/* Protected routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="equipe" element={<Funcionarios />} />
                <Route path="tarefas" element={<Tarefas />} />
                <Route path="alimentacao" element={<Alimentacao />} />
                <Route path="compras" element={<ListaCompras />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
