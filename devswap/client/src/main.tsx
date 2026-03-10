import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MantineProvider, createTheme } from '@mantine/core'
import '@mantine/core/styles.css'
import App from './App.tsx'
import './index.css'

const theme = createTheme({
  primaryColor: 'frost',
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
  colors: {
    frost: [
      '#E5F0F8',
      '#C8DDE9',
      '#A8C8DA',
      '#88C0D0',
      '#81A1C1',
      '#6E8FAE',
      '#5E7D9B',
      '#4E6B88',
      '#3E5975',
      '#2E4762',
    ],
    dark: [
      '#D8DEE9',
      '#565F89',
      '#414868',
      '#363B54',
      '#2F3447',
      '#24283B',
      '#1F2233',
      '#1A1B26',
      '#16171F',
      '#121318',
    ],
  },
  defaultRadius: 'md',
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MantineProvider theme={theme} defaultColorScheme="dark">
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </MantineProvider>
  </React.StrictMode>,
)
