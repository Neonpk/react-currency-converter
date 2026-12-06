import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.scss'
import {Home} from './pages/Home';
import { Layout } from './components/layout/Layout';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Layout>
      <Home />
    </Layout>
  </StrictMode>,
)
