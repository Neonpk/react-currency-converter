import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.scss'
import {Home} from './pages/Home';
import { Layout } from './components/layout/Layout';
import { QueryProvider } from './providers/QueryProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryProvider>
      <Layout>
        <Home />
      </Layout>
    </QueryProvider>
  </StrictMode>,
)
