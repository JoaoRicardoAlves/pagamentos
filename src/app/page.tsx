'use client';

import { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import PaymentTable, { PaymentRow } from './components/PaymentTable';

export default function Home() {
  const [data, setData] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    try {
      // Don't set loading to true on background refreshes to avoid flickering
      // Only on initial load
      setLoading(prev => {
        if (prev) return true; // Keep true if already loading (initial)
        return false; // Don't switch to true for background refresh
      });

      const response = await axios.get('/api/payments');
      setData(response.data.rows || []);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array to keep function stable

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000); // 60 seconds
    return () => clearInterval(interval);
  }, [fetchData]);

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <div className="header-container">
        <h1>INTERNACIONAL | Solicitações de Pagamentos</h1>
        <div className="refresh-info">
          {lastUpdated && (
            <span>Atualizado em: {lastUpdated.toLocaleTimeString()}</span>
          )}
          <span>↻</span>
        </div>
      </div>

      {loading && !lastUpdated ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Carregando pagamentos...</p>
        </div>
      ) : (
        <PaymentTable rows={data} />
      )}

      <p className="footer">
        Time de TI - Internacional
      </p>
    </main>
  );
}
