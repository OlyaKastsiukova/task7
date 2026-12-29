import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App as AntApp, ConfigProvider } from 'antd';
import '@fontsource-variable/onest';
import './styles.css';
import App from './App.jsx';

const theme = {
  token: {
    colorPrimary: '#2746d8',
    colorText: '#1b1f2a',
    colorTextSecondary: '#5f6675',
    colorBorder: '#d9dde6',
    fontFamily: "'Onest Variable', 'Segoe UI', sans-serif",
    borderRadius: 10,
    controlHeight: 38,
  },
};

createRoot(document.getElementById('root')).render(
  <ConfigProvider theme={theme}>
    <AntApp message={{ top: 72 }}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AntApp>
  </ConfigProvider>,
);
