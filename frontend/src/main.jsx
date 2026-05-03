import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 5000 },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#0a0f1e',
              color: '#e2e8f0',
              border: '1px solid #1a2744',
              fontFamily: 'Rajdhani, sans-serif',
              fontSize: '15px',
              fontWeight: 500,
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#0a0f1e' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#0a0f1e' },
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
