import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CnnExplorerPage from './pages/CnnExplorerPage';
import YoloExplorerPage from './pages/YoloExplorerPage';
import RtdetrExplorerPage from './pages/RtdetrExplorerPage';
import MetricsLabPage from './pages/MetricsLabPage';
import ExperimentsPage from './pages/ExperimentsPage';
import PapersPage from './pages/PapersPage';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/cnn" element={<CnnExplorerPage />} />
          <Route path="/yolo" element={<YoloExplorerPage />} />
          <Route path="/rtdetr" element={<RtdetrExplorerPage />} />
          <Route path="/metrics" element={<MetricsLabPage />} />
          <Route path="/experiments" element={<ExperimentsPage />} />
          <Route path="/papers" element={<PapersPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
