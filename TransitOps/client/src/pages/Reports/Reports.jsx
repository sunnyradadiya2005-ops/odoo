import { useEffect, useState } from 'react';
import { FiDownload } from 'react-icons/fi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import ChartCard from '../../components/ChartCard';
import * as reportApi from '../../services/reportService';
import styles from './Reports.module.css';

const Reports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const result = await reportApi.getReports();
        setData(result);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load reports');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const exportFile = async (format, type) => {
    try {
      await reportApi.downloadReport(format, type);
      toast.success(`${format.toUpperCase()} export started`);
    } catch {
      toast.error('Export failed');
    }
  };

  if (loading) return <div className={styles.muted}>Generating reports…</div>;
  if (!data) return null;

  const { summary, expenseByCategory, vehicleRoi } = data;

  return (
    <div className={styles.page}>
      <PageHeader
        title="Business Intelligence"
        subtitle="Fleet utilization, fuel efficiency, ROI, and cost analytics"
        actions={
          <div className={styles.exportGroup}>
            <button type="button" className={styles.ghostBtn} onClick={() => exportFile('csv', 'summary')}>
              <FiDownload /> CSV Summary
            </button>
            <button type="button" className={styles.ghostBtn} onClick={() => exportFile('csv', 'vehicle-roi')}>
              <FiDownload /> CSV ROI
            </button>
            <button type="button" className={styles.primaryBtn} onClick={() => exportFile('pdf')}>
              <FiDownload /> PDF Report
            </button>
          </div>
        }
      />

      <section className={styles.cards}>
        <article><h3>Fuel Efficiency</h3><p>{summary.fuelEfficiencyKmPerLiter} km/L</p></article>
        <article><h3>Asset Utilization</h3><p>{summary.fleetUtilizationPercent}%</p></article>
        <article><h3>Operational Cost</h3><p>₹{Number(summary.operationalCost).toLocaleString('en-IN')}</p></article>
        <article><h3>Est. Revenue</h3><p>₹{Number(summary.estimatedRevenue).toLocaleString('en-IN')}</p></article>
        <article><h3>Fuel Operations Cost</h3><p>₹{Number(summary.totalFuelCost).toLocaleString('en-IN')}</p></article>
        <article><h3>Maintenance Cost</h3><p>₹{Number(summary.maintenanceCost).toLocaleString('en-IN')}</p></article>
      </section>

      <section className={styles.charts}>
        <ChartCard
          title="Expense Ledger Breakdown"
          type="doughnut"
          labels={Object.keys(expenseByCategory)}
          values={Object.values(expenseByCategory)}
        />
        <ChartCard
          title="Fleet Asset ROI %"
          type="bar"
          labels={vehicleRoi.slice(0, 8).map((v) => v.registrationNumber)}
          values={vehicleRoi.slice(0, 8).map((v) => v.roi)}
        />
      </section>

      <div className={styles.tableCard}>
        <h2>Fleet Performance · Vehicle ROI Detail</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Acquisition</th>
                <th>Operating Cost</th>
                <th>Revenue</th>
                <th>Distance</th>
                <th>ROI %</th>
              </tr>
            </thead>
            <tbody>
              {vehicleRoi.map((row) => (
                <tr key={row.vehicleId}>
                  <td>{row.registrationNumber}</td>
                  <td>₹{Number(row.acquisitionCost).toLocaleString('en-IN')}</td>
                  <td>₹{Number(row.operatingCost).toLocaleString('en-IN')}</td>
                  <td>₹{Number(row.revenue).toLocaleString('en-IN')}</td>
                  <td>{row.distance} km</td>
                  <td>{row.roi}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
