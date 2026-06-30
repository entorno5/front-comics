import styles from './StatsBar.module.css';

function StatsBar({ stats }) {
  return (
    <div className={styles.bar}>
      {stats.map((stat, i) => (
        <div key={i} className={styles.stat}>
          <span className={styles.value}>{stat.value}</span>
          <span className={styles.label}>{stat.label}</span>
        </div>
      ))}
    </div>
  );
}

export default StatsBar;
