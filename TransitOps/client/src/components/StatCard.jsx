import { FiTrendingUp, FiTrendingDown, FiMinus } from 'react-icons/fi';
import styles from './StatCard.module.css';

const StatCard = ({
  label,
  value,
  tone = 'info',
  suffix = '',
  description,
  icon: Icon,
  trend,
  trendLabel,
}) => {
  const TrendIcon =
    trend === 'up' ? FiTrendingUp : trend === 'down' ? FiTrendingDown : FiMinus;

  return (
    <article className={`${styles.card} ${styles[tone]}`}>
      <div className={styles.top}>
        {Icon ? (
          <span className={styles.iconWrap} aria-hidden="true">
            <Icon />
          </span>
        ) : null}
        {trend ? (
          <span className={`${styles.trend} ${styles[`trend${trend}`]}`}>
            <TrendIcon />
            {trendLabel || (trend === 'up' ? 'Up' : trend === 'down' ? 'Down' : 'Stable')}
          </span>
        ) : null}
      </div>
      <span className={styles.label}>{label}</span>
      <p className={styles.value}>
        {value}
        {suffix ? <span className={styles.suffix}>{suffix}</span> : null}
      </p>
      {description ? <p className={styles.desc}>{description}</p> : null}
    </article>
  );
};

export default StatCard;
