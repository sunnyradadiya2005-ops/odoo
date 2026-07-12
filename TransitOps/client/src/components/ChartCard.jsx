import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import styles from './ChartCard.module.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

const PALETTE = ['#4F46E5', '#10B981', '#F59E0B', '#6366F1', '#14B8A6', '#EF4444'];

const ChartCard = ({ title, type = 'bar', labels = [], values = [], emptyText = 'No data yet' }) => {
  const hasData = values.some((v) => Number(v) > 0);

  const chartData = useMemo(() => {
    if (type === 'doughnut') {
      return {
        labels,
        datasets: [
          {
            data: values,
            backgroundColor: PALETTE.slice(0, Math.max(labels.length, 1)),
            borderWidth: 0,
            hoverOffset: 6,
          },
        ],
      };
    }

    if (type === 'line') {
      return {
        labels,
        datasets: [
          {
            label: title,
            data: values,
            borderColor: '#4F46E5',
            backgroundColor: 'rgba(79, 70, 229, 0.14)',
            fill: true,
            tension: 0.35,
            pointRadius: 3,
            pointBackgroundColor: '#10B981',
          },
        ],
      };
    }

    return {
      labels,
      datasets: [
        {
          label: title,
          data: values,
          backgroundColor: '#4F46E5',
          borderRadius: 8,
          maxBarThickness: 36,
        },
      ],
    };
  }, [labels, values, type, title]);

  const options = useMemo(() => {
    const base = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: type === 'doughnut',
          position: 'bottom',
          labels: { boxWidth: 12, usePointStyle: true, padding: 16 },
        },
        tooltip: { mode: 'index', intersect: false },
      },
    };

    if (type === 'doughnut') {
      return base;
    }

    return {
      ...base,
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#64748b', maxRotation: 0 },
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(79, 70, 229, 0.06)' },
          ticks: { color: '#64748b', precision: 0 },
        },
      },
    };
  }, [type]);

  const ChartComponent = type === 'line' ? Line : type === 'doughnut' ? Doughnut : Bar;

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <h3>{title}</h3>
      </header>
      <div className={styles.canvas}>
        {hasData ? (
          <ChartComponent data={chartData} options={options} />
        ) : (
          <div className={styles.empty}>{emptyText}</div>
        )}
      </div>
    </section>
  );
};

export default ChartCard;
