import React from 'react';
import ReactDOM from 'react-dom/client';
import { Atom } from './components/Atom';
import './index.css';

// Atom configuration
const atomConfig = {
  electron: 5,
  neutron: 2,
  proton: 5
};

function App() {
  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(0, 255, 0, 1)',
      border: '4px solid blue',
      top: 0,
      left: 0
    }}>
      <Atom atom={atomConfig} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
