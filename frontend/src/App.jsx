import React from 'react';
// ASUMO: Cambia 'DashboardPro' y la ruta si es necesario.
import DashboardPro from './components/DashboardPro.jsx';

function App() {
  return (
    <div className="App-Layout-Container">
      {/* ⚡️ Renderizado directo del componente principal (Dashboard) */}
      <DashboardPro />
    </div>
  );
}

export default App;
