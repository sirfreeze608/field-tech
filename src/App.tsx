import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Tickets } from './pages/Tickets';
import { Map } from './pages/Map';
import { Chat } from './pages/Chat';
import { Profile } from './pages/Profile';
import { useAuthStore } from './stores/authStore';

// Create a client for React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

// Mock user for development - in real app this would come from authentication
const mockUser = {
  id: 'tech-1',
  email: 'john.doe@fieldtech.com',
  name: 'John Doe',
  role: 'technician' as const,
  skills: ['Cisco Certified', 'Network Security', 'Hardware Repair'],
  contact: {
    phone: '+1-555-0123',
    slack: 'john.doe',
  },
  isActive: true,
  clockedIn: false,
};

// Auth wrapper component to initialize mock user
const AuthWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, login } = useAuthStore();
  
  React.useEffect(() => {
    if (!user) {
      login(mockUser);
    }
  }, [user, login]);

  return <>{children}</>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthWrapper>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tickets" element={<Tickets />} />
              <Route path="/map" element={<Map />} />
              <Route path="/chat" element={<Chat />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </Layout>
        </AuthWrapper>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
